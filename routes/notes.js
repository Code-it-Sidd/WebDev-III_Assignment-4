const router = require('express').Router();

const db = require('../db');
const appEvents = require('../events');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);

/** Find a note by ID only if it belongs to the authenticated user (or user is admin). */
function findAccessibleNote(data, noteId, user) {
  return data.notes.find(
    (n) => n._id === noteId && (user.role === 'admin' || n.owner === user.id)
  );
}

router.get('/', (req, res) => {
  const notes = db.read().notes.filter((n) => n.owner === req.user.id);
  res.json(notes);
});

router.get('/:id', (req, res) => {
  const note = findAccessibleNote(db.read(), req.params.id, req.user);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }
  res.json(note);
});

router.post('/', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content || !String(title).trim() || !String(content).trim()) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const data = db.read();
  const now = new Date().toISOString();
  const note = {
    _id: db.newId(),
    title: String(title).trim(),
    content: String(content).trim(),
    owner: req.user.id,
    createdAt: now,
    updatedAt: now,
  };

  data.notes.push(note);
  db.save(data);

  appEvents.emit('noteCreated', note);
  res.status(201).json(note);
});

function updateNoteHandler(req, res) {
  const data = db.read();
  const note = findAccessibleNote(data, req.params.id, req.user);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  const { title, content } = req.body;
  const hasTitle = typeof title === 'string' && title.trim().length > 0;
  const hasContent = typeof content === 'string' && content.trim().length > 0;
  if (!hasTitle && !hasContent) {
    return res.status(400).json({ message: 'Provide a non-empty title or content to update' });
  }

  if (hasTitle) note.title = title.trim();
  if (hasContent) note.content = content.trim();
  note.updatedAt = new Date().toISOString();
  db.save(data);

  appEvents.emit('noteUpdated', note);
  res.json(note);
}

router.put('/:id', updateNoteHandler);
router.patch('/:id', updateNoteHandler);

router.delete('/:id', (req, res) => {
  const data = db.read();
  const note = findAccessibleNote(data, req.params.id, req.user);
  if (!note) {
    return res.status(404).json({ message: 'Note not found' });
  }

  data.notes = data.notes.filter((n) => n._id !== note._id);
  db.save(data);

  appEvents.emit('noteDeleted', note);
  res.json({ message: 'Note deleted', id: note._id });
});

module.exports = router;
