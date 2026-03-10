const express = require('express');
const router = express.Router();
const { query } = require('../lib/db');
const { requireLogin } = require('../middleware/auth');

router.get('/', requireLogin, (req, res) => {
  res.render('pages/feedback', { title: 'Feedback', error: null, success: null });
});

router.post('/', requireLogin, async (req, res) => {
  const { feedback, rating } = req.body;
  const user = req.session.user;
  if (!feedback || feedback.trim().length < 10) {
    return res.render('pages/feedback', { title: 'Feedback', error: 'Please write at least 10 characters.', success: null });
  }
  const r = Math.min(5, Math.max(1, parseInt(rating) || 5));
  await query(
    'INSERT INTO feedback (user_id, username, email, feedback, rating) VALUES ($1,$2,$3,$4,$5)',
    [user.id, user.username, user.email, feedback.trim(), r]
  );
  res.render('pages/feedback', { title: 'Feedback', error: null, success: 'Thank you for your feedback!' });
});

module.exports = router;
