const EventEmitter = require('events');

const MAX_RECENT_EVENTS = 50;
const appEvents = new EventEmitter();
const recentEvents = [];
let socketServer = null;

/** Attach Socket.IO so emitted domain events also stream to connected clients. */
appEvents.attachSocketServer = (io) => {
  socketServer = io;
};

appEvents.getRecentEvents = () => [...recentEvents];

function recordAndBroadcast(type, payload, logLine) {
  const entry = { type, payload, timestamp: new Date().toISOString() };
  recentEvents.push(entry);
  if (recentEvents.length > MAX_RECENT_EVENTS) {
    recentEvents.shift();
  }
  if (logLine) {
    console.log(logLine);
  }
  if (socketServer) {
    socketServer.emit('platform:event', entry);
  }
}

appEvents.on('userRegistered', (user) => {
  recordAndBroadcast(
    'userRegistered',
    { id: user._id, username: user.username, role: user.role },
    `[event] User registered: ${user.username} (${user.role})`
  );
});

appEvents.on('userLoggedIn', (user) => {
  recordAndBroadcast(
    'userLoggedIn',
    { id: user._id, username: user.username, role: user.role },
    `[event] User logged in: ${user.username}`
  );
});

appEvents.on('userRoleUpdated', (data) => {
  recordAndBroadcast(
    'userRoleUpdated',
    data,
    `[event] Role updated: ${data.username} -> ${data.role}`
  );
});

appEvents.on('noteCreated', (note) => {
  recordAndBroadcast(
    'noteCreated',
    { id: note._id, title: note.title, owner: note.owner },
    `[event] Note created: "${note.title}"`
  );
});

appEvents.on('noteUpdated', (note) => {
  recordAndBroadcast(
    'noteUpdated',
    { id: note._id, title: note.title, owner: note.owner },
    `[event] Note updated: "${note.title}"`
  );
});

appEvents.on('noteDeleted', (note) => {
  recordAndBroadcast(
    'noteDeleted',
    { id: note._id, title: note.title, owner: note.owner },
    `[event] Note deleted: "${note.title}"`
  );
});

appEvents.on('chatJoined', (data) => {
  recordAndBroadcast('chatJoined', data);
});

appEvents.on('chatMessage', (data) => {
  recordAndBroadcast('chatMessage', data);
});

module.exports = appEvents;
