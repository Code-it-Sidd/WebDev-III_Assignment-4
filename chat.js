const jwt = require('jsonwebtoken');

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

/** Configure JWT-authenticated Socket.IO real-time chat rooms. */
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

    // Join the default "general" room on connect so CLI/Postman clients work immediately.
    socket.room = 'general';
    socket.join('general');
    console.log(`${socket.id} joined room general`);
    socket.to('general').emit('info', `${socket.user.username} joined the room`);

    socket.on('joinRoom', (room) => {
      if (typeof room !== 'string' || !room.trim()) return;
      const targetRoom = room.trim();
      if (targetRoom === socket.room) return;

      if (socket.room) socket.leave(socket.room);
      socket.room = targetRoom;
      socket.join(targetRoom);

      console.log(`${socket.id} joined room ${targetRoom}`);
      socket.to(targetRoom).emit('info', `${socket.user.username} joined the room`);
    });

    socket.on('chatMessage', (payload) => {
      const rawText = typeof payload === 'string' ? payload : payload && payload.text;
      if (!socket.room || typeof rawText !== 'string' || !rawText.trim()) return;

      // Identity always comes from the verified JWT, never from client input.
      const username = socket.user.username;
      const text = rawText.trim();
      console.log(`[${socket.room}] ${username}: ${text}`);
      io.to(socket.room).emit('chatMessage', {
        username,
        text,
        createdAt: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = startChat;
