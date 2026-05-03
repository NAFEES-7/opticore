require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const College = require('../models/College');
const Event = require('../models/Event');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/opticore';

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await College.deleteMany({});
    await Event.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin@123', 12);
    const admin = await User.create({
      name: 'Admin',
      email: process.env.ADMIN_EMAIL || 'admin@opticore.in',
      password: adminPassword,
      role: 'admin',
      isEmailVerified: true,
      isPhoneVerified: true,
    });
    console.log(`👤 Admin created: ${admin.email}`);

    // Create demo student
    const studentPassword = await bcrypt.hash('student123', 12);
    const student = await User.create({
      name: 'Arjun Kumar',
      email: 'arjun@student.com',
      password: studentPassword,
      phone: '9876543210',
      role: 'student',
      isEmailVerified: true,
    });
    console.log(`👤 Student created: ${student.email}`);

    // Create demo colleges
    const collegePassword = await bcrypt.hash('college123', 12);
    const iitm = await College.create({
      name: 'IIT Madras',
      email: 'events@iitm.ac.in',
      password: collegePassword,
      phone: '9000000001',
      city: 'Chennai',
      state: 'Tamil Nadu',
      isEmailVerified: true,
      isPhoneVerified: true,
      isApproved: true,
    });

    const nitt = await College.create({
      name: 'NIT Trichy',
      email: 'events@nitt.edu',
      password: collegePassword,
      phone: '9000000002',
      city: 'Trichy',
      state: 'Tamil Nadu',
      isEmailVerified: true,
      isPhoneVerified: true,
      isApproved: true,
    });

    const psg = await College.create({
      name: 'PSG Tech',
      email: 'events@psgtech.ac.in',
      password: collegePassword,
      phone: '9000000003',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      isEmailVerified: true,
      isPhoneVerified: true,
      isApproved: false, // Pending approval
    });

    console.log('🏫 Colleges created:', iitm.name, nitt.name, psg.name);

    // Create demo events
    const events = await Event.insertMany([
      {
        eventName: 'Shaastra Tech Summit',
        college: iitm._id,
        collegeName: 'IIT Madras',
        eventType: 'Technical',
        startDate: new Date('2025-03-15'),
        endDate: new Date('2025-03-17'),
        location: { city: 'Chennai', state: 'Tamil Nadu', venue: 'IIT Madras Campus' },
        organizer: 'Shaastra Team',
        category: 'Technology',
        description: 'Annual technical festival with hackathons, robotics, coding contests and workshops. One of India\'s premier college tech fests.',
        teamSize: { min: 1, max: 3 },
        entryFee: 500,
        totalRegistrations: 142,
        isFeatured: true,
        tags: ['hackathon', 'robotics', 'coding'],
      },
      {
        eventName: 'HackForge 2025',
        college: iitm._id,
        collegeName: 'IIT Madras',
        eventType: 'Hackathon',
        startDate: new Date('2025-04-01'),
        endDate: new Date('2025-04-02'),
        location: { city: 'Chennai', state: 'Tamil Nadu', venue: 'CS Department' },
        organizer: 'CS Dept',
        category: 'Coding',
        description: '36-hour hackathon focused on AI and ML solutions for real-world problems. Cash prizes worth ₹2 Lakhs.',
        teamSize: { min: 2, max: 4 },
        entryFee: 0,
        totalRegistrations: 87,
        tags: ['AI', 'ML', 'hackathon'],
      },
      {
        eventName: 'Pragyan 2025',
        college: nitt._id,
        collegeName: 'NIT Trichy',
        eventType: 'Cultural',
        startDate: new Date('2025-03-22'),
        endDate: new Date('2025-03-24'),
        location: { city: 'Trichy', state: 'Tamil Nadu', venue: 'NIT Trichy Campus' },
        organizer: 'Pragyan OC',
        category: 'Arts & Culture',
        description: 'The international techno-managerial fest of NIT Trichy featuring competitions, lectures, and performances.',
        teamSize: { min: 1, max: 2 },
        entryFee: 200,
        totalRegistrations: 310,
        isFeatured: true,
        tags: ['cultural', 'dance', 'music'],
      },
      {
        eventName: 'DataX Challenge',
        college: nitt._id,
        collegeName: 'NIT Trichy',
        eventType: 'Competition',
        startDate: new Date('2025-04-10'),
        endDate: new Date('2025-04-10'),
        location: { city: 'Trichy', state: 'Tamil Nadu', venue: 'ECE Block' },
        organizer: 'Data Science Club',
        category: 'Data Science',
        description: 'Annual data science competition open to all engineering students. Solve real industry datasets.',
        teamSize: { min: 1, max: 2 },
        entryFee: 150,
        totalRegistrations: 55,
        tags: ['data science', 'analytics', 'ML'],
      },
    ]);

    // Update college event counts
    await College.findByIdAndUpdate(iitm._id, { totalEvents: 2 });
    await College.findByIdAndUpdate(nitt._id, { totalEvents: 2 });

    console.log(`🎪 ${events.length} events created`);
    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('   Admin:   admin@opticore.in / admin@123');
    console.log('   Student: arjun@student.com / student123');
    console.log('   College: events@iitm.ac.in / college123');
    console.log('   College: events@nitt.edu   / college123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seed();
