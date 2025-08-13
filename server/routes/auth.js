/**
 * Auth routes for admin-only login (OTP), session limit and logout
 */
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const crypto = require('crypto');

const ADMIN_MOBILE = '9579947846';
const MAX_SESSIONS = 3;

// Request OTP for admin login
router.post('/request-otp', async (req, res) => {
  try {
    const { mobile } = req.body;
    if (mobile !== ADMIN_MOBILE) {
      console.warn(`[AUTH] Login attempt with non-admin mobile: ${mobile}`);
      return res.status(403).json({ msg: 'Only admin allowed' });
    }

    let user = await User.findOne({ mobile });
    if (!user) user = await User.create({ mobile });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60000; // 5 minutes validity
    await user.save();

    console.log(`[AUTH] OTP for admin (${mobile}):`, otp);
    res.json({ msg: 'OTP sent' });
  } catch (err) {
    console.error('[AUTH][request-otp] Error:', err);
    res.status(500).json({ msg: 'Failed to send OTP' });
  }
});

// Verify OTP and manage sessions (max 3)
router.post('/verify-otp', async (req, res) => {
  try {
    const { mobile, otp, deviceInfo = '' } = req.body;
    if (mobile !== ADMIN_MOBILE) {
      console.warn(`[AUTH] Login attempt with non-admin mobile: ${mobile}`);
      return res.status(403).json({ msg: 'Only admin allowed' });
    }

    let user = await User.findOne({ mobile });
    if (!user || user.otp !== otp || Date.now() > user.otpExpires) {
      console.warn('[AUTH][verify-otp] Invalid/expired OTP');
      return res.status(400).json({ msg: 'Invalid or expired OTP' });
    }

    if (user.sessions.length >= MAX_SESSIONS) {
      console.warn(`[AUTH][verify-otp] Max session/device limit reached`);
      return res.status(403).json({ msg: 'Max devices reached (3). Logout on a device to continue.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.sessions.push({ token, deviceInfo });
    user.otp = null;
    await user.save();

    res.json({ sessionToken: token });
  } catch (err) {
    console.error('[AUTH][verify-otp] Error:', err);
    res.status(500).json({ msg: 'Failed to verify OTP' });
  }
});


// Admin passcode login route
// router.post('/login', async (req, res) => {
//   try {
//     const { mobile, passcode, deviceInfo = '' } = req.body;

//     // Only allow configured admin mobile for password login
//     if (mobile !== ADMIN_MOBILE) {
//       return res.status(403).json({ msg: 'Only admin is allowed to login with passcode' });
//     }

//     // Lookup admin user
//     const user = await User.findOne({ mobile });
//     if (!user) {
//       return res.status(401).json({ msg: 'Invalid credentials' });
//     }

//     // Validate passcode (you need to store hashed passcode in DB or plain text for testing)
//     // This example assumes plaintext passcode comparison, replace with hash check for production
//     if (user.passcode !== passcode) {
//       return res.status(401).json({ msg: 'Invalid credentials' });
//     }

//     // Check session limit
//     if (user.sessions.length >= MAX_SESSIONS) {
//       return res.status(403).json({ msg: `Maximum ${MAX_SESSIONS} active sessions reached. Logout from other devices.` });
//     }

//     // Generate session token
//     const token = crypto.randomBytes(32).toString('hex');

//     user.sessions.push({ token, deviceInfo, createdAt: new Date() });
//     await user.save();

//     res.json({ sessionToken: token, user: { mobile: user.mobile, role: 'admin' } });
//   } catch (error) {
//     console.error('[AUTH][login] error:', error);
//     res.status(500).json({ msg: 'Login failed' });
//   }
// });


// Admin login via passcode route
router.post('/login', async (req, res) => {
  try {
    const { mobile, passcode, deviceInfo = '' } = req.body;

    if (mobile !== ADMIN_MOBILE) {
      return res.status(403).json({ msg: 'Only admin is allowed to login with passcode' });
    }

    const user = await User.findOne({ mobile });
    if (!user) {
      return res.status(401).json({ msg: 'Invalid credentials' });
    }

    const valid = await user.verifyPasscode(passcode);
    if (!valid) {
      return res.status(401).json({ msg: 'Invalid credentials' });
    }

    if (user.sessions.length >= MAX_SESSIONS) {
      return res.status(403).json({
        msg: `Maximum ${MAX_SESSIONS} active sessions reached. Logout from other devices before continuing.`
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.sessions.push({ token, deviceInfo, createdAt: new Date() });
    await user.save();

    res.json({ sessionToken: token, user: { mobile: user.mobile, role: 'admin' } });
  } catch (error) {
    console.error('[AUTH][login] error:', error);
    res.status(500).json({ msg: 'Login failed' });
  }
});


// Logout endpoint (remove session)
router.post('/logout', async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ mobile: ADMIN_MOBILE });
    if (!user) return res.status(401).json({ msg: 'Not logged in' });

    user.sessions = user.sessions.filter(s => s.token !== token);
    await user.save();
    res.json({ msg: 'Logged out' });
  } catch (err) {
    console.error('[AUTH][logout] Error:', err);
    res.status(500).json({ msg: 'Logout failed' });
  }
});

module.exports = router;

// // Admin passcode login route
// router.post('/login', async (req, res) => {
//   try {
//     const { mobile, passcode, deviceInfo = '' } = req.body;

//     // Only allow configured admin mobile for password login
//     if (mobile !== ADMIN_MOBILE) {
//       return res.status(403).json({ msg: 'Only admin is allowed to login with passcode' });
//     }

//     // Lookup admin user
//     const user = await User.findOne({ mobile });
//     if (!user) {
//       return res.status(401).json({ msg: 'Invalid credentials' });
//     }

//     // Validate passcode (you need to store hashed passcode in DB or plain text for testing)
//     // This example assumes plaintext passcode comparison, replace with hash check for production
//     if (user.passcode !== passcode) {
//       return res.status(401).json({ msg: 'Invalid credentials' });
//     }

//     // Check session limit
//     if (user.sessions.length >= MAX_SESSIONS) {
//       return res.status(403).json({ msg: `Maximum ${MAX_SESSIONS} active sessions reached. Logout from other devices.` });
//     }

//     // Generate session token
//     const token = crypto.randomBytes(32).toString('hex');

//     user.sessions.push({ token, deviceInfo, createdAt: new Date() });
//     await user.save();

//     res.json({ sessionToken: token, user: { mobile: user.mobile, role: 'admin' } });
//   } catch (error) {
//     console.error('[AUTH][login] error:', error);
//     res.status(500).json({ msg: 'Login failed' });
//   }
// });
