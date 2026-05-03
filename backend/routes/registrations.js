const express = require('express');
const router = express.Router();
const {
  registerForEvent, getMyRegistrations, getCollegeRegistrations, cancelRegistration,
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('student'), registerForEvent);
router.get('/mine', protect, authorize('student'), getMyRegistrations);
router.get('/college', protect, authorize('college'), getCollegeRegistrations);
router.delete('/:id', protect, authorize('student'), cancelRegistration);

module.exports = router;
