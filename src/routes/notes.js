const express = require('express');
const router = express.Router();
const cloudinary = require('cloudinary').v2;
const { query } = require('../lib/db');
const { requireLogin } = require('../middleware/auth');
const { SUBJECTS, SEMESTERS, CATEGORIES } = require('../lib/helpers');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET /notes/upload
router.get('/upload', requireLogin, (req, res) => {
  res.render('pages/upload', { title: 'Share Notes', error: null, SUBJECTS, SEMESTERS, CATEGORIES });
});

// POST /notes/upload
router.post('/upload', requireLogin, async (req, res) => {
  const { title, description, subject, professor, semester, category, tags, upload_type, link_url } = req.body;

  if (!title || !subject || !professor || !semester || !category) {
    return res.render('pages/upload', { title: 'Share Notes', error: 'Please fill in all required fields.', SUBJECTS, SEMESTERS, CATEGORIES });
  }

  try {
    let filePath = null;
    let fileType = null;

    if (upload_type === 'link') {
      if (!link_url || !/^https?:\/\/.+/.test(link_url)) {
        return res.render('pages/upload', { title: 'Share Notes', error: 'Please enter a valid URL.', SUBJECTS, SEMESTERS, CATEGORIES });
      }
      fileType = 'link';
    } else {
      if (!req.files || !req.files.note_file) {
        return res.render('pages/upload', { title: 'Share Notes', error: 'Please select a file to upload.', SUBJECTS, SEMESTERS, CATEGORIES });
      }
      const file = req.files.note_file;
      const ext = file.name.split('.').pop().toLowerCase();
      const allowed = ['pdf', 'jpg', 'jpeg', 'png'];
      if (!allowed.includes(ext)) {
        return res.render('pages/upload', { title: 'Share Notes', error: 'Only PDF, JPG, and PNG files allowed.', SUBJECTS, SEMESTERS, CATEGORIES });
      }

      // Upload to Cloudinary
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'p2p_notes', resource_type: ext === 'pdf' ? 'raw' : 'image' },
          (error, result) => error ? reject(error) : resolve(result)
        ).end(file.data);
      });

      filePath = uploadResult.secure_url;
      fileType = ext;
    }

    await query(
      `INSERT INTO notes (user_id, title, description, subject_code, professor, semester, category, file_path, file_type, link_url, tags)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [req.session.user.id, title, description, subject, professor, semester, category, filePath, fileType, upload_type === 'link' ? link_url : null, tags]
    );

    req.session.flash = { type: 'success', msg: 'Note shared successfully!' };
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('pages/upload', { title: 'Share Notes', error: 'Upload failed. Please try again.', SUBJECTS, SEMESTERS, CATEGORIES });
  }
});

module.exports = router;
