function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', msg: 'Please login to continue.' };
    return res.redirect('/auth/login');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return res.redirect('/auth/login');
  if (!req.session.user.is_admin) return res.redirect('/');
  next();
}

function redirectIfLoggedIn(req, res, next) {
  if (req.session.user) return res.redirect('/');
  next();
}

module.exports = { requireLogin, requireAdmin, redirectIfLoggedIn };
