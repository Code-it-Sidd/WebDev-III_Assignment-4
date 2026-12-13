const router = require('express').Router();

const db = require('../db');
const appEvents = require('../events');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

/** Find a note by ID only if it belongs to the authenticated user. */
function findOwnedNote(data, noteId, userId) {
  return data.notes.find((n) => n._id === noteId && n.owner === userId);
}

router.get('/', (req, res) => {
  const notes = db.read().notes.filter((n) => n.owner === req.user.id);
  res.json(notes);
});

router.get('/:id', (req, res) => {
  const note = findOwnedNote(db.read(), req.params.id, req.user.id);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }
  res.json(note);
});

router.post('/', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const data = db.read();
  const now = new Date().toISOString();
  const note = {
    _id: db.newId(),
    title,
    content,
    owner: req.user.id,
    createdAt: now,
    updatedAt: now,
  };

  data.notes.push(note);
  db.save(data);

  appEvents.emit('noteCreated', note);
  res.status(201).json(note);
});

router.put('/:id', (req, res) => {
  const data = db.read();
  const note = findOwnedNote(data, req.params.id, req.user.id);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  const { title, content } = req.body;
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  note.updatedAt = new Date().toISOString();
  db.save(data);

  appEvents.emit('noteUpdated', note);
  res.json(note);
});

router.delete('/:id', (req, res) => {
  const data = db.read();
  const note = findOwnedNote(data, req.params.id, req.user.id);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  data.notes = data.notes.filter((n) => n._id !== note._id);
  db.save(data);

  appEvents.emit('noteDeleted', note);
  res.json({ message: 'Note deleted' });
});

module.exports = router;
