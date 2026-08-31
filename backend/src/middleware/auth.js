const { verifyToken, getTokenFromReq } = require('../utils');

function requireAuth(req, res, next) {
  const token = getTokenFromReq(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload) return res.status(401).json({ error: 'Not authenticated' });
  req.user = payload;
  next();
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    next();
  });
}

// Attaches req.user if a valid token is present, but doesn't block the request otherwise.
function attachUserIfPresent(req, _res, next) {
  const token = getTokenFromReq(req);
  const payload = token ? verifyToken(token) : null;
  if (payload) req.user = payload;
  next();
}

module.exports = { requireAuth, requireAdmin, attachUserIfPresent };
