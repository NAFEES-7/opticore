const express = require('express');
const router = express.Router();
const {
  registerStudent, verifyStudentOTP, resendStudentOTP, loginStudent,
  registerCollege, verifyCollegeOTP, loginCollege, loginAdmin, getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Student
router.post('/student/register', registerStudent);
router.post('/student/verify-otp', verifyStudentOTP);
router.post('/student/resend-otp', resendStudentOTP);
router.post('/student/login', loginStudent);

// College
router.post('/college/register', registerCollege);
router.post('/college/verify-otp', verifyCollegeOTP);
router.post('/college/login', loginCollege);

// Admin
router.post('/admin/login', loginAdmin);

// Profile
router.get('/me', protect, getMe);

module.exports = router;
