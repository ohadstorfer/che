import { assert, assertEquals } from "jsr:@std/assert@1";
import {
  choose,
  importP8,
  MESSAGES,
  type Person,
  PRODUCT,
  responseBody,
  segmentOf,
  signPromotionalOffer,
} from "./retention.ts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = new Date("2026-12-09T15:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms);
const ahead = (ms: number) => new Date(now.getTime() + ms);

const trial = (o: Partial<Person> = {}): Person => ({
  periodType: "TRIAL",
  expiresAt: ahead(20 * DAY),
  trialStartedAt: ago(10 * DAY),
  lessons: 0,
  lastLessonAt: null,
  ...o,
});
const paid = (o: Partial<Person> = {}): Person => ({
  periodType: "NORMAL",
  expiresAt: ahead(200 * DAY),
  trialStartedAt: ago(60 * DAY),
  lessons: 40,
  lastLessonAt: ago(2 * DAY),
  ...o,
});

Deno.test("every message fits Apple's limits and has its own id", () => {
  const ids = new Set<string>();
  for (const [key, m] of Object.entries(MESSAGES)) {
    assert(m.header.length <= 66, `${key} header is ${m.header.length}`);
    assert(m.body.length <= 144, `${key} body is ${m.body.length}`);
    assert(/^[0-9a-f-]{36}$/.test(m.id), `${key} id`);
    assert(!ids.has(m.id), `${key} id repeats`);
    ids.add(m.id);
  }
});

Deno.test("nobody we know gets the general message", () => {
  assertEquals(segmentOf(null, PRODUCT.annual, now), "unknown");
  assertEquals(choose("unknown", PRODUCT.annual, {}, true), { kind: "message", key: "general" });
});

Deno.test("trial started under 24 h ago is day 0, whatever else", () => {
  assertEquals(segmentOf(trial({ trialStartedAt: ago(2 * HOUR), lessons: 9, lastLessonAt: ago(HOUR) }), PRODUCT.annual, now), "trial_day0");
  assertEquals(segmentOf(trial({ trialStartedAt: ago(23 * HOUR) }), PRODUCT.monthly, now), "trial_day0");
  assertEquals(segmentOf(trial({ trialStartedAt: ago(25 * HOUR) }), PRODUCT.monthly, now), "trial_inactive");
});

Deno.test("yearly trial in its last 3 days is offered monthly", () => {
  assertEquals(segmentOf(trial({ expiresAt: ahead(2 * DAY), lessons: 20 }), PRODUCT.annual, now), "trial_annual_ending");
  assertEquals(segmentOf(trial({ expiresAt: ahead(4 * DAY), lessons: 20 }), PRODUCT.annual, now), "trial_active");
  // A monthly trial ending isn't offered a switch.
  assertEquals(segmentOf(trial({ expiresAt: ahead(DAY), lessons: 20 }), PRODUCT.monthly, now), "trial_active");
  assertEquals(choose("trial_annual_ending", PRODUCT.annual, {}, false), {
    kind: "switch",
    key: "trial_annual_ending",
    productId: PRODUCT.monthly,
  });
});

Deno.test("trial: 3 classes make her active", () => {
  assertEquals(segmentOf(trial({ lessons: 2 }), PRODUCT.annual, now), "trial_inactive");
  assertEquals(segmentOf(trial({ lessons: 3 }), PRODUCT.annual, now), "trial_active");
});

Deno.test("paid: 14 days without a class is inactive, before the plan counts", () => {
  assertEquals(segmentOf(paid({ lastLessonAt: ago(15 * DAY) }), PRODUCT.monthly, now), "paid_inactive");
  assertEquals(segmentOf(paid({ lastLessonAt: null }), PRODUCT.annual, now), "paid_inactive");
  assertEquals(segmentOf(paid(), PRODUCT.monthly, now), "paid_monthly");
  assertEquals(segmentOf(paid(), PRODUCT.annual, now), "paid_annual");
  // The cheaper first year (INTRO) is a paid yearly plan.
  assertEquals(segmentOf(paid({ periodType: "INTRO" }), PRODUCT.winback, now), "paid_annual");
});

Deno.test("an offer needs its id for her product and a key; otherwise text that promises no deal", () => {
  const offers = { paid_monthly: { [PRODUCT.monthly]: "monthly_half" }, paid_inactive: { [PRODUCT.annual]: "free_month" } };
  assertEquals(choose("paid_monthly", PRODUCT.monthly, offers, true), { kind: "offer", key: "paid_monthly_offer", offerId: "monthly_half" });
  assertEquals(choose("paid_monthly", PRODUCT.monthly, offers, false), { kind: "message", key: "general" });
  assertEquals(choose("paid_annual", PRODUCT.annual, offers, true), { kind: "message", key: "general" });
  assertEquals(choose("paid_inactive", PRODUCT.annual, offers, true), { kind: "offer", key: "paid_inactive_offer", offerId: "free_month" });
  // Offer set for yearly; she's on the cheaper first year, a different product.
  assertEquals(choose("paid_inactive", PRODUCT.winback, offers, true), { kind: "message", key: "paid_break" });
  for (const m of ["general", "paid_break"] as const) {
    assert(!/\bdeal\b|price|\bfree\b|% off|on us/i.test(MESSAGES[m].body + MESSAGES[m].header), `${m} mustn't promise an offer`);
  }
});

Deno.test("the response carries exactly one of Apple's three shapes", () => {
  assertEquals(responseBody({ kind: "message", key: "trial_day0" }), { message: { messageIdentifier: MESSAGES.trial_day0.id } });
  assertEquals(responseBody({ kind: "switch", key: "trial_annual_ending", productId: PRODUCT.monthly }), {
    alternateProduct: { messageIdentifier: MESSAGES.trial_annual_ending.id, productId: PRODUCT.monthly },
  });
  assertEquals(responseBody({ kind: "offer", key: "paid_monthly_offer", offerId: "x" }, "sig"), {
    promotionalOffer: { messageIdentifier: MESSAGES.paid_monthly_offer.id, promotionalOfferSignatureV2: "sig" },
  });
  // Texts shown with an offer or a switch can't be plain messages, and vice versa.
  assertEquals(MESSAGES.trial_annual_ending.kind, "switch");
  for (const k of ["paid_monthly_offer", "paid_annual_offer", "paid_inactive_offer"] as const) assertEquals(MESSAGES[k].kind, "offer");
});

Deno.test("the offer signature is an ES256 JWS with Apple's claims that verifies", async () => {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const der = new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey));
  const pem = `-----BEGIN PRIVATE KEY-----\n${btoa(String.fromCharCode(...der))}\n-----END PRIVATE KEY-----`;
  const key = { keyId: "KEY123", issuerId: "issuer-1", bundleId: "app.posta.ios", privateKeyPem: pem };
  const jws = await signPromotionalOffer(key, await importP8(pem), {
    productId: PRODUCT.monthly,
    offerIdentifier: "monthly_half",
    transactionId: "2000001",
  }, now, "nonce-1");
  const [h, p, s] = jws.split(".");
  const dec = (x: string) => JSON.parse(atob(x.replace(/-/g, "+").replace(/_/g, "/")));
  assertEquals(dec(h), { alg: "ES256", kid: "KEY123", typ: "JWT" });
  assertEquals(dec(p), {
    iss: "issuer-1",
    iat: Math.floor(now.getTime() / 1000),
    aud: "promotional-offer",
    bid: "app.posta.ios",
    nonce: "nonce-1",
    productId: PRODUCT.monthly,
    offerIdentifier: "monthly_half",
    transactionId: "2000001",
  });
  const sig = Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  assertEquals(sig.length, 64);
  assert(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pair.publicKey, sig, new TextEncoder().encode(`${h}.${p}`)));
});
