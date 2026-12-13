const jwt = require('jsonwebtoken');

/** Extract JWT from either the Authorization Bearer header or the token cookie. */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  const cookieHeader = req.headers.cookie || '';
  const tokenCookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('token='));

  return tokenCookie ? decodeURIComponent(tokenCookie.slice(6)) : null;
}

/** Require a valid JWT before allowing access to protected routes. */
function verifyToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

/** Restrict access to users whose JWT role matches one of the allowed roles. */
function allowRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
}

module.exports = { verifyToken, allowRole };
