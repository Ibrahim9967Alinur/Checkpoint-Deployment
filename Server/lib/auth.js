// lib/auth.js
const crypto = require('crypto');
const util = require('util');
const scrypt = util.promisify(crypto.scrypt);

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';
const TOKEN_EXPIRES_IN = process.env.TOKEN_EXPIRES_IN || '7d'; // supports Nd, Nh, Nm, Ns, or number of seconds

function hashPassword(password, salt = null) {
  return (async () => {
    const _salt = salt || crypto.randomBytes(16).toString('hex');
    const derived = await scrypt(password, _salt, 64);
    return `${_salt}:${derived.toString('hex')}`;
  })();
}

async function verifyPassword(password, stored) {
  const [salt, keyHex] = stored.split(':');
  const derived = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(keyHex, 'hex'), Buffer.from(derived.toString('hex'), 'hex'));
}

// --- minimal JWT-like implementation ---
function base64url(input) {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function signPayload(payloadObj, expiresIn = TOKEN_EXPIRES_IN) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const exp = now + parseExpires(expiresIn);
  const payload = base64url(JSON.stringify({ ...payloadObj, iat: now, exp }));
  const signature = sign(`${header}.${payload}`);
  return `${header}.${payload}.${signature}`;
}
function parseExpires(str) {
  if (typeof str === 'number') return Math.floor(str);
  const matched = /^(\d+)([smhd])$/.exec(String(str));
  if (!matched) return 7 * 24 * 3600; // default 7 days
  const v = Number(matched[1]);
  const unit = matched[2];
  if (unit === 's') return v;
  if (unit === 'm') return v * 60;
  if (unit === 'h') return v * 3600;
  if (unit === 'd') return v * 86400;
  return v;
}
function sign(str) {
  return crypto.createHmac('sha256', JWT_SECRET).update(str).digest('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function verifyToken(token) {
  try {
    const [headerB64, payloadB64, sig] = token.split('.');
    if (!headerB64 || !payloadB64 || !sig) return null;
    const expected = sign(`${headerB64}.${payloadB64}`);
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const payloadJson = Buffer.from(payloadB64.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    const payload = JSON.parse(payloadJson);
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null;
    return payload;
  } catch (err) {
    return null;
  }
}

module.exports = { hashPassword, verifyPassword, signPayload, verifyToken };
