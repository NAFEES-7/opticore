const User = require('../models/User');
const College = require('../models/College');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Get platform statistics
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalStudents, totalColleges, pendingColleges, totalEvents, totalRegistrations] =
      await Promise.all([
        User.countDocuments({ role: 'student', isActive: true }),
        College.countDocuments({ isActive: true }),
        College.countDocuments({ isApproved: false, isEmailVerified: true }),
        Event.countDocuments({ isActive: true }),
        Registration.countDocuments({ status: 'confirmed' }),
      ]);

    const upcomingEvents = await Event.countDocuments({
      isActive: true,
      startDate: { $gte: new Date() },
    });

    res.json({
      success: true,
      data: {
        totalStudents, totalColleges, pendingColleges,
        totalEvents, totalRegistrations, upcomingEvents,
        approvedColleges: totalColleges - pendingColleges,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all colleges
// @route   GET /api/admin/colleges
exports.getColleges = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status === 'pending') query.isApproved = false;
    if (status === 'approved') query.isApproved = true;

    const colleges = await College.find(query)
      .select('-password -emailOTP -phoneOTP')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await College.countDocuments(query);
    res.json({ success: true, data: colleges, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve college
// @route   PATCH /api/admin/colleges/:id/approve
exports.approveCollege = async (req, res) => {
  try {
    const college = await College.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, approvedAt: new Date(), approvedBy: req.user._id },
      { new: true }
    );
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });
    res.json({ success: true, message: `${college.name} approved successfully`, data: college });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove/deactivate college
// @route   PATCH /api/admin/colleges/:id/remove
exports.removeCollege = async (req, res) => {
  try {
    const college = await College.findByIdAndUpdate(req.params.id, { isActive: false, isApproved: false }, { new: true });
    if (!college) return res.status(404).json({ success: false, message: 'College not found' });
    // Deactivate all college events
    await Event.updateMany({ college: req.params.id }, { isActive: false });
    res.json({ success: true, message: `${college.name} removed` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all events
// @route   GET /api/admin/events
exports.getAllEvents = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const events = await Event.find()
      .populate('college', 'name')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Event.countDocuments();
    res.json({ success: true, data: events, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove event
// @route   DELETE /api/admin/events/:id
exports.removeEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
exports.getStudents = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const students = await User.find({ role: 'student' })
      .select('-password')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await User.countDocuments({ role: 'student' });
    res.json({ success: true, data: students, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all registrations
// @route   GET /api/admin/registrations
exports.getAllRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const registrations = await Registration.find()
      .populate('event', 'eventName collegeName startDate')
      .populate('student', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Registration.countDocuments();
    res.json({ success: true, data: registrations, total });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
