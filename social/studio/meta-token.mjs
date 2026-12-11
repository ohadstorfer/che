// usage: node social/studio/meta-token.mjs   → asks for the Meta token (nothing shows while you paste), checks what it can read and keeps it
// in the project's .env as META_TOKEN. The token: Business Suite → Usuarios del sistema → Posta Scheduler Bot → Generar token, app Posta Scheduler,
// "Nunca", with: pages_show_list, pages_read_engagement, read_insights, instagram_basic, instagram_manage_insights. Generating a new one does
// not cancel the one social-queue posts with.
import fs from 'node:fs';

const GRAPH = 'https://graph.facebook.com/v27.0', get = async (p, q) => { const j = await (await fetch(`${GRAPH}/${p}?` + new URLSearchParams(q))).json(); if (j.error) throw new Error(j.error.message); return j; };
const ask = () => new Promise(ok => {
  process.stdout.write('Pegá el token y Enter (no se ve): ');
  let s = ''; const tty = process.stdin.isTTY; if (tty) process.stdin.setRawMode(true);
  process.stdin.on('data', d => { for (const c of String(d)) { if (c === '\u0003') process.exit(1); if (c === '\r' || c === '\n') { if (tty) process.stdin.setRawMode(false); process.stdin.pause(); console.log(); return ok(s.trim()); } s = c === '\u007f' ? s.slice(0, -1) : s + c; } });
});
const token = await ask();
if (!/^[A-Za-z0-9]{50,}$/.test(token)) { console.error('Eso no parece un token de Meta. No guardé nada.'); process.exit(1); }
try {
  const perms = (await get('me/permissions', {access_token: token})).data.filter(p => p.status === 'granted').map(p => p.permission);
  const missing = ['pages_show_list', 'pages_read_engagement', 'instagram_basic', 'instagram_manage_insights', 'read_insights'].filter(p => !perms.includes(p));
  const page = (await get('me/accounts', {access_token: token, fields: 'name,instagram_business_account{username}'})).data.find(p => /posta/i.test(p.name));
  if (!page?.instagram_business_account) throw new Error('el token no ve la página de Posta con su Instagram');
  const file = new URL('../../.env', import.meta.url), old = fs.readFileSync(file, 'utf8').split('\n').filter(l => !l.startsWith('META_TOKEN='));
  fs.writeFileSync(file, old.join('\n').replace(/\n*$/, '\n') + `META_TOKEN=${token}\n`);
  console.log(`Guardado. Ve ${page.name} y @${page.instagram_business_account.username}.` + (missing.length ? ` Le falta: ${missing.join(', ')} (sin eso faltan números).` : ' Tiene todos los permisos.'));
} catch (e) { console.error('No guardé nada:', String(e.message).replaceAll(token, '…')); process.exit(1); }
