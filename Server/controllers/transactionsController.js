// controllers/transactionsController.js
const { readJSON, writeJSON } = require('../lib/db');
const { sendJSON, sendError, parseJSONBody, generateId, parseIdFromUrl, isPositiveNumber } = require('../lib/utils');

const TRANSACTIONS_FILE = 'transactions.json';
const USERS_FILE = 'users.json';

async function listTransactions(req, res, user) {
  try {
    const all = await readJSON(TRANSACTIONS_FILE);
    const mine = all.filter(t => t.userId === user.sub).sort((a,b) => new Date(b.date) - new Date(a.date));
    sendJSON(res, 200, { transactions: mine });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

async function createTransaction(req, res, user) {
  try {
    const body = await parseJSONBody(req);
    const { type, amount, description, date } = body;
    if (!['income','expense'].includes(type)) return sendError(res, 400, 'type must be "income" or "expense"');
    if (!isPositiveNumber(amount)) return sendError(res, 400, 'amount must be a non-negative number');

    const all = await readJSON(TRANSACTIONS_FILE);
    const t = {
      id: generateId(),
      userId: user.sub,
      type,
      amount: Number(amount),
      description: description || '',
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    all.push(t);
    await writeJSON(TRANSACTIONS_FILE, all);
    sendJSON(res, 201, { transaction: t });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

async function updateTransaction(req, res, user) {
  try {
    const id = parseIdFromUrl(req.url);
    const body = await parseJSONBody(req);
    const all = await readJSON(TRANSACTIONS_FILE);
    const idx = all.findIndex(x => x.id === id && x.userId === user.sub);
    if (idx === -1) return sendError(res, 404, 'Transaction not found');
    const t = all[idx];
    if (body.type && !['income','expense'].includes(body.type)) return sendError(res, 400, 'Invalid type');
    if (body.amount !== undefined && !isPositiveNumber(body.amount)) return sendError(res, 400, 'Invalid amount');

    all[idx] = {
      ...t,
      type: body.type || t.type,
      amount: body.amount !== undefined ? Number(body.amount) : t.amount,
      description: body.description !== undefined ? body.description : t.description,
      date: body.date || t.date,
      updatedAt: new Date().toISOString()
    };
    await writeJSON(TRANSACTIONS_FILE, all);
    sendJSON(res, 200, { transaction: all[idx] });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

async function deleteTransaction(req, res, user) {
  try {
    const id = parseIdFromUrl(req.url);
    const all = await readJSON(TRANSACTIONS_FILE);
    const idx = all.findIndex(x => x.id === id && x.userId === user.sub);
    if (idx === -1) return sendError(res, 404, 'Transaction not found');
    const [deleted] = all.splice(idx, 1);
    await writeJSON(TRANSACTIONS_FILE, all);
    sendJSON(res, 200, { deleted });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

async function summary(req, res, user) {
  try {
    const all = await readJSON(TRANSACTIONS_FILE);
    const mine = all.filter(t => t.userId === user.sub);
    const income = mine.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = mine.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    sendJSON(res, 200, { income, expense, balance, transactionsCount: mine.length });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

module.exports = { listTransactions, createTransaction, updateTransaction, deleteTransaction, summary };
