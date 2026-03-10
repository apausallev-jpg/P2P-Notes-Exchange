const express = require('express');
const router = express.Router();
const { query } = require('../lib/db');
const { timeAgo, SUBJECTS, SEMESTERS, CATEGORIES, CATEGORY_COLORS, TYPE_ICONS } = require('../lib/helpers');

router.get('/', async (req, res) => {
  try {
    const { search = '', subject = '', professor = '', semester = '', category = '', sort = 'top' } = req.query;
    const validSorts = ['top', 'new', 'hot'];
    const sortBy = validSorts.includes(sort) ? sort : 'top';

    const conditions = ['1=1'];
    const params = [];
    let idx = 1;

    if (search) {
      conditions.push(`(n.title ILIKE $${idx} OR n.description ILIKE $${idx+1} OR n.tags ILIKE $${idx+2})`);
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      idx += 3;
    }
    if (subject)   { conditions.push(`n.subject_code = $${idx++}`); params.push(subject); }
    if (professor) { conditions.push(`n.professor = $${idx++}`); params.push(professor); }
    if (semester)  { conditions.push(`n.semester = $${idx++}`); params.push(semester); }
    if (category)  { conditions.push(`n.category = $${idx++}`); params.push(category); }

    const orderMap = { top: '(n.upvotes - n.downvotes) DESC', new: 'n.created_at DESC', hot: '(n.upvotes + n.downvotes) DESC' };
    const orderBy = orderMap[sortBy];

    const sql = `
      SELECT n.*, u.username, u.avatar_color, u.avatar_pic,
             (n.upvotes - n.downvotes) AS score
      FROM notes n
      JOIN users u ON u.id = n.user_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
    `;
    const notesResult = await query(sql, params);
    const notes = notesResult.rows;

    const statsResult = await query(`
      SELECT 
        COUNT(*) FILTER (WHERE file_type = 'pdf') AS pdfs,
        COUNT(*) FILTER (WHERE file_type IN ('jpg','jpeg','png')) AS images,
        COUNT(*) FILTER (WHERE file_type = 'link') AS links,
        MAX(upvotes - downvotes) AS best_score
      FROM notes
    `);
    const stats = statsResult.rows[0];

    // Get professors for filter
    const profsResult = await query('SELECT DISTINCT professor FROM notes ORDER BY professor ASC');
    const professors = profsResult.rows.map(r => r.professor);

    // Get user votes
    let userVotes = {};
    if (req.session.user) {
      const vResult = await query('SELECT note_id, vote_type FROM votes WHERE user_id = $1', [req.session.user.id]);
      vResult.rows.forEach(v => { userVotes[v.note_id] = v.vote_type; });
    }

    notes.forEach(n => {
      n.timeAgo = timeAgo(n.created_at);
      n.tags = (n.tags || '').split(',').map(t => t.trim()).filter(Boolean);
      n.userVote = userVotes[n.id] || null;
      n.categoryColor = CATEGORY_COLORS[n.category] || 'teal';
      n.typeIcon = TYPE_ICONS[n.file_type] || '📁';
      n.score = parseInt(n.score) || 0;
    });

    res.render('pages/home', {
      title: 'Home', notes, stats, professors, userVotes,
      filters: { search, subject, professor, semester, category, sort: sortBy },
      SUBJECTS, SEMESTERS, CATEGORIES
    });
  } catch (err) {
    console.error(err);
    res.render('pages/error', { title: 'Error', message: 'Could not load notes.' });
  }
});

module.exports = router;
