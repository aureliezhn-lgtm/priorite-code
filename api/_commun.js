// Outils partagés par les fonctions : base, sessions, mots de passe, limites. (Le « _ » évite d'en faire une route.)
import pg from 'pg';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt), JOURS = 60;
let pool, prete;
const TABLES = `
SELECT pg_advisory_xact_lock(715201);
CREATE TABLE IF NOT EXISTS pc_comptes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE NOT NULL, mdp text NOT NULL, secours text NOT NULL, donnees jsonb NOT NULL DEFAULT '{}', version int NOT NULL DEFAULT 0, cree timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS pc_sessions (jeton text PRIMARY KEY, compte uuid NOT NULL REFERENCES pc_comptes(id) ON DELETE CASCADE, expire timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS pc_essais (cle text NOT NULL, quand timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS pc_essais_i ON pc_essais (cle, quand);`;
export class Refus extends Error { constructor(code, message) { super(message); this.code = code; } }
export async function sql(q, p = []) {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!pool) { pool = new pg.Pool({ connectionString: url, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 }); pool.on('error', () => {}); }
  prete ??= pool.query(TABLES).catch(e => { prete = null; throw e; });
  await prete;
  return (await pool.query(q, p)).rows;
}
export const sha = s => createHash('sha256').update(s).digest('hex');
export async function hacher(m) { const sel = randomBytes(16); return sel.toString('hex') + ':' + (await derive(m, sel, 64)).toString('hex'); }
export async function verifier(m, h) { const [sel, c] = h.split(':'); return timingSafeEqual(Buffer.from(c, 'hex'), await derive(m, Buffer.from(sel, 'hex'), 64)); }
export function codeSecours() { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; while (s.length < 16) for (const o of randomBytes(24)) if (o < 248 && s.length < 16) s += a[o % 31]; return s.match(/.{4}/g).join('-'); }
export const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const cookie = (req, v, age) => `pc_session=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${process.env.VERCEL || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`;
const jetonDe = req => /(?:^|;\s*)pc_session=([\w-]{20,})/.exec(req.headers.cookie || '')?.[1];
export async function ouvrir(req, res, id) {
  const j = randomBytes(32).toString('base64url');
  await sql(`INSERT INTO pc_sessions VALUES ($1, $2, now() + interval '${JOURS} days')`, [sha(j), id]);
  await sql('DELETE FROM pc_sessions WHERE expire < now()');
  res.setHeader('Set-Cookie', cookie(req, j, JOURS * 86400));
}
export async function fermer(req, res) { const j = jetonDe(req); if (j) await sql('DELETE FROM pc_sessions WHERE jeton = $1', [sha(j)]); res.setHeader('Set-Cookie', cookie(req, '', 0)); }
export async function compteDe(req) {
  const j = jetonDe(req);
  const [c] = j ? await sql('SELECT c.* FROM pc_sessions s JOIN pc_comptes c ON c.id = s.compte WHERE s.jeton = $1 AND s.expire > now()', [sha(j)]) : [];
  if (!c) throw new Refus(401, 'Connecte-toi pour continuer.');
  return c;
}
export const ip = req => sha('ip' + (req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || ''));
export async function limiter(cle, max, minutes) {
  await sql(`DELETE FROM pc_essais WHERE quand < now() - interval '1 day'`);
  await sql('INSERT INTO pc_essais (cle) VALUES ($1)', [cle]);
  const [{ n }] = await sql('SELECT count(*)::int n FROM pc_essais WHERE cle = $1 AND quand > now() - make_interval(mins => $2)', [cle, minutes]);
  if (n > max) throw new Refus(429, 'Trop d’essais. Réessaie dans quelques minutes.');
}
export async function corps(req, max = 20000) {
  if (!String(req.headers['content-type']).startsWith('application/json')) throw new Refus(415, 'Format non accepté.');
  if (+req.headers['content-length'] > max) throw new Refus(413, 'Données trop volumineuses.');
  let c;
  try {
    c = req.body; // déjà lu par Vercel
    if (c === undefined) { let t = ''; for await (const x of req) { t += x; if (t.length > max) throw new Refus(413, 'Données trop volumineuses.'); } c = JSON.parse(t); }
  } catch (e) { throw e instanceof Refus ? e : new Refus(400, 'Demande illisible.'); }
  if (!c || typeof c !== 'object' || Array.isArray(c)) throw new Refus(400, 'Demande illisible.');
  return c;
}
export const route = f => async (req, res) => {
  const rep = (code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(o)); };
  try {
    if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) throw new Refus(503, 'Les comptes ne sont pas encore activés.');
    if (req.method !== 'GET') { let h; try { h = new URL(req.headers.origin).host; } catch {} if (h !== req.headers.host) throw new Refus(403, 'Origine refusée.'); }
    rep(200, await f(req, res));
  } catch (e) {
    if (e instanceof Refus) return rep(e.code, { erreur: e.message, ...e.plus });
    console.error(e.code || '', e.message); rep(500, { erreur: 'Un problème est survenu. Réessaie dans un instant.' });
  }
};
