// Schedules hand-picked posts through social-queue {"schedule": …} (2026-12-07; Instagram 2026-12-08).
//   node social/schedule-hand.mjs <plan.json> [facebook|instagram] [from] [to]   (array indexes, to exclusive)
// Each post: {due, caption, images | video, yt?}; Instagram uses `ig` (its caption, with Comment GUIDE) and
// `igVideo` (a local file with the Comment GUIDE close, uploaded here) when there is one. Writes the result into
// the post's `facebook` / `instagram` field. Instagram rows are published at their time by cron che-social-hand.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createHash } from "node:crypto";
const [file, channel = "facebook", from = "0", to] = process.argv.slice(2);
const upload = (f) => {
  const name = `social/ugc-list/${f.split("/").pop().replace(".mp4", "")}-${createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8)}.mp4`;
  execFileSync("aws", ["--profile", "posta", "s3", "cp", f, `s3://posta-audio/${name}`, "--content-type", "video/mp4", "--only-show-errors"]);
  return `https://d294le6kf791u9.cloudfront.net/${name}`;
};
const posts = JSON.parse(fs.readFileSync(file, "utf8"));
const sql = "select name, decrypted_secret from vault.decrypted_secrets where name in ('functions_url', 'cron_secret')";
const out = execFileSync("npx", ["--yes", "supabase@2", "db", "query", "--linked", "-o", "json", sql], { encoding: "utf8" });
const secret = Object.fromEntries(JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1)).rows.map((r) => [r.name, r.decrypted_secret]));
for (const p of posts.slice(+from, to === undefined ? undefined : +to)) {
  if (String(p[channel] ?? "").startsWith("programado")) continue;
  const ig = channel === "instagram";
  const media = p.images ?? [ig && p.igVideo ? upload(p.igVideo.startsWith("/") ? p.igVideo : `social/${p.igVideo}`) : p.video];
  const res = await fetch(`${secret.functions_url}/social-queue`, {
    method: "POST", headers: { Authorization: `Bearer ${secret.cron_secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({ schedule: [{ due: p.due, caption: ig ? p.ig ?? p.caption : p.caption, ytTitle: p.yt, media, channels: [channel], label: p.id }] }),
  });
  const r = (await res.json())[0]?.[channel] ?? { error: `http ${res.status}` };
  p[channel] = r.id ? `programado ${r.id}` : `error: ${r.error}`;
  console.log(p.due.slice(5, 16), p.id, channel, "→", p[channel]);
  fs.writeFileSync(file, JSON.stringify(posts, null, 1));
}
