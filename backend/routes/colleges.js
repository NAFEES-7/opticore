const express = require('express');
const router = express.Router();
const College = require('../models/College');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @desc  Get public college list
router.get('/', async (req, res) => {
  try {
    const colleges = await College.find({ isApproved: true, isActive: true })
      .select('name logo city website totalEvents totalRegistrations')
      .sort('name');
    res.json({ success: true, data: colleges });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// @desc  Get college profile (public)
router.get('/:id', async (req, res) => {
  try {
    const college = await College.findById(req.params.id)
      .select('-password -emailOTP -phoneOTP -passwordResetToken');
    if (!college || !college.isActive) {
      return res.status(404).json({ success: false, message: 'College not found' });
    }
    res.json({ success: true, data: college });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// @desc  Update college profile
router.put('/profile', protect, authorize('college'), upload.single('logo'), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.logo = `/uploads/logos/${req.file.filename}`;
    delete updates.password;
    delete updates.email;

    const college = await College.findByIdAndUpdate(req.college._id, updates, {
      new: true, runValidators: true,
    }).select('-password');

    res.json({ success: true, message: 'Profile updated', data: college });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
