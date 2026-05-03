const express = require('express');
const router = express.Router();
const {
  getStats, getColleges, approveCollege, removeCollege,
  getAllEvents, removeEvent, getStudents, getAllRegistrations,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/colleges', getColleges);
router.patch('/colleges/:id/approve', approveCollege);
router.patch('/colleges/:id/remove', removeCollege);
router.get('/events', getAllEvents);
router.delete('/events/:id', removeEvent);
router.get('/students', getStudents);
router.get('/registrations', getAllRegistrations);

module.exports = router;
