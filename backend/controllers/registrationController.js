const Registration = require('../models/Registration');
const Event = require('../models/Event');
const College = require('../models/College');
const { sendRegistrationConfirmation } = require('../utils/email');

// @desc    Register for an event
// @route   POST /api/registrations
exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, teamName, teamMembers } = req.body;

    const event = await Event.findById(eventId);
    if (!event || !event.isActive) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Check if already registered
    const existingReg = await Registration.findOne({ event: eventId, student: req.user._id });
    if (existingReg) {
      return res.status(409).json({ success: false, message: 'You are already registered for this event' });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ success: false, message: 'Registration deadline has passed' });
    }

    // Check max registrations
    if (event.maxRegistrations && event.totalRegistrations >= event.maxRegistrations) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }

    // Validate team size
    const members = Array.isArray(teamMembers) ? teamMembers : JSON.parse(teamMembers || '[]');
    if (members.length < event.teamSize.min || members.length > event.teamSize.max) {
      return res.status(400).json({
        success: false,
        message: `Team size must be between ${event.teamSize.min} and ${event.teamSize.max}`,
      });
    }

    const paymentStatus = event.entryFee === 0 ? 'free' : 'pending';

    const registration = await Registration.create({
      event: eventId,
      student: req.user._id,
      teamName,
      teamMembers: members,
      paymentStatus,
    });

    // Increment event registration count
    await Event.findByIdAndUpdate(eventId, { $inc: { totalRegistrations: 1 } });
    await College.findByIdAndUpdate(event.college, { $inc: { totalRegistrations: 1 } });

    // Send confirmation email
    try {
      await sendRegistrationConfirmation(
        req.user.email,
        req.user.name,
        event,
        registration.registrationId
      );
    } catch (e) {
      console.warn('Confirmation email failed:', e.message);
    }

    await registration.populate('event', 'eventName collegeName startDate location entryFee');

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      data: registration,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Already registered for this event' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's registrations
// @route   GET /api/registrations/mine
exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user._id })
      .populate('event', 'eventName collegeName startDate endDate location entryFee posterUrl eventType category')
      .sort('-createdAt');

    res.json({ success: true, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get registrations for a college's events
// @route   GET /api/registrations/college
exports.getCollegeRegistrations = async (req, res) => {
  try {
    const { eventId } = req.query;

    let eventFilter = {};
    if (eventId) {
      // Verify event belongs to this college
      const event = await Event.findOne({ _id: eventId, college: req.college._id });
      if (!event) return res.status(403).json({ success: false, message: 'Not authorized' });
      eventFilter = { event: eventId };
    } else {
      const events = await Event.find({ college: req.college._id }).select('_id');
      const eventIds = events.map((e) => e._id);
      eventFilter = { event: { $in: eventIds } };
    }

    const registrations = await Registration.find(eventFilter)
      .populate('event', 'eventName startDate entryFee')
      .populate('student', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, data: registrations, total: registrations.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel registration
// @route   DELETE /api/registrations/:id
exports.cancelRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ success: false, message: 'Registration not found' });
    if (registration.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    registration.status = 'cancelled';
    await registration.save();
    await Event.findByIdAndUpdate(registration.event, { $inc: { totalRegistrations: -1 } });

    res.json({ success: true, message: 'Registration cancelled' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
