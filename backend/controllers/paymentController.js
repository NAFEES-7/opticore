const crypto = require('crypto');
const Registration = require('../models/Registration');
const Event = require('../models/Event');

// Initialize Razorpay (lazy initialization to avoid crash if keys not set)
let razorpay = null;
const getRazorpay = () => {
  if (!razorpay && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
};

// @desc    Create Razorpay order
// @route   POST /api/payments/create-order
exports.createOrder = async (req, res) => {
  try {
    const { registrationId } = req.body;

    const registration = await Registration.findById(registrationId).populate('event');
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    if (registration.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (registration.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Already paid' });
    }

    const rp = getRazorpay();
    if (!rp) {
      return res.status(503).json({ success: false, message: 'Payment service not configured' });
    }

    const amount = registration.event.entryFee * 100; // Razorpay expects paise
    const order = await rp.orders.create({
      amount,
      currency: 'INR',
      receipt: registration.registrationId,
      notes: {
        registrationId: registration._id.toString(),
        eventName: registration.event.eventName,
        studentId: req.user._id.toString(),
      },
    });

    registration.paymentDetails = {
      razorpayOrderId: order.id,
      amount: registration.event.entryFee,
      currency: 'INR',
    };
    await registration.save();

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        registrationId: registration._id,
        eventName: registration.event.eventName,
        studentName: req.user.name,
        studentEmail: req.user.email,
        studentPhone: req.user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify payment signature
// @route   POST /api/payments/verify
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, registrationId } = req.body;

    // Verify signature
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    // Update registration
    const registration = await Registration.findByIdAndUpdate(
      registrationId,
      {
        paymentStatus: 'paid',
        'paymentDetails.razorpayPaymentId': razorpayPaymentId,
        'paymentDetails.razorpaySignature': razorpaySignature,
        'paymentDetails.paidAt': new Date(),
      },
      { new: true }
    );

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.json({ success: true, message: 'Payment verified successfully', data: registration });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment status
// @route   GET /api/payments/status/:registrationId
exports.getPaymentStatus = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.registrationId)
      .populate('event', 'eventName entryFee');
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.json({
      success: true,
      data: {
        paymentStatus: registration.paymentStatus,
        registrationId: registration.registrationId,
        amount: registration.paymentDetails?.amount,
        paidAt: registration.paymentDetails?.paidAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
