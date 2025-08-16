// lib/utils.js
const { StringDecoder } = require('string_decoder');
const crypto = require('crypto');

function parseJSONBody(req) {
  return new Promise((resolve, reject) => {
    const decoder = new StringDecoder('utf8');
    let buffer = '';
    req.on('data', chunk => (buffer += decoder.write(chunk)));
    req.on('end', () => {
      buffer += decoder.end();
      if (!buffer) return resolve({});
      try {
        const data = JSON.parse(buffer);
        resolve(data);
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendError(res, statusCode, message) {
  sendJSON(res, statusCode, { error: message });
}

function generateId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return crypto.randomBytes(16).toString('hex');
}

function parseIdFromUrl(url) {
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

function isPositiveNumber(n) {
  const num = Number(n);
  return Number.isFinite(num) && num >= 0;
}

module.exports = { parseJSONBody, sendJSON, sendError, generateId, parseIdFromUrl, isPositiveNumber };
