// controllers/authController.js
const { readJSON, writeJSON } = require('../lib/db');
const { hashPassword, verifyPassword, signPayload } = require('../lib/auth');
const { sendJSON, sendError, parseJSONBody, generateId } = require('../lib/utils');
const path = require('path');

const USERS_FILE = 'users.json';

async function register(req, res) {
  try {
    const body = await parseJSONBody(req);
    const { name, email, password } = body;
    if (!name || !email || !password) return sendError(res, 400, 'name, email, and password are required');

    const users = await readJSON(USERS_FILE);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return sendError(res, 409, 'Email already registered');

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: generateId(),
      name,
      email: email.toLowerCase(),
      password: passwordHash,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    await writeJSON(USERS_FILE, users);

    const token = signPayload({ sub: newUser.id, email: newUser.email });
    sendJSON(res, 201, { user: { id: newUser.id, name: newUser.name, email: newUser.email }, token });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

async function login(req, res) {
  try {
    const body = await parseJSONBody(req);
    const { email, password } = body;
    if (!email || !password) return sendError(res, 400, 'email and password required');

    const users = await readJSON(USERS_FILE);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return sendError(res, 401, 'Invalid credentials');

    const ok = await verifyPassword(password, user.password);
    if (!ok) return sendError(res, 401, 'Invalid credentials');

    const token = signPayload({ sub: user.id, email: user.email });
    sendJSON(res, 200, { user: { id: user.id, name: user.name, email: user.email }, token });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

module.exports = { register, login };
