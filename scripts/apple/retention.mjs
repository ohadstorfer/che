#!/usr/bin/env node
// Apple Retention Messaging setup: uploads the messages in
// supabase/functions/_shared/retention-messages.json, sets the default
// message per product, and registers functions/apple-retention-message.
//
// Needs the App Store Connect "In-App Purchase" key (Users and Access →
// Integrations → In-App Purchase), not the App Store Connect API key:
//   APPLE_IAP_KEY_ID      the key's id
//   APPLE_IAP_ISSUER_ID   the issuer id on that page
//   APPLE_IAP_KEY_PATH    path to the downloaded .p8
// Every command runs against sandbox unless --prod is given.
//
//   node scripts/apple/retention.mjs list                    messages and their review state
//   node scripts/apple/retention.mjs upload                  uploads any message Apple doesn't have
//   node scripts/apple/retention.mjs default [--locales=en-US,es-AR]
//                                                            general message as each product's default (needs APPROVED)
//   node scripts/apple/retention.mjs url                     registers the endpoint (prod needs a passed perftest)
//   node scripts/apple/retention.mjs geturl
//   node scripts/apple/retention.mjs perftest <originalTransactionId>   sandbox only; an active sandbox subscription
//   node scripts/apple/retention.mjs results <requestId>
//
// Apple checks each uploaded message (PENDING → APPROVED); sandbox approves at
// once. A message can't be edited: change its text with a NEW id in the JSON.

import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(readFileSync(resolve(here, "../../supabase/functions/_shared/retention-messages.json"), "utf8"));

const PRODUCTS = ["posta_premium_annual", "posta_premium_monthly", "posta_premium_annual_offer"];
const BUNDLE_ID = process.env.APPLE_BUNDLE_ID ?? "app.posta.ios";
const SUPABASE_URL = process.env.SUPABASE_URL ?? "https://qbzjaseetusewxnfgpes.supabase.co";

const args = process.argv.slice(2);
const prod = args.includes("--prod");
const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const [command, arg] = args.filter((a) => !a.startsWith("--"));
const env = prod ? "production" : "sandbox";
const BASE = prod ? "https://api.storekit.apple.com" : "https://api.storekit-sandbox.apple.com";

function need(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing ${name}. See the top of scripts/apple/retention.mjs.`);
    process.exit(1);
  }
  return v;
}

const b64url = (buf) => Buffer.from(buf).toString("base64url");

/** App Store Server API token: ES256, aud appstoreconnect-v1, at most 60 min. */
function token() {
  const kid = need("APPLE_IAP_KEY_ID");
  const iss = need("APPLE_IAP_ISSUER_ID");
  const key = readFileSync(need("APPLE_IAP_KEY_PATH"), "utf8");
  const iat = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "ES256", kid, typ: "JWT" }));
  const body = b64url(JSON.stringify({ iss, iat, exp: iat + 20 * 60, aud: "appstoreconnect-v1", bid: BUNDLE_ID }));
  const sig = createSign("SHA256").update(`${head}.${body}`).sign({ key, dsaEncoding: "ieee-p1363" });
  return `${head}.${body}.${b64url(sig)}`;
}

async function call(method, path, body, base = BASE) {
  const res = await fetch(`${base}/inApps/v1/messaging${path}`, {
    method,
    headers: { Authorization: `Bearer ${token()}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (res.status === 404 && !data?.errorCode) {
    console.error("404: this developer account may not have access to the Retention Messaging API yet (App Store Connect → request access).");
  }
  return { status: res.status, data };
}

const byId = Object.fromEntries(Object.entries(catalog.messages).map(([k, m]) => [m.id, k]));

async function list() {
  const { status, data } = await call("GET", "/message/list");
  if (status !== 200) return console.error(status, data);
  console.log(`${env}:`);
  for (const m of data.messageIdentifiers ?? []) {
    console.log(`  ${m.messageState.padEnd(9)} ${m.messageIdentifier}  ${byId[m.messageIdentifier] ?? "(not in the JSON)"}`);
  }
  const have = new Set((data.messageIdentifiers ?? []).map((m) => m.messageIdentifier));
  for (const [k, m] of Object.entries(catalog.messages)) if (!have.has(m.id)) console.log(`  (not uploaded) ${m.id}  ${k}`);
}

async function upload() {
  for (const [key, m] of Object.entries(catalog.messages)) {
    if (m.header.length > 66 || m.body.length > 144) throw new Error(`${key} is over Apple's limits`);
    const { status, data } = await call("PUT", `/message/${m.id}`, { header: m.header, body: m.body });
    const note = status === 200 ? "uploaded" : status === 409 ? "already there" : `FAILED ${status} ${JSON.stringify(data)}`;
    console.log(`${env}  ${key.padEnd(20)} ${note}`);
  }
}

async function setDefault() {
  const locales = (flag("locales") ?? "en-US").split(",");
  const general = catalog.messages.general.id;
  for (const product of PRODUCTS) {
    for (const locale of locales) {
      const { status, data } = await call("PUT", `/default/${product}/${locale}`, { messageIdentifier: general });
      console.log(`${env}  ${product} ${locale}  ${status === 200 ? "default = general" : `FAILED ${status} ${JSON.stringify(data)}`}`);
    }
  }
}

async function setUrl() {
  // Different URLs per environment, as Apple suggests; the function ignores the query.
  const realtimeURL = `${SUPABASE_URL}/functions/v1/apple-retention-message?env=${env}`;
  const { status, data } = await call("PUT", "/realtime/url", { realtimeURL });
  console.log(status === 200 ? `${env} endpoint: ${realtimeURL}` : `FAILED ${status} ${JSON.stringify(data)}`);
}

async function main() {
  switch (command) {
    case "list":
      return list();
    case "upload":
      return upload();
    case "default":
      return setDefault();
    case "url":
      return setUrl();
    case "geturl":
      return console.log(env, (await call("GET", "/realtime/url")).data);
    case "perftest": {
      if (!arg) throw new Error("perftest <originalTransactionId of an active sandbox subscription>");
      const r = await call("POST", "/performanceTest", { originalTransactionId: arg }, "https://api.storekit-sandbox.apple.com");
      return console.log(r.status, JSON.stringify(r.data, null, 2));
    }
    case "results": {
      if (!arg) throw new Error("results <requestId>");
      const r = await call("GET", `/performanceTest/result/${arg}`, null, "https://api.storekit-sandbox.apple.com");
      return console.log(r.status, JSON.stringify(r.data, null, 2));
    }
    default:
      console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 24).join("\n"));
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});

