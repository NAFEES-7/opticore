const express = require('express');
const router = express.Router();
const {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
  getMyEvents, getFeaturedEvents,
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/featured', getFeaturedEvents);
router.get('/', getEvents);
router.get('/college/mine', protect, authorize('college'), getMyEvents);
router.get('/:id', getEvent);
router.post('/', protect, authorize('college'), upload.single('poster'), createEvent);
router.put('/:id', protect, authorize('college'), upload.single('poster'), updateEvent);
router.delete('/:id', protect, authorize('college'), deleteEvent);

module.exports = router;
