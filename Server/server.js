// server.js
require('dotenv').config && require('dotenv').config();
const http = require('http');
const url = require('url');
const { register, login } = require('./controllers/authController');
const transactionsController = require('./controllers/transactionsController');
const { verifyToken } = require('./lib/auth');
const { sendJSON, sendError } = require('./lib/utils');

const PORT = process.env.PORT || 4000;

function parseAuthToken(req) {
  const auth = req.headers['authorization'];
  if (!auth) return null;
  const parts = auth.split(' ');
  if (parts.length !== 2) return null;
  const scheme = parts[0];
  const token = parts[1];
  if (!/^Bearer$/i.test(scheme)) return null;
  return token;
}

async function authMiddleware(req, res) {
  const token = parseAuthToken(req);
  if (!token) return null;
  const payload = verifyToken(token);
  return payload; // null if invalid/expired
}

function setCORSHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

const server = http.createServer(async (req, res) => {
  setCORSHeaders(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  // Public endpoints
  if (req.method === 'POST' && pathname === '/api/register') return register(req, res);
  if (req.method === 'POST' && pathname === '/api/login') return login(req, res);

  // Protected endpoints — verify token
  const user = await authMiddleware(req, res);
  if (!user) return sendError(res, 401, 'Unauthorized or missing token');

  // Transactions routes
  if (pathname === '/api/transactions' && req.method === 'GET') return transactionsController.listTransactions(req, res, user);
  if (pathname === '/api/transactions' && req.method === 'POST') return transactionsController.createTransaction(req, res, user);

  // operations with id: /api/transactions/:id
  if (pathname.startsWith('/api/transactions/') && req.method === 'PUT') return transactionsController.updateTransaction(req, res, user);
  if (pathname.startsWith('/api/transactions/') && req.method === 'DELETE') return transactionsController.deleteTransaction(req, res, user);

  // summary
  if (pathname === '/api/summary' && req.method === 'GET') return transactionsController.summary(req, res, user);

  // /api/me returns the user info (from token)
  if (pathname === '/api/me' && req.method === 'GET') {
    return sendJSON(res, 200, { user: { id: user.sub, email: user.email } });
  }

  sendError(res, 404, 'Not found');
});

server.listen(PORT, () => {
  console.log(`FinTrack-Pro backend running on http://localhost:${PORT}`);
});

