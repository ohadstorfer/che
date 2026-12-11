// Apple's Retention Messaging: when someone opens Cancel Subscription in the
// App Store, Apple asks functions/apple-retention-message which of our
// pre-approved messages to show. This file decides, and does it without a
// database, a clock or the network, so retention_test.ts can run every case.
//
//   trial, started under 24 h ago      trial_day0        (cancels "to not forget")
//   trial, yearly, ≤ 3 days left       trial_annual_ending → switch to monthly
//   trial, 3+ classes done             trial_active
//   trial, fewer                       trial_inactive
//   paid, no class in 14 days          paid_inactive_offer (free month) | paid_break
//   paid, monthly                      paid_monthly_offer | general
//   paid, yearly                       paid_annual_offer | general
//   nobody we know                     general
//
// An offer goes out only when its promotional offer id is configured for her
// product (APPLE_RETENTION_OFFERS) and the key to sign it is there; otherwise
// the text-only message stands in, never a message promising a deal.
// Only approved messages show: a choice Apple can't show (still in review)
// falls back to the default message set per product with the upload script.

import catalog from "./retention-messages.json" with { type: "json" };

export const APP_APPLE_ID = 6817374310;
export const PRODUCT = {
  annual: "posta_premium_annual",
  monthly: "posta_premium_monthly",
  winback: "posta_premium_annual_offer",
} as const;

export type MessageKey = keyof typeof catalog.messages;
export const MESSAGES = catalog.messages as Record<MessageKey, { id: string; kind: "message" | "switch" | "offer"; header: string; body: string }>;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
export const ACTIVE_LESSONS = 3;
export const INACTIVE_DAYS = 14;
export const TRIAL_ENDING_DAYS = 3;

/** What the server knows about the person behind the purchase. */
export interface Person {
  /** entitlements.period_type: TRIAL | INTRO | NORMAL. */
  periodType: string | null;
  expiresAt: Date | null;
  /** The newest trial_started before now. */
  trialStartedAt: Date | null;
  lessons: number;
  lastLessonAt: Date | null;
}

export type Segment =
  | "unknown"
  | "trial_day0"
  | "trial_annual_ending"
  | "trial_active"
  | "trial_inactive"
  | "paid_inactive"
  | "paid_monthly"
  | "paid_annual";

export function segmentOf(person: Person | null, productId: string, now: Date): Segment {
  if (!person || !person.periodType) return "unknown";
  const t = now.getTime();
  if (person.periodType === "TRIAL") {
    if (person.trialStartedAt && t - person.trialStartedAt.getTime() < DAY) return "trial_day0";
    if (productId === PRODUCT.annual && person.expiresAt && person.expiresAt.getTime() - t <= TRIAL_ENDING_DAYS * DAY) {
      return "trial_annual_ending";
    }
    return person.lessons >= ACTIVE_LESSONS ? "trial_active" : "trial_inactive";
  }
  if (!person.lastLessonAt || t - person.lastLessonAt.getTime() > INACTIVE_DAYS * DAY) return "paid_inactive";
  return productId === PRODUCT.monthly ? "paid_monthly" : "paid_annual";
}

/** Promotional offer ids from App Store Connect, per paid segment and per
 *  product: an offer belongs to one subscription, so the one she has decides.
 *  e.g. {"paid_monthly":{"posta_premium_monthly":"monthly_50_3m"}} */
export type Offers = Partial<Record<"paid_monthly" | "paid_annual" | "paid_inactive", Record<string, string>>>;

export type Choice =
  | { kind: "message"; key: MessageKey }
  | { kind: "switch"; key: MessageKey; productId: string }
  | { kind: "offer"; key: MessageKey; offerId: string };

export function choose(segment: Segment, productId: string, offers: Offers, canSign: boolean): Choice {
  const offer = (s: keyof Offers, key: MessageKey, fallback: MessageKey): Choice => {
    const offerId = offers[s]?.[productId];
    return canSign && offerId ? { kind: "offer", key, offerId } : { kind: "message", key: fallback };
  };
  switch (segment) {
    case "trial_day0":
    case "trial_active":
    case "trial_inactive":
      return { kind: "message", key: segment };
    case "trial_annual_ending":
      return { kind: "switch", key: "trial_annual_ending", productId: PRODUCT.monthly };
    case "paid_inactive":
      return offer("paid_inactive", "paid_inactive_offer", "paid_break");
    case "paid_monthly":
      return offer("paid_monthly", "paid_monthly_offer", "general");
    case "paid_annual":
      return offer("paid_annual", "paid_annual_offer", "general");
    default:
      return { kind: "message", key: "general" };
  }
}

/** Apple's RealtimeResponseBody: exactly one of message · alternateProduct · promotionalOffer. */
export function responseBody(choice: Choice, signature?: string): Record<string, unknown> {
  const messageIdentifier = MESSAGES[choice.key].id;
  if (choice.kind === "switch") return { alternateProduct: { messageIdentifier, productId: choice.productId } };
  if (choice.kind === "offer" && signature) return { promotionalOffer: { messageIdentifier, promotionalOfferSignatureV2: signature } };
  return { message: { messageIdentifier } };
}

// ── Promotional offer signature (V2): a JWS signed with the In-App Purchase key ──

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlText = (s: string) => b64url(new TextEncoder().encode(s));

export interface SigningKey {
  keyId: string;
  issuerId: string;
  bundleId: string;
  /** The .p8 file's contents (PKCS#8 PEM). */
  privateKeyPem: string;
}

export async function importP8(pem: string): Promise<CryptoKey> {
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), (c) => c.charCodeAt(0));
  return await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}

export async function signPromotionalOffer(
  key: SigningKey,
  privateKey: CryptoKey,
  offer: { productId: string; offerIdentifier: string; transactionId: string },
  now = new Date(),
  nonce: string = crypto.randomUUID(),
): Promise<string> {
  const header = { alg: "ES256", kid: key.keyId, typ: "JWT" };
  // No exp: Apple rejects it and times the signature from iat.
  const payload = {
    iss: key.issuerId,
    iat: Math.floor(now.getTime() / 1000),
    aud: "promotional-offer",
    bid: key.bundleId,
    nonce,
    productId: offer.productId,
    offerIdentifier: offer.offerIdentifier,
    transactionId: offer.transactionId,
  };
  const signing = `${b64urlText(JSON.stringify(header))}.${b64urlText(JSON.stringify(payload))}`;
  // WebCrypto's ECDSA signature is already the raw r‖s that JWS wants.
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privateKey, new TextEncoder().encode(signing)));
  return `${signing}.${b64url(sig)}`;
}
