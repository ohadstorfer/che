// Edge function: POST /functions/v1/apple-retention-message
// Apple → Posta: the Retention Messaging API's "Get Retention Message". When
// someone opens Cancel Subscription in the App Store, Apple posts the purchase
// here and shows the message this answers with (_shared/retention.ts picks).
//
// Registered with Apple by scripts/apple/retention.mjs (url sandbox, then a
// passing performance test, then url production). Deployed without JWT
// verification (config.toml): Apple signs the body, and that is what's checked.
//
// Apple waits 700 ms. Past BUDGET_MS this answers the general message rather
// than nothing; any failure (or no answer) makes Apple show the default
// message set per product, so a slow day only loses the tailoring.

import { createClient } from "jsr:@supabase/supabase-js@2";
import { capture, reportError } from "../_shared/posthog.ts";
import {
  APP_APPLE_ID,
  choose,
  importP8,
  MESSAGES,
  type Offers,
  type Person,
  responseBody,
  segmentOf,
  signPromotionalOffer,
  type SigningKey,
} from "../_shared/retention.ts";
import { verifyAppleJws } from "../_shared/store-apple.ts";

interface RealtimeRequest {
  originalTransactionId: string;
  appAppleId: number;
  productId: string;
  userLocale: string;
  requestIdentifier: string;
  environment: string;
  signedDate: number;
}

const BUDGET_MS = 550;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

function parseOffers(): Offers {
  try {
    return JSON.parse(Deno.env.get("APPLE_RETENTION_OFFERS") ?? "{}") as Offers;
  } catch {
    console.error("APPLE_RETENTION_OFFERS is not JSON; offers off");
    return {};
  }
}
const offers = parseOffers();

const signingKey: SigningKey | null = (() => {
  const keyId = Deno.env.get("APPLE_IAP_KEY_ID");
  const issuerId = Deno.env.get("APPLE_IAP_ISSUER_ID");
  const privateKeyPem = Deno.env.get("APPLE_IAP_PRIVATE_KEY");
  if (!keyId || !issuerId || !privateKeyPem) return null;
  return { keyId, issuerId, privateKeyPem, bundleId: Deno.env.get("APPLE_BUNDLE_ID") ?? "app.posta.ios" };
})();
// Imported once per instance; a bad key turns offers off, not the endpoint.
const privateKey: Promise<CryptoKey | null> = signingKey
  ? importP8(signingKey.privateKeyPem).catch((e) => {
    console.error("APPLE_IAP_PRIVATE_KEY did not import; offers off", (e as Error).message);
    return null;
  })
  : Promise.resolve(null);

async function person(originalTransactionId: string): Promise<{ userId: string; person: Person } | null> {
  const { data: ent, error } = await db
    .from("entitlements")
    .select("user_id, period_type, expires_at")
    .eq("store", "APP_STORE")
    .eq("store_ref", originalTransactionId)
    .maybeSingle();
  if (error) throw error;
  if (!ent) return null;
  const [trial, count, last] = await Promise.all([
    db.from("funnel_events").select("created_at").eq("user_id", ent.user_id).eq("event", "trial_started")
      .order("created_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("lesson_progress").select("lesson_id", { count: "exact", head: true }).eq("user_id", ent.user_id),
    db.from("lesson_progress").select("completed_at").eq("user_id", ent.user_id)
      .order("completed_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  for (const r of [trial, count, last]) if (r.error) throw r.error;
  const date = (s: string | null | undefined) => (s ? new Date(s) : null);
  return {
    userId: ent.user_id,
    person: {
      periodType: ent.period_type,
      expiresAt: date(ent.expires_at),
      trialStartedAt: date(trial.data?.created_at),
      lessons: count.count ?? 0,
      lastLessonAt: date(last.data?.completed_at),
    },
  };
}

async function answer(req: RealtimeRequest) {
  const now = new Date();
  const found = await person(req.originalTransactionId);
  const segment = segmentOf(found?.person ?? null, req.productId, now);
  const key = await privateKey;
  let choice = choose(segment, req.productId, offers, !!key);
  let signature: string | undefined;
  if (choice.kind === "offer") {
    try {
      signature = await signPromotionalOffer(signingKey!, key!, {
        productId: req.productId,
        offerIdentifier: choice.offerId,
        transactionId: req.originalTransactionId,
      });
    } catch (e) {
      reportError("apple-retention-message", e, { stage: "sign offer" });
      choice = choose(segment, req.productId, {}, false);
    }
  }
  if (found) {
    capture([{
      event: "retention_message_chosen",
      distinctId: found.userId,
      properties: { segment, message: choice.key, kind: choice.kind, product_id: req.productId, environment: req.environment },
    }]);
  }
  return responseBody(choice, signature);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("POST only", { status: 405 });
  const started = Date.now();

  let req: RealtimeRequest;
  try {
    const { signedPayload } = (await request.json()) as { signedPayload?: string };
    if (!signedPayload) return new Response("no signedPayload", { status: 400 });
    req = await verifyAppleJws<RealtimeRequest>(signedPayload);
  } catch (e) {
    return new Response(`not from Apple: ${(e as Error).message}`, { status: 400 });
  }
  // Apple: if the app id isn't ours, don't respond with a message.
  if (Number(req.appAppleId) !== APP_APPLE_ID) return new Response("another app", { status: 400 });

  const general = { message: { messageIdentifier: MESSAGES.general.id } };
  const left = Math.max(50, BUDGET_MS - (Date.now() - started));
  try {
    const body = await Promise.race([
      answer(req),
      new Promise<typeof general>((resolve) => setTimeout(() => resolve(general), left)),
    ]);
    return json(body);
  } catch (e) {
    console.error("apple-retention-message failed", e);
    reportError("apple-retention-message", e, { stage: "answer" });
    return json(general);
  }
});
