const router = require('express').Router();

const db = require('../db');
const appEvents = require('../events');
const { verifyToken, allowRole } = require('../middleware/auth');

const ALLOWED_ROLES = ['user', 'admin'];

router.use(verifyToken, allowRole('admin'));

router.get('/users', (req, res) => {
  const users = db.read().users.map(({ password, ...safeUser }) => safeUser);
  res.json(users);
});

router.patch('/users/:id/role', (req, res) => {
  const { role } = req.body;
  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Role must be user or admin' });
  }

  const data = db.read();
  const user = data.users.find((u) => u._id === req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.role = role;
  db.save(data);

  appEvents.emit('userRoleUpdated', {
    id: user._id,
    username: user.username,
    role: user.role,
    updatedBy: req.user.id,
  });

  const { password, ...safeUser } = user;
  res.json({ message: 'User role updated', user: safeUser });
});

router.get('/notes', (req, res) => {
  res.json(db.read().notes);
});

router.get('/events', (req, res) => {
  res.json(appEvents.getRecentEvents());
});

module.exports = router;
