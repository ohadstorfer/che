// The one mail the waitlist gets: Posta is out, here is where to get it.
// Sent by functions/launch-email on launch day. English with a little Spanish,
// like the app. 2026-12-07: iPhone-only (Android was live since 2026-10-30,
// so the waitlist is the people who were waiting for the App Store).
//
// Look: the app's own pieces — oat background, ink borders with a hard
// "sticker" shadow, the pastel palette (src/lib/theme.ts) and Pancho art that
// postaspanish.com already serves. Tables + inline styles only, so it holds up
// in Gmail and Apple Mail; the shadow just disappears where it isn't supported.

export const SITE = "https://postaspanish.com";
/** The site's own redirect: iPhones to the App Store, Androids to Google Play. */
export const GET_URL = `${SITE}/get`;
export const STORE_LINKS = {
  ios: "https://apps.apple.com/app/id6817374310",
  android: "https://play.google.com/store/apps/details?id=app.posta.android",
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** "maría josé  " → "María": the first word, capitalised. Empty when there is none. */
export function firstName(name: string | null): string {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return first ? first[0].toLocaleUpperCase() + first.slice(1) : "";
}

const INK = "#3A2A20";
const OAT = "#F7EFE6";
const MUTED = "#6B5647";
const ROSA = "#B44A60";
const ART = `${SITE}/assets/art`;

export function launchEmail(name: string | null): { subject: string; html: string; text: string } {
  const who = firstName(name);
  const subject = "Posta is now available on iPhone!";
  const preview = "You joined the waitlist, so you hear it first: Posta is now on the App Store.";
  const hello = who ? `Hola, ${who}!` : "";
  const title = "Posta is now available on iPhone!";
  const intro = "You joined the waitlist, so you hear it first.";
  const lead = "It teaches the Spanish Argentina actually speaks";
  const features = [
    { color: "#A8D5BA", img: `${ART}/pancho-gesto-mano.webp`, head: "Vos, not tú", line: "Vos sos, vos tenés: how everyone in Argentina talks." },
    { color: "#FFE08A", img: `${ART}/pancho-mate.webp`, head: "Real slang", line: "Che, laburo, chamuyo, posta: the words every conversation runs on." },
    { color: "#C9B8F0", img: `${ART}/pancho-avatar.webp`, head: "Talk with Pancho", line: "Out-loud chats with a capybara who talks like a porteño." },
  ];
  const words = [
    { color: "#A9D6F5", word: "bondi", gloss: "the bus" },
    { color: "#FFB38A", word: "copado", gloss: "cool" },
    { color: "#C9B8F0", word: "re", gloss: "very" },
  ];
  // No trial length here: it changes in the stores (user, 2026-12-09).
  const outro = "Try it for free. A few minutes a day is enough.";
  const button = "Get Posta on iPhone";

  const text = [
    ...(hello ? [hello, ""] : []),
    title,
    "",
    intro,
    "",
    `${lead}:`,
    ...features.map((f) => `- ${f.head}: ${f.line}`),
    "",
    outro,
    "",
    `${button}: ${STORE_LINKS.ios}`,
    "",
    "Abrazo,",
    "Pancho y el equipo de Posta",
    "",
    "You're getting this one mail because you joined the Posta waitlist at postaspanish.com. We won't write about the waitlist again.",
  ].join("\n");

  const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";
  const sticker = `border:2px solid ${INK};box-shadow:0 4px 0 ${INK};`;

  const chips = words
    .map(
      (w) =>
        `<span style="display:inline-block;margin:0 4px 8px;padding:6px 12px;background:${w.color};border:2px solid ${INK};border-radius:999px;font-size:14px;line-height:1.2;white-space:nowrap;color:${INK};"><b>${esc(w.word)}</b>&nbsp;<span style="color:${MUTED};">${esc(w.gloss)}</span></span>`,
    )
    .join("");

  const rows = features
    .map(
      (f, i) => `<tr><td style="padding:${i ? "14px" : "4px"} 0 ${i === features.length - 1 ? "2px" : "14px"};${i ? `border-top:2px dashed #E6D9CB;` : ""}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td width="64" valign="middle" style="width:64px;">
<div style="width:56px;height:56px;background:${f.color};border:2px solid ${INK};border-radius:16px;overflow:hidden;text-align:center;">
<img src="${f.img}" width="52" height="52" alt="" style="display:inline-block;width:52px;height:52px;object-fit:contain;margin-top:2px;">
</div>
</td>
<td valign="middle" style="padding-left:12px;">
<div style="font-size:17px;font-weight:800;line-height:1.25;color:${INK};">${esc(f.head)}</div>
<div style="font-size:15px;line-height:1.45;color:${MUTED};margin-top:2px;">${esc(f.line)}</div>
</td>
</tr></table>
</td></tr>`,
    )
    .join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${OAT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${OAT};">
<tr><td align="center" style="padding:28px 14px 36px;${font}color:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

<tr><td style="padding:0 4px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td><img src="${SITE}/assets/favicon-96.png" width="40" height="40" alt="" style="display:block;border-radius:11px;"></td>
<td style="padding-left:10px;font-size:22px;font-weight:800;letter-spacing:-0.3px;">Posta</td>
</tr></table>
</td></tr>

<tr><td style="background:#FFE08A;${sticker}border-radius:24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="middle" style="padding:24px 0 24px 22px;">
<span style="display:inline-block;padding:4px 10px;background:#FFFFFF;border:2px solid ${INK};border-radius:999px;font-size:12px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;">New on the App Store</span>
${hello ? `<div style="margin:14px 0 0;font-size:16px;font-weight:700;">${esc(hello)}</div>` : ""}
<h1 style="margin:${hello ? "4px" : "14px"} 0 8px;font-size:28px;line-height:1.15;font-weight:800;letter-spacing:-0.4px;">${esc(title)}</h1>
<p style="margin:0;font-size:16px;line-height:1.45;color:${MUTED};">${esc(intro)}</p>
</td>
<td width="118" valign="bottom" align="right" style="width:118px;padding:16px 10px 0 0;">
<img src="${ART}/pancho-saludando.webp" width="108" alt="Pancho waving" style="display:block;width:108px;height:auto;">
</td>
</tr></table>
</td></tr>

<tr><td align="center" style="padding:22px 0 10px;">${chips}</td></tr>

<tr><td style="background:#FFFFFF;${sticker}border-radius:24px;padding:22px 20px 20px;">
<div style="font-size:13px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};margin:0 0 14px;">${esc(lead)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows}
</table>
</td></tr>

<tr><td style="padding:26px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="center" style="background:${ROSA};${sticker}border-radius:18px;">
<a href="${STORE_LINKS.ios}" style="display:block;padding:17px 20px;font-size:18px;font-weight:800;color:#FFFFFF;text-decoration:none;">${esc(button)}</a>
</td></tr></table>
<p style="margin:12px 0 0;text-align:center;font-size:14px;line-height:1.45;color:${MUTED};">${esc(outro)}</p>
</td></tr>

<tr><td style="padding:28px 4px 0;font-size:16px;line-height:1.5;">Abrazo,<br><b>Pancho y el equipo de Posta</b></td></tr>

<tr><td style="padding:22px 4px 0;font-size:12px;line-height:1.5;color:#7A6556;">
You're getting this one mail because you joined the Posta waitlist at postaspanish.com. We won't write about the waitlist again.<br>
PICAWAVE, LLC · <a href="${SITE}/privacy" style="color:#7A6556;">Privacy</a>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, html, text };
}
