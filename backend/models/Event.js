const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventName: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [3, 'Event name must be at least 3 characters'],
      maxlength: [200, 'Event name cannot exceed 200 characters'],
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: [true, 'College is required'],
    },
    collegeName: {
      type: String,
      required: true,
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      enum: ['Technical', 'Cultural', 'Sports', 'Hackathon', 'Competition', 'Workshop', 'Seminar', 'Other'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    location: {
      venue: String,
      city: { type: String, required: true },
      state: String,
      address: String,
      isOnline: { type: Boolean, default: false },
    },
    organizer: {
      type: String,
      required: [true, 'Organizer is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Technology', 'Coding', 'Data Science', 'Arts & Culture', 'Sports', 'Management', 'Design', 'Robotics', 'Finance', 'Other'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
    },
    teamSize: {
      min: { type: Number, default: 1 },
      max: { type: Number, default: 1 },
    },
    entryFee: {
      type: Number,
      default: 0,
      min: [0, 'Entry fee cannot be negative'],
    },
    posterUrl: {
      type: String,
      default: '',
    },
    prizes: [
      {
        position: String,
        amount: Number,
        description: String,
      },
    ],
    registrationDeadline: Date,
    maxRegistrations: {
      type: Number,
      default: null, // null = unlimited
    },
    totalRegistrations: {
      type: Number,
      default: 0,
    },
    tags: [String],
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  { timestamps: true }
);

// Indexes for search
eventSchema.index({ eventName: 'text', description: 'text', collegeName: 'text' });
eventSchema.index({ 'location.city': 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ startDate: 1 });
eventSchema.index({ college: 1 });
eventSchema.index({ entryFee: 1 });

module.exports = mongoose.model('Event', eventSchema);
