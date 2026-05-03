const Event = require('../models/Event');
const College = require('../models/College');
const upload = require('../middleware/upload');
const path = require('path');

// @desc    Get all events (with search, filter, pagination)
// @route   GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const {
      search, city, category, eventType, minFee, maxFee,
      startDate, endDate, page = 1, limit = 12, sort = '-createdAt',
    } = req.query;

    const query = { isActive: true };

    // Text search
    if (search) {
      query.$or = [
        { eventName: { $regex: search, $options: 'i' } },
        { collegeName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (category) query.category = category;
    if (eventType) query.eventType = eventType;
    if (minFee !== undefined || maxFee !== undefined) {
      query.entryFee = {};
      if (minFee !== undefined) query.entryFee.$gte = Number(minFee);
      if (maxFee !== undefined) query.entryFee.$lte = Number(maxFee);
    }
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (endDate) query.endDate = { $lte: new Date(endDate) };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .populate('college', 'name logo city');

    res.json({
      success: true,
      data: events,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('college', 'name logo email phone website city');
    if (!event || !event.isActive) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create event (college only)
// @route   POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const {
      eventName, eventType, startDate, endDate,
      city, state, venue, address, isOnline,
      organizer, category, description,
      teamSizeMin, teamSizeMax, entryFee,
      registrationDeadline, maxRegistrations,
      prizes, tags,
    } = req.body;

    const college = req.college;
    const posterUrl = req.file
      ? `/uploads/events/${req.file.filename}`
      : '';

    const event = await Event.create({
      eventName,
      college: college._id,
      collegeName: college.name,
      eventType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      location: { city, state, venue, address, isOnline: isOnline === 'true' },
      organizer,
      category,
      description,
      teamSize: { min: Number(teamSizeMin) || 1, max: Number(teamSizeMax) || 1 },
      entryFee: Number(entryFee) || 0,
      posterUrl,
      registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : undefined,
      maxRegistrations: maxRegistrations ? Number(maxRegistrations) : null,
      prizes: prizes ? JSON.parse(prizes) : [],
      tags: tags ? JSON.parse(tags) : [],
    });

    // Update college event count
    await College.findByIdAndUpdate(college._id, { $inc: { totalEvents: 1 } });

    res.status(201).json({ success: true, message: 'Event created successfully', data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.college.toString() !== req.college._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    const updateData = { ...req.body };
    if (req.file) updateData.posterUrl = `/uploads/events/${req.file.filename}`;
    if (updateData.startDate) updateData.startDate = new Date(updateData.startDate);
    if (updateData.endDate) updateData.endDate = new Date(updateData.endDate);
    if (updateData.teamSizeMin || updateData.teamSizeMax) {
      updateData.teamSize = {
        min: Number(updateData.teamSizeMin) || event.teamSize.min,
        max: Number(updateData.teamSizeMax) || event.teamSize.max,
      };
    }
    if (updateData.city || updateData.venue) {
      updateData.location = {
        ...event.location,
        city: updateData.city || event.location.city,
        venue: updateData.venue || event.location.venue,
        state: updateData.state || event.location.state,
      };
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    res.json({ success: true, message: 'Event updated', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.college.toString() !== req.college._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    event.isActive = false;
    await event.save();
    await College.findByIdAndUpdate(req.college._id, { $inc: { totalEvents: -1 } });

    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get events by college (for college dashboard)
// @route   GET /api/events/college/mine
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ college: req.college._id, isActive: true }).sort('-createdAt');
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured/upcoming events for landing page
// @route   GET /api/events/featured
exports.getFeaturedEvents = async (req, res) => {
  try {
    const events = await Event.find({
      isActive: true,
      startDate: { $gte: new Date() },
    })
      .sort({ isFeatured: -1, startDate: 1 })
      .limit(8)
      .populate('college', 'name logo');

    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
