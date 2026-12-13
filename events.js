const EventEmitter = require('events');

const appEvents = new EventEmitter();

appEvents.on('userRegistered', (user) => {
  console.log(`[event] User registered: ${user.username} (${user.role})`);
});

appEvents.on('userLoggedIn', (user) => {
  console.log(`[event] User logged in: ${user.username}`);
});

appEvents.on('noteCreated', (note) => {
  console.log(`[event] Note created: "${note.title}"`);
});

appEvents.on('noteUpdated', (note) => {
  console.log(`[event] Note updated: "${note.title}"`);
});

appEvents.on('noteDeleted', (note) => {
  console.log(`[event] Note deleted: "${note.title}"`);
});

module.exports = appEvents;
