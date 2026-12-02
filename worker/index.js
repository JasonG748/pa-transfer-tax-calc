/* MBOTP worker: accounts and saved data for the closing cost worksheet.
   Everything else on the site is served as static assets. */

const SESSION_COOKIE = 'mbotp_sid';
const SESSION_DAYS = 30;
const PBKDF2_ITERATIONS = 100000;
const MAX_BODY = 400000;            // bytes of JSON accepted per request
const MAX_ESTIMATES = 1000;
const APP_PATH = '/calcs/closing-costs';

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
});
const fail = (status, error) => json({ error }, status);

function randomHex(bytes) { const a = new Uint8Array(bytes); crypto.getRandomValues(a); return hex(a); }
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() {                 // 16 characters, shown as XXXX-XXXX-XXXX-XXXX
  const a = new Uint8Array(16); crypto.getRandomValues(a);
  let s = ''; for (const b of a) s += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return s;
}
const prettyCode = s => s.match(/.{4}/g).join('-');
const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256));
}
function sameHex(a, b) {             // constant-time compare
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/* ── database ── */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, nmls TEXT NOT NULL,
     pw_hash TEXT NOT NULL, pw_salt TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member', disabled INTEGER NOT NULL DEFAULT 0,
     fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS invites (code_hash TEXT PRIMARY KEY, hint TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL,
     created INTEGER NOT NULL, expires INTEGER NOT NULL, used_by TEXT, used_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS resets (code_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS blobs (user_id TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (user_id, k))`,
  `CREATE TABLE IF NOT EXISTS estimates (user_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, funds REAL NOT NULL DEFAULT 0,
     options INTEGER NOT NULL DEFAULT 1, updated INTEGER NOT NULL, doc TEXT NOT NULL, PRIMARY KEY (user_id, id))`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id)`,
];
let schemaReady = null;
function ensureSchema(env) {
  if (!schemaReady) schemaReady = env.DB.batch(SCHEMA.map(s => env.DB.prepare(s))).catch(e => { schemaReady = null; throw e; });
  return schemaReady;
}

/* ── sessions ── */
function readCookie(request, name) {
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}
const sessionCookie = (token, maxAge) => `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
async function currentUser(request, env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.nmls, u.role FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires > ? AND u.disabled = 0`).bind(await sha256(token), now()).first();
  return row || null;
}
async function startSession(env, userId) {
  const token = randomHex(32);
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)')
    .bind(await sha256(token), userId, now() + SESSION_DAYS * 86400).run();
  return sessionCookie(token, SESSION_DAYS * 86400);
}

/* ── request helpers ── */
async function body(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) throw new HttpError(415, 'Send JSON.');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new HttpError(413, 'That is too much data to save at once.');
  try { const v = JSON.parse(text); if (v && typeof v === 'object') return v; } catch (e) {}
  throw new HttpError(400, 'That request could not be read.');
}
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 200;
function checkPassword(p) {
  if (typeof p !== 'string' || p.length < 10) throw new HttpError(400, 'Use a password of at least 10 characters.');
  if (p.length > 200) throw new HttpError(400, 'That password is too long.');
}
const publicUser = u => ({ id: u.id, email: u.email, name: u.name, nmls: u.nmls, role: u.role });

/* ── routes ── */
async function api(request, env, url) {
  const method = request.method, path = url.pathname.replace(/\/+$/, '');
  if (method !== 'GET' && method !== 'HEAD') {                       // same-site requests only
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== url.host) throw new HttpError(403, 'Request blocked.');
  }
  await ensureSchema(env);
  const db = env.DB;

  /* signed-out routes */
  if (path === '/api/signup' && method === 'POST') {
    const b = await body(request);
    const email = str(b.email, 200).toLowerCase(), name = str(b.name, 120), nmls = str(b.nmls, 12);
    if (!validEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
    if (!name) throw new HttpError(400, 'Enter your name.');
    if (!/^\d{3,12}$/.test(nmls)) throw new HttpError(400, 'Enter your NMLS ID (numbers only).');
    checkPassword(b.password);
    const code = normCode(b.invite);
    if (code.length !== 16) throw new HttpError(400, 'That invite code doesn’t look right.');
    const codeHash = await sha256(code);
    let role = 'member', invite = null;
    const ownerExists = await db.prepare(`SELECT 1 FROM users WHERE role = 'owner' LIMIT 1`).first();
    if (!ownerExists && env.OWNER_INVITE_HASH && sameHex(codeHash, env.OWNER_INVITE_HASH)) role = 'owner';
    else {
      invite = await db.prepare('SELECT code_hash FROM invites WHERE code_hash = ? AND used_by IS NULL AND expires > ?').bind(codeHash, now()).first();
      if (!invite) throw new HttpError(403, 'That invite code isn’t valid or has already been used.');
    }
    if (await db.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()) throw new HttpError(409, 'There is already an account with that email. Sign in instead.');
    const id = randomHex(12), salt = randomHex(16);
    await db.prepare('INSERT INTO users (id, email, name, nmls, pw_hash, pw_salt, role, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, email, name, nmls, await hashPassword(b.password, salt), salt, role, now()).run();
    if (invite) {
      const used = await db.prepare('UPDATE invites SET used_by = ?, used_at = ? WHERE code_hash = ? AND used_by IS NULL').bind(id, now(), codeHash).run();
      if (!used.meta.changes) { await db.prepare('DELETE FROM users WHERE id = ?').bind(id).run(); throw new HttpError(403, 'That invite code has already been used.'); }
    }
    return json({ user: publicUser({ id, email, name, nmls, role }) }, 200, { 'set-cookie': await startSession(env, id) });
  }

  if (path === '/api/login' && method === 'POST') {
    const b = await body(request), email = str(b.email, 200).toLowerCase(), password = String(b.password || '');
    const u = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    const hash = await hashPassword(password.slice(0, 200), u ? u.pw_salt : '00000000000000000000000000000000');
    if (u && u.locked_until > now()) throw new HttpError(429, 'Too many tries. Wait 15 minutes and try again.');
    if (!u || u.disabled || !sameHex(hash, u.pw_hash)) {
      if (u) { const fails = u.fails + 1; await db.prepare('UPDATE users SET fails = ?, locked_until = ? WHERE id = ?').bind(fails >= 8 ? 0 : fails, fails >= 8 ? now() + 900 : 0, u.id).run(); }
      throw new HttpError(401, 'That email or password isn’t right.');
    }
    await db.prepare('UPDATE users SET fails = 0, locked_until = 0 WHERE id = ?').bind(u.id).run();
    return json({ user: publicUser(u) }, 200, { 'set-cookie': await startSession(env, u.id) });
  }

  if (path === '/api/reset' && method === 'POST') {                   // finish a reset with a code from the account owner
    const b = await body(request), email = str(b.email, 200).toLowerCase();
    checkPassword(b.password);
    const row = await db.prepare(`SELECT r.code_hash, r.user_id FROM resets r JOIN users u ON u.id = r.user_id WHERE r.code_hash = ? AND r.expires > ? AND u.email = ?`)
      .bind(await sha256(normCode(b.code)), now(), email).first();
    if (!row) throw new HttpError(403, 'That reset code isn’t valid for this email, or it has expired.');
    const salt = randomHex(16);
    await db.batch([
      db.prepare('UPDATE users SET pw_hash = ?, pw_salt = ?, fails = 0, locked_until = 0 WHERE id = ?').bind(await hashPassword(b.password, salt), salt, row.user_id),
      db.prepare('DELETE FROM resets WHERE user_id = ?').bind(row.user_id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.user_id),
    ]);
    return json({ ok: true });
  }

  if (path === '/api/logout' && method === 'POST') {
    const token = readCookie(request, SESSION_COOKIE);
    if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', 0) });
  }

  /* everything below needs a signed-in user */
  const me = await currentUser(request, env);
  if (path === '/api/me' && method === 'GET') return me ? json({ user: publicUser(me) }) : fail(401, 'Not signed in.');
  if (!me) throw new HttpError(401, 'Sign in to continue.');

  if (path === '/api/password' && method === 'POST') {
    const b = await body(request);
    checkPassword(b.next);
    const u = await db.prepare('SELECT pw_hash, pw_salt FROM users WHERE id = ?').bind(me.id).first();
    if (!sameHex(await hashPassword(String(b.current || '').slice(0, 200), u.pw_salt), u.pw_hash)) throw new HttpError(403, 'Your current password isn’t right.');
    const salt = randomHex(16), keep = await sha256(readCookie(request, SESSION_COOKIE));
    await db.batch([
      db.prepare('UPDATE users SET pw_hash = ?, pw_salt = ? WHERE id = ?').bind(await hashPassword(b.next, salt), salt, me.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(me.id, keep),
    ]);
    return json({ ok: true });
  }

  /* profile + fee templates: one JSON document each */
  if (path === '/api/data' && method === 'GET') {
    const blobs = await db.prepare('SELECT k, v FROM blobs WHERE user_id = ?').bind(me.id).all();
    const out = { user: publicUser(me), profile: null, templates: null };
    for (const r of blobs.results) if (r.k === 'profile' || r.k === 'templates') out[r.k] = JSON.parse(r.v);
    const list = await db.prepare('SELECT id, name, funds, options, updated FROM estimates WHERE user_id = ? ORDER BY updated DESC').bind(me.id).all();
    out.estimates = list.results;
    return json(out);
  }
  const blob = path.match(/^\/api\/(profile|templates)$/);
  if (blob && method === 'PUT') {
    const b = await body(request);
    if (blob[1] === 'templates' && !Array.isArray(b.templates)) throw new HttpError(400, 'Templates were not sent.');
    const value = blob[1] === 'templates' ? b.templates : b.profile;
    if (!value || typeof value !== 'object') throw new HttpError(400, 'Nothing to save.');
    await db.prepare('INSERT INTO blobs (user_id, k, v, updated) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, k) DO UPDATE SET v = excluded.v, updated = excluded.updated')
      .bind(me.id, blob[1], JSON.stringify(value), now()).run();
    return json({ ok: true });
  }

  /* saved estimates */
  const est = path.match(/^\/api\/estimates\/([A-Za-z0-9_-]{4,40})$/);
  if (est) {
    const id = est[1];
    if (method === 'GET') {
      const row = await db.prepare('SELECT doc FROM estimates WHERE user_id = ? AND id = ?').bind(me.id, id).first();
      return row ? json({ doc: JSON.parse(row.doc) }) : fail(404, 'That estimate no longer exists.');
    }
    if (method === 'PUT') {
      const b = await body(request);
      if (!b.doc || typeof b.doc !== 'object') throw new HttpError(400, 'Nothing to save.');
      const exists = await db.prepare('SELECT 1 FROM estimates WHERE user_id = ? AND id = ?').bind(me.id, id).first();
      if (!exists) {
        const c = await db.prepare('SELECT COUNT(*) AS n FROM estimates WHERE user_id = ?').bind(me.id).first();
        if (c.n >= MAX_ESTIMATES) throw new HttpError(409, 'You have reached the limit of saved estimates. Delete some to save more.');
      }
      const updated = now();
      await db.prepare(`INSERT INTO estimates (user_id, id, name, funds, options, updated, doc) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (user_id, id) DO UPDATE SET name = excluded.name, funds = excluded.funds, options = excluded.options, updated = excluded.updated, doc = excluded.doc`)
        .bind(me.id, id, str(b.name, 160) || 'Untitled estimate', Number(b.funds) || 0, Math.max(1, Math.min(3, Number(b.options) || 1)), updated, JSON.stringify(b.doc)).run();
      return json({ ok: true, updated });
    }
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM estimates WHERE user_id = ? AND id = ?').bind(me.id, id).run();
      return json({ ok: true });
    }
  }

  /* owner only: invites and members */
  if (path.startsWith('/api/admin/')) {
    if (me.role !== 'owner') throw new HttpError(403, 'Only the account owner can do that.');
    if (path === '/api/admin/overview' && method === 'GET') {
      const users = await db.prepare('SELECT id, email, name, nmls, role, disabled, created FROM users ORDER BY created').all();
      const invites = await db.prepare(`SELECT i.code_hash AS id, i.hint, i.note, i.created, i.expires, i.used_at, u.email AS used_by
        FROM invites i LEFT JOIN users u ON u.id = i.used_by ORDER BY i.created DESC LIMIT 200`).all();
      return json({ users: users.results, invites: invites.results, now: now() });
    }
    if (path === '/api/admin/invites' && method === 'POST') {
      const b = await body(request), code = newCode();
      await db.prepare('INSERT INTO invites (code_hash, hint, note, created_by, created, expires) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(await sha256(code), code.slice(0, 4), str(b.note, 120), me.id, now(), now() + 30 * 86400).run();
      return json({ code: prettyCode(code) });
    }
    const inv = path.match(/^\/api\/admin\/invites\/([0-9a-f]{64})$/);
    if (inv && method === 'DELETE') {
      await db.prepare('DELETE FROM invites WHERE code_hash = ? AND used_by IS NULL').bind(inv[1]).run();
      return json({ ok: true });
    }
    const usr = path.match(/^\/api\/admin\/users\/([0-9a-f]{24})\/(reset|disable|enable)$/);
    if (usr && method === 'POST') {
      const target = await db.prepare('SELECT id, role FROM users WHERE id = ?').bind(usr[1]).first();
      if (!target) throw new HttpError(404, 'That member no longer exists.');
      if (usr[2] === 'reset') {
        const code = newCode();
        await db.batch([
          db.prepare('DELETE FROM resets WHERE user_id = ?').bind(target.id),
          db.prepare('INSERT INTO resets (code_hash, user_id, expires) VALUES (?, ?, ?)').bind(await sha256(code), target.id, now() + 86400),
        ]);
        return json({ code: prettyCode(code) });
      }
      if (target.role === 'owner') throw new HttpError(400, 'The owner account can’t be turned off.');
      const off = usr[2] === 'disable' ? 1 : 0;
      await db.batch([
        db.prepare('UPDATE users SET disabled = ? WHERE id = ?').bind(off, target.id),
        db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(off ? target.id : ''),
      ]);
      return json({ ok: true });
    }
  }
  throw new HttpError(404, 'Not found.');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try { return await api(request, env, url); }
      catch (e) {
        if (e instanceof HttpError) return fail(e.status, e.message);
        console.error('api error', e && e.stack || e);
        return fail(500, 'Something went wrong on our side. Try again.');
      }
    }
    /* the worksheet is members-only: send signed-out visitors to the sign-in page */
    if (url.pathname === APP_PATH || url.pathname.startsWith(APP_PATH + '/')) {
      let user = null;
      try { await ensureSchema(env); user = await currentUser(request, env); } catch (e) { console.error('gate error', e && e.stack || e); }
      if (!user) return Response.redirect(url.origin + '/account/?next=' + encodeURIComponent(APP_PATH + '/'), 302);
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set('cache-control', 'private, no-cache');
      return out;
    }
    return env.ASSETS.fetch(request);
  },
};
