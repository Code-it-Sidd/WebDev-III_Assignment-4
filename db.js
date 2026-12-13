const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, 'data.json');

/** Read users, notes, and chat messages from data.json. */
function read() {
  if (!fs.existsSync(DATA_FILE)) {
    return { users: [], notes: [], messages: [] };
  }
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  return {
    users: parsed.users || [],
    notes: parsed.notes || [],
    messages: parsed.messages || [],
  };
}

/** Persist state to data.json. */
function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/** Generate a 24-character hex ID. */
function newId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = { read, save, newId };
