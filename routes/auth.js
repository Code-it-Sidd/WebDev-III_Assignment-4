const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../db');
const appEvents = require('../events');
const { verifyToken, allowRole } = require('../middleware/auth');

const ALLOWED_ROLES = ['user', 'admin'];

router.post('/signup', async (req, res, next) => {
  try {
    const { username, email, password, role = 'user' } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Role must be user or admin' });
    }

    const data = db.read();
    if (data.users.some((u) => u.email === email)) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: db.newId(),
      username,
      email,
      password: hashedPassword,
      role,
    };

    data.users.push(user);
    db.save(data);

    appEvents.emit('userRegistered', user);
    res.status(201).json({
      message: 'User registered',
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = db.read().users.find((u) => u.email === email);
    const isMatch = user && (await bcrypt.compare(password, user.password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 60 * 60 * 1000,
    });

    appEvents.emit('userLoggedIn', user);
    res.json({ message: 'Login successful', token });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

router.get('/profile', verifyToken, (req, res) => {
  const { id, username, role } = req.user;
  res.json({ id, username, role });
});

router.get('/admin', verifyToken, allowRole('admin'), (req, res) => {
  res.json({ message: 'Welcome Admin', user: req.user.username });
});

module.exports = router;
