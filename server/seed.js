require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User'); // Adjust path as needed

async function createAdminUser() {
  await mongoose.connect(process.env.MONGO_URI);

  const adminMobile = '9579947846';  // Your admin mobile
  const adminPasscode = '123456';    // Your admin passcode

  let user = await User.findOne({ mobile: adminMobile });
  if (user) {
    console.log('Admin user already exists. Updating passcode...');
    user.passcodeHash = adminPasscode;
  } else {
    user = new User({
      mobile: adminMobile,
      role: 'admin',
      passcodeHash: adminPasscode,
      sessions: [],
    });
  }

  await user.save();
  console.log('Admin user created/updated successfully.');
  await mongoose.disconnect();
}

createAdminUser().catch(console.error);
