require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('✅ Connected to MongoDB');
  const col = mongoose.connection.collection('users');

  // Fix all users directly in DB collection (bypasses mongoose hooks)
  const users = [
    { email: 'demo@student.com',  password: 'demo123',    role: 'student' },
    { email: 'arjun@student.com', password: 'student123', role: 'student' },
    { email: 'admin@opticore.in', password: 'admin123',   role: 'admin'   },
  ];

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    await col.updateOne(
      { email: u.email },
      { $set: { password: hash, isActive: true, isEmailVerified: true } }
    );
    const saved = await col.findOne({ email: u.email });
    const valid = await bcrypt.compare(u.password, saved.password);
    console.log(`${valid ? '✅' : '❌'} ${u.email} / ${u.password} → ${valid ? 'WORKS' : 'FAILED'}`);
  }

  // Fix college passwords too
  const colCol = mongoose.connection.collection('colleges');
  const colleges = [
    { email: 'events@iitm.ac.in',    password: 'college123' },
    { email: 'events@nitt.edu',       password: 'college123' },
    { email: 'demo@college.com',      password: 'college123' },
  ];
  for (const c of colleges) {
    const hash = await bcrypt.hash(c.password, 12);
    const result = await colCol.updateOne(
      { email: c.email },
      { $set: { password: hash, isActive: true, isEmailVerified: true, isPhoneVerified: true, isApproved: true } }
    );
    if (result.matchedCount > 0) {
      console.log(`✅ College fixed: ${c.email} / ${c.password}`);
    }
  }

  console.log('\n🎉 All passwords fixed!');
  console.log('─────────────────────────────────');
  console.log('Student : demo@student.com   / demo123');
  console.log('Student : arjun@student.com  / student123');
  console.log('Admin   : admin@opticore.in  / admin123');
  console.log('College : events@iitm.ac.in  / college123');
  console.log('─────────────────────────────────');
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
