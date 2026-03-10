const express = require('express');
const router = express.Router();
const { query } = require('../lib/db');
const { requireAdmin } = require('../middleware/auth');
const { timeAgo } = require('../lib/helpers');

router.use(requireAdmin);

// Dashboard
router.get('/', async (req, res) => {
  const [users, notes, votes, featured, banned, feedback, recentNotes, recentUsers] = await Promise.all([
    query('SELECT COUNT(*) FROM users'),
    query('SELECT COUNT(*) FROM notes'),
    query('SELECT COUNT(*) FROM votes'),
    query('SELECT COUNT(*) FROM notes WHERE is_featured=TRUE'),
    query('SELECT COUNT(*) FROM users WHERE is_banned=TRUE'),
    query('SELECT COUNT(*) FROM feedback WHERE is_read=FALSE'),
    query('SELECT n.*, u.username FROM notes n JOIN users u ON u.id=n.user_id ORDER BY n.created_at DESC LIMIT 5'),
    query('SELECT * FROM users ORDER BY created_at DESC LIMIT 5'),
  ]);
  const subjectStats = await query('SELECT subject_code, COUNT(*) as count FROM notes GROUP BY subject_code ORDER BY count DESC LIMIT 8');

  recentNotes.rows.forEach(n => n.timeAgo = timeAgo(n.created_at));
  recentUsers.rows.forEach(u => u.timeAgo = timeAgo(u.created_at));

  res.render('admin/dashboard', {
    title: 'Admin Dashboard',
    stats: {
      users: users.rows[0].count, notes: notes.rows[0].count,
      votes: votes.rows[0].count, featured: featured.rows[0].count,
      banned: banned.rows[0].count, unreadFeedback: feedback.rows[0].count,
    },
    recentNotes: recentNotes.rows,
    recentUsers: recentUsers.rows,
    subjectStats: subjectStats.rows,
  });
});

// Users
router.get('/users', async (req, res) => {
  const { search = '', filter = 'all' } = req.query;
  let sql = 'SELECT * FROM users WHERE 1=1';
  const params = [];
  let idx = 1;
  if (search) { sql += ` AND (username ILIKE $${idx} OR email ILIKE $${idx+1})`; params.push(`%${search}%`, `%${search}%`); idx+=2; }
  if (filter === 'admin') { sql += ` AND is_admin=TRUE`; }
  else if (filter === 'banned') { sql += ` AND is_banned=TRUE`; }
  else if (filter === 'active') { sql += ` AND is_banned=FALSE`; }
  sql += ' ORDER BY created_at DESC';
  const result = await query(sql, params);
  result.rows.forEach(u => u.timeAgo = timeAgo(u.created_at));
  res.render('admin/users', { title: 'Manage Users', users: result.rows, search, filter });
});

// User actions
router.post('/users/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  if (parseInt(id) === req.session.user.id) return res.redirect('/admin/users');
  const actions = {
    ban: 'UPDATE users SET is_banned=TRUE WHERE id=$1',
    unban: 'UPDATE users SET is_banned=FALSE WHERE id=$1',
    make_admin: 'UPDATE users SET is_admin=TRUE WHERE id=$1',
    remove_admin: 'UPDATE users SET is_admin=FALSE WHERE id=$1',
    delete: 'DELETE FROM users WHERE id=$1',
  };
  if (actions[action]) await query(actions[action], [id]);
  res.redirect('/admin/users');
});

// Notes
router.get('/notes', async (req, res) => {
  const { subject = '', category = '', sort = 'new' } = req.query;
  let sql = 'SELECT n.*, u.username FROM notes n JOIN users u ON u.id=n.user_id WHERE 1=1';
  const params = [];
  let idx = 1;
  if (subject) { sql += ` AND n.subject_code=$${idx++}`; params.push(subject); }
  if (category) { sql += ` AND n.category=$${idx++}`; params.push(category); }
  const orderMap = { new: 'n.created_at DESC', top: '(n.upvotes-n.downvotes) DESC', featured: 'n.is_featured DESC, n.created_at DESC' };
  sql += ` ORDER BY ${orderMap[sort] || orderMap.new}`;
  const result = await query(sql, params);
  result.rows.forEach(n => n.timeAgo = timeAgo(n.created_at));
  const subjects = await query('SELECT DISTINCT subject_code FROM notes ORDER BY subject_code');
  const categories = await query('SELECT DISTINCT category FROM notes ORDER BY category');
  res.render('admin/notes', {
    title: 'Manage Notes', notes: result.rows,
    subjects: subjects.rows.map(r=>r.subject_code),
    categories: categories.rows.map(r=>r.category),
    filters: { subject, category, sort }
  });
});

// Note actions
router.post('/notes/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  const actions = {
    feature: 'UPDATE notes SET is_featured=TRUE WHERE id=$1',
    unfeature: 'UPDATE notes SET is_featured=FALSE WHERE id=$1',
    reset_votes: 'UPDATE notes SET upvotes=0, downvotes=0 WHERE id=$1',
    delete: 'DELETE FROM notes WHERE id=$1',
  };
  if (actions[action]) await query(actions[action], [id]);
  res.redirect('/admin/notes');
});

// Feedback
router.get('/feedback', async (req, res) => {
  const result = await query('SELECT * FROM feedback ORDER BY is_read ASC, created_at DESC');
  const unread = result.rows.filter(f => !f.is_read).length;
  result.rows.forEach(f => f.timeAgo = timeAgo(f.created_at));
  res.render('admin/feedback', { title: 'Feedback', feedbacks: result.rows, unread });
});

router.post('/feedback/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  if (action === 'read') await query('UPDATE feedback SET is_read=TRUE WHERE id=$1', [id]);
  else if (action === 'unread') await query('UPDATE feedback SET is_read=FALSE WHERE id=$1', [id]);
  else if (action === 'delete') await query('DELETE FROM feedback WHERE id=$1', [id]);
  else if (action === 'read_all') await query('UPDATE feedback SET is_read=TRUE');
  res.redirect('/admin/feedback');
});

module.exports = router;
