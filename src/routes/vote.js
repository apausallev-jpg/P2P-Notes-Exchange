const express = require('express');
const router = express.Router();
const { query } = require('../lib/db');
const { requireLogin } = require('../middleware/auth');

router.get('/', requireLogin, async (req, res) => {
  const { note_id, dir, back } = req.query;
  const userId = req.session.user.id;
  const redirectTo = (back && back.startsWith('/')) ? back : '/';

  if (!['up','down'].includes(dir) || !note_id) return res.redirect(redirectTo);

  try {
    const existing = await query('SELECT * FROM votes WHERE user_id=$1 AND note_id=$2', [userId, note_id]);
    if (existing.rows.length > 0) {
      const prev = existing.rows[0];
      if (prev.vote_type === dir) {
        // Un-vote
        await query('DELETE FROM votes WHERE user_id=$1 AND note_id=$2', [userId, note_id]);
        const col = dir === 'up' ? 'upvotes' : 'downvotes';
        await query(`UPDATE notes SET ${col} = GREATEST(0, ${col} - 1) WHERE id=$1`, [note_id]);
      } else {
        // Switch vote
        await query('UPDATE votes SET vote_type=$1 WHERE user_id=$2 AND note_id=$3', [dir, userId, note_id]);
        const addCol = dir === 'up' ? 'upvotes' : 'downvotes';
        const subCol = dir === 'up' ? 'downvotes' : 'upvotes';
        await query(`UPDATE notes SET ${addCol} = ${addCol}+1, ${subCol} = GREATEST(0, ${subCol}-1) WHERE id=$1`, [note_id]);
      }
    } else {
      await query('INSERT INTO votes (user_id, note_id, vote_type) VALUES ($1,$2,$3)', [userId, note_id, dir]);
      const col = dir === 'up' ? 'upvotes' : 'downvotes';
      await query(`UPDATE notes SET ${col} = ${col}+1 WHERE id=$1`, [note_id]);
    }
  } catch (err) {
    console.error(err);
  }
  res.redirect(redirectTo);
});

module.exports = router;
