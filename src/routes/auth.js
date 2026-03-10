const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query } = require('../lib/db');
const { redirectIfLoggedIn } = require('../middleware/auth');

// GET /auth/login
router.get('/login', redirectIfLoggedIn, (req, res) => {
  res.render('pages/login', { title: 'Login', error: null });
});

// POST /auth/login
router.post('/login', redirectIfLoggedIn, async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await query('SELECT * FROM users WHERE username = $1 OR email = $1', [username]);
    const user = result.rows[0];
    if (!user) return res.render('pages/login', { title: 'Login', error: 'Invalid username or password.' });
    if (user.is_banned) return res.render('pages/login', { title: 'Login', error: 'Your account has been banned.' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.render('pages/login', { title: 'Login', error: 'Invalid username or password.' });

    req.session.user = {
      id: user.id, username: user.username, email: user.email,
      avatar_color: user.avatar_color, avatar_pic: user.avatar_pic,
      is_admin: user.is_admin
    };
    req.session.flash = { type: 'success', msg: `Welcome back, ${user.username}!` };
    res.redirect(user.is_admin ? '/admin' : '/');
  } catch (err) {
    console.error(err);
    res.render('pages/login', { title: 'Login', error: 'Something went wrong. Try again.' });
  }
});

// GET /auth/register
router.get('/register', redirectIfLoggedIn, (req, res) => {
  res.render('pages/register', { title: 'Register', error: null });
});

// POST /auth/register
router.post('/register', redirectIfLoggedIn, async (req, res) => {
  const { username, email, password, confirm_password } = req.body;
  try {
    if (!username || !email || !password) return res.render('pages/register', { title: 'Register', error: 'All fields are required.' });
    if (password !== confirm_password) return res.render('pages/register', { title: 'Register', error: 'Passwords do not match.' });
    if (password.length < 6) return res.render('pages/register', { title: 'Register', error: 'Password must be at least 6 characters.' });
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) return res.render('pages/register', { title: 'Register', error: 'Username must be 3-30 chars, letters/numbers/underscore only.' });

    const existing = await query('SELECT id FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (existing.rows.length > 0) return res.render('pages/register', { title: 'Register', error: 'Username or email already taken.' });

    const hash = await bcrypt.hash(password, 10);
    const colors = ['#1e6fa5','#6fcf97','#f2994a','#9b59b6','#e74c3c','#1abc9c','#3498db'];
    const avatarColor = colors[Math.floor(Math.random() * colors.length)];

    const result = await query(
      'INSERT INTO users (username, email, password_hash, avatar_color) VALUES ($1, $2, $3, $4) RETURNING *',
      [username, email, hash, avatarColor]
    );
    const user = result.rows[0];
    req.session.user = {
      id: user.id, username: user.username, email: user.email,
      avatar_color: user.avatar_color, avatar_pic: null, is_admin: false
    };
    req.session.flash = { type: 'success', msg: `Welcome to P2P Notes, ${user.username}!` };
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('pages/register', { title: 'Register', error: 'Something went wrong. Try again.' });
  }
});

// GET /auth/logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;
