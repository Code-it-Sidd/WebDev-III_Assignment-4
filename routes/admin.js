const router = require('express').Router();

const db = require('../db');
const { verifyToken, allowRole } = require('../middleware/auth');

router.get('/users', verifyToken, allowRole('admin'), (req, res) => {
  const users = db.read().users.map(({ password, ...safeUser }) => safeUser);
  res.json(users);
});

module.exports = router;
