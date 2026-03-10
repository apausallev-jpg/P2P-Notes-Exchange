const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const cloudinary = require('cloudinary').v2;
const { query } = require('../lib/db');
const { requireLogin } = require('../middleware/auth');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET /settings
router.get('/', requireLogin, (req, res) => {
  res.render('pages/settings', { title: 'Settings', error: null, success: null });
});

// POST /settings/password
router.post('/password', requireLogin, async (req, res) => {
  const { current_password, new_password, confirm_password } = req.body;
  try {
    const result = await query('SELECT password_hash FROM users WHERE id=$1', [req.session.user.id]);
    const user = result.rows[0];
    const match = await bcrypt.compare(current_password, user.password_hash);
    if (!match) return res.render('pages/settings', { title: 'Settings', error: 'Current password is incorrect.', success: null });
    if (new_password !== confirm_password) return res.render('pages/settings', { title: 'Settings', error: 'New passwords do not match.', success: null });
    if (new_password.length < 6) return res.render('pages/settings', { title: 'Settings', error: 'Password must be at least 6 characters.', success: null });
    const hash = await bcrypt.hash(new_password, 10);
    await query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, req.session.user.id]);
    res.render('pages/settings', { title: 'Settings', error: null, success: 'Password updated successfully!' });
  } catch (err) {
    res.render('pages/settings', { title: 'Settings', error: 'Something went wrong.', success: null });
  }
});

// POST /settings/avatar-color
router.post('/avatar-color', requireLogin, async (req, res) => {
  const { avatar_color } = req.body;
  if (!/^#[0-9a-fA-F]{6}$/.test(avatar_color)) {
    return res.render('pages/settings', { title: 'Settings', error: 'Invalid color.', success: null });
  }
  await query('UPDATE users SET avatar_color=$1 WHERE id=$2', [avatar_color, req.session.user.id]);
  req.session.user.avatar_color = avatar_color;
  res.render('pages/settings', { title: 'Settings', error: null, success: 'Avatar color updated!' });
});

// POST /settings/avatar-upload
router.post('/avatar-upload', requireLogin, async (req, res) => {
  try {
    if (!req.files || !req.files.avatar) return res.render('pages/settings', { title: 'Settings', error: 'No file selected.', success: null });
    const file = req.files.avatar;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['jpg','jpeg','png','gif','webp'].includes(ext)) return res.render('pages/settings', { title: 'Settings', error: 'Invalid image type.', success: null });

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'p2p_avatars', width: 200, height: 200, crop: 'fill' },
        (error, result) => error ? reject(error) : resolve(result)
      ).end(file.data);
    });

    await query('UPDATE users SET avatar_pic=$1 WHERE id=$2', [result.secure_url, req.session.user.id]);
    req.session.user.avatar_pic = result.secure_url;
    res.render('pages/settings', { title: 'Settings', error: null, success: 'Profile picture updated!' });
  } catch (err) {
    res.render('pages/settings', { title: 'Settings', error: 'Upload failed.', success: null });
  }
});

module.exports = router;
