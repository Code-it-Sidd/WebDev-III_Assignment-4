const jwt = require('jsonwebtoken');

const db = require('./db');
const appEvents = require('./events');

const DEFAULT_ROOM = 'general';
const ROOM_HISTORY_LIMIT = 25;

/** Extract JWT from Socket.IO auth payload, Authorization header, or cookie. */
function extractSocketToken(handshake) {
  if (handshake.auth && handshake.auth.token) {
    return handshake.auth.token;
  }

  const authHeader = handshake.headers && handshake.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  const cookieHeader = (handshake.headers && handshake.headers.cookie) || '';
  const tokenCookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('token='));

  return tokenCookie ? decodeURIComponent(tokenCookie.slice(6)) : null;
}

function getRoomHistory(room) {
  return db
    .read()
    .messages.filter((m) => m.room === room)
    .slice(-ROOM_HISTORY_LIMIT);
}

/** Configure JWT-authenticated Socket.IO real-time room chat with message history. */
function startChat(io) {
  io.use((socket, next) => {
    const token = extractSocketToken(socket.handshake);
    if (!token) {
      return next(new Error('No token provided'));
    }

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    const joinChatRoom = (targetRoom, announceJoin = true) => {
      if (socket.room && socket.room !== targetRoom) {
        socket.leave(socket.room);
      }
      socket.room = targetRoom;
      socket.join(targetRoom);

      if (announceJoin) {
        console.log(`${socket.id} joined room ${targetRoom}`);
        appEvents.emit('chatJoined', {
          room: targetRoom,
          username: socket.user.username,
        });
        socket.to(targetRoom).emit('info', `${socket.user.username} joined #${targetRoom}`);
      }

      socket.emit('roomHistory', {
        room: targetRoom,
        messages: getRoomHistory(targetRoom),
      });
    };

    // Auto-join the default "general" room so Postman/CLI clients work immediately.
    joinChatRoom(DEFAULT_ROOM, true);

    socket.on('joinRoom', (payload) => {
      const rawRoom = typeof payload === 'string' ? payload : payload && payload.room;
      if (typeof rawRoom !== 'string' || !rawRoom.trim()) return;
      const targetRoom = rawRoom.trim();
      if (targetRoom === socket.room) return;
      joinChatRoom(targetRoom, true);
    });

    socket.on('chatMessage', (payload) => {
      const rawText =
        typeof payload === 'string'
          ? payload
          : payload && (payload.text ?? payload.message);
      const targetRoom =
        (payload && typeof payload === 'object' && payload.room && String(payload.room).trim()) ||
        socket.room ||
        DEFAULT_ROOM;

      if (typeof rawText !== 'string' || !rawText.trim()) return;

      // Identity always comes from the verified JWT, never from client input.
      const data = db.read();
      const entry = {
        id: db.newId(),
        room: targetRoom,
        username: socket.user.username,
        text: rawText.trim(),
        createdAt: new Date().toISOString(),
      };
      data.messages.push(entry);
      db.save(data);

      console.log(`[${targetRoom}] ${entry.username}: ${entry.text}`);
      appEvents.emit('chatMessage', {
        room: targetRoom,
        username: entry.username,
        text: entry.text,
      });
      io.to(targetRoom).emit('chatMessage', entry);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = startChat;
