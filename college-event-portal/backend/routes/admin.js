const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const Registration = require('../models/Registration');
const { protect, adminOnly } = require('../middleware/auth');

// @GET /api/admin/stats - Full dashboard statistics (admin only)
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalEvents, totalStudents, totalOrganizers, totalRegistrations, upcomingEvents] = await Promise.all([
      Event.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'organizer' }),
      Registration.countDocuments(),
      Event.countDocuments({ isActive: true, date: { $gte: new Date() } })
    ]);

    const recentRegistrations = await Registration.find()
      .populate('student', 'name email')
      .populate('event', 'title date')
      .sort({ createdAt: -1 })
      .limit(10);

    const categoryStats = await Event.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      totalEvents, totalStudents, totalOrganizers, totalRegistrations, upcomingEvents,
      recentRegistrations, categoryStats
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/admin/users - All students
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'student' })
      .select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/admin/organizers - All organizers
router.get('/organizers', protect, adminOnly, async (req, res) => {
  try {
    const organizers = await User.find({ role: 'organizer' })
      .select('-password').sort({ createdAt: -1 });
    res.json(organizers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

