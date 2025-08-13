// /**
//  * User model for admin authentication & session management
//  */
// const mongoose = require('mongoose');

// const sessionSchema = new mongoose.Schema({
//   token: String,
//   deviceInfo: String,
//   createdAt: { type: Date, default: Date.now }
// });

// const userSchema = new mongoose.Schema({
//   mobile: { type: String, unique: true, required: true },
//   role: { type: String, enum: ['admin'], default: 'admin' },
//   sessions: [sessionSchema],
//   otp: String,
//   otpExpires: Date,
// });

// module.exports = mongoose.model('User', userSchema);





const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const sessionSchema = new mongoose.Schema({
  token: String,
  deviceInfo: String,
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  mobile: { type: String, unique: true, required: true },
  role: { type: String, enum: ['admin'], default: 'admin' },
  sessions: [sessionSchema],
  otp: String,
  otpExpires: Date,
  passcodeHash: { type: String, required: false } // Hashed passcode for admin login
});

// Middleware to hash passcode before saving if it changed or on new user
userSchema.pre('save', async function(next) {
  if (!this.isModified('passcodeHash') && !this.isNew) return next();
  if (this.passcodeHash) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.passcodeHash = await bcrypt.hash(this.passcodeHash, salt);
      next();
    } catch (err) {
      next(err);
    }
  } else {
    next();
  }
});

// Method to verify passcode during login
userSchema.methods.verifyPasscode = function(passcode) {
  return bcrypt.compare(passcode, this.passcodeHash);
};

module.exports = mongoose.model('User', userSchema);
