const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, 'data.json');

/** Read users and notes from the JSON store, initializing if missing. */
function read() {
  if (!fs.existsSync(DATA_FILE)) {
    return { users: [], notes: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

/** Persist users and notes back to data.json. */
function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

/** Generate a 24-character hex ID (similar to a MongoDB ObjectId). */
function newId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = { read, save, newId };
