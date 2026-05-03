const User = require('../models/User');
const College = require('../models/College');
const { generateToken } = require('../middleware/auth');
const { sendOTPEmail } = require('../utils/email');

// ─── STUDENT AUTH ──────────────────────────────────────────────────────────────

// @desc    Register student
// @route   POST /api/auth/student/register
exports.registerStudent = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ name, email, phone, password, role: 'student' });

    // Generate & send OTP
    const otp = user.generateOTP();
    user.emailOTP = otp;
    user.emailOTPExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    // Send OTP email (non-blocking in dev)
    try {
      await sendOTPEmail(email, otp, 'verification');
    } catch (emailErr) {
      console.warn('Email send failed (non-fatal):', emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Registration initiated. OTP sent to your email.',
      userId: user._id,
      // In dev mode, return OTP for testing
      ...(process.env.NODE_ENV === 'development' && { devOTP: otp }),
    });
  } catch (error) {
    console.error('registerStudent error:', error);
    res.status(500).json({ success: false, message: error.message || 'Registration failed' });
  }
};

// @desc    Verify student email OTP
// @route   POST /api/auth/student/verify-otp
exports.verifyStudentOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.emailOTP || user.emailOTP !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
    if (new Date() > user.emailOTPExpiry) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please resend.' });
    }

    user.isEmailVerified = true;
    user.emailOTP = undefined;
    user.emailOTPExpiry = undefined;
    await user.save();

    const token = generateToken(user._id, user.role);
    res.json({
      success: true,
      message: 'Email verified successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Resend OTP
// @route   POST /api/auth/student/resend-otp
exports.resendStudentOTP = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = user.generateOTP();
    user.emailOTP = otp;
    user.emailOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try { await sendOTPEmail(user.email, otp); } catch (e) { console.warn(e.message); }

    res.json({
      success: true,
      message: 'OTP resent',
      ...(process.env.NODE_ENV === 'development' && { devOTP: otp }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login student
// @route   POST /api/auth/student/login
exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isEmailVerified: user.isEmailVerified },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── COLLEGE AUTH ─────────────────────────────────────────────────────────────

// @desc    Register college
// @route   POST /api/auth/college/register
exports.registerCollege = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = await College.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const college = await College.create({ name, email, phone, password });

    // Generate OTPs
    const emailOTP = college.generateOTP();
    const phoneOTP = college.generateOTP();
    college.emailOTP = emailOTP;
    college.emailOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    college.phoneOTP = phoneOTP;
    college.phoneOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await college.save();

    try { await sendOTPEmail(email, emailOTP, 'college-verification'); } catch (e) { console.warn(e.message); }

    res.status(201).json({
      success: true,
      message: 'Registration initiated. OTPs sent for verification.',
      collegeId: college._id,
      ...(process.env.NODE_ENV === 'development' && { devEmailOTP: emailOTP, devPhoneOTP: phoneOTP }),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify college OTPs
// @route   POST /api/auth/college/verify-otp
exports.verifyCollegeOTP = async (req, res) => {
  try {
    const { collegeId, emailOTP, phoneOTP } = req.body;
    const college = await College.findById(collegeId);
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });

    if (college.emailOTP !== emailOTP) {
      return res.status(400).json({ success: false, message: 'Invalid email OTP' });
    }
    if (new Date() > college.emailOTPExpiry) {
      return res.status(400).json({ success: false, message: 'Email OTP expired' });
    }
    if (college.phoneOTP !== phoneOTP) {
      return res.status(400).json({ success: false, message: 'Invalid phone OTP' });
    }
    if (new Date() > college.phoneOTPExpiry) {
      return res.status(400).json({ success: false, message: 'Phone OTP expired' });
    }

    college.isEmailVerified = true;
    college.isPhoneVerified = true;
    college.emailOTP = undefined;
    college.emailOTPExpiry = undefined;
    college.phoneOTP = undefined;
    college.phoneOTPExpiry = undefined;
    await college.save();

    res.json({
      success: true,
      message: 'Verification complete. Awaiting admin approval before you can log in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login college
// @route   POST /api/auth/college/login
exports.loginCollege = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const college = await College.findOne({ email: email.toLowerCase() }).select('+password');
    if (!college) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (!college.isEmailVerified) {
      return res.status(403).json({ success: false, message: 'Please verify your email first' });
    }
    if (!college.isApproved) {
      return res.status(403).json({ success: false, message: 'Your college is pending admin approval' });
    }
    if (!college.isActive) {
      return res.status(403).json({ success: false, message: 'College account is deactivated' });
    }

    const isMatch = await college.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    college.lastLogin = new Date();
    await college.save();

    const token = generateToken(college._id, 'college');
    res.json({
      success: true,
      token,
      college: {
        id: college._id,
        name: college.name,
        email: college.email,
        phone: college.phone,
        logo: college.logo,
        role: 'college',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin login
// @route   POST /api/auth/admin/login
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), role: 'admin' }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id, 'admin');
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: 'admin' },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user/college profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    if (req.userRole === 'college') {
      return res.json({ success: true, data: { ...req.college.toObject(), role: 'college' } });
    }
    res.json({ success: true, data: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
