/**
 * Middleware to restrict routes to the admin with max 3 active sessions
 */
const User = require('../models/User');
const ADMIN_MOBILE = '9579947846';

module.exports = async function adminAuth(req, res, next) {
  try {
    const token = req.headers['authorization'];
    if (!token) return res.status(401).json({ msg: 'No auth token provided' });

    const user = await User.findOne({ mobile: ADMIN_MOBILE });
    if (!user) return res.status(403).json({ msg: 'Admin not found' });

    const session = user.sessions.find(s => s.token === token);
    if (!session) return res.status(401).json({ msg: 'Invalid or expired session' });

    req.admin = user;
    next();
  } catch (err) {
    console.error('[adminAuth error]:', err);
    res.status(500).json({ msg: 'Auth middleware error' });
  }
};
