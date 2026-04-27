const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const { protect, organizerOrAdmin } = require('../middleware/auth');

// @GET /api/organizer/stats - Organizer dashboard stats
router.get('/stats', protect, organizerOrAdmin, async (req, res) => {
  try {
    const eventQuery = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    const myEvents = await Event.find(eventQuery);
    const myEventIds = myEvents.map(e => e._id);

    const [totalRegistrations, pendingApprovals] = await Promise.all([
      Registration.countDocuments({ event: { $in: myEventIds } }),
      Registration.countDocuments({ event: { $in: myEventIds }, status: 'pending' }),
    ]);

    const recentRegistrations = await Registration.find({ event: { $in: myEventIds } })
      .populate('student', 'name email rollNumber department year phone')
      .populate('event', 'title date venue')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalEvents: myEvents.length,
      totalRegistrations,
      pendingApprovals,
      upcomingEvents: myEvents.filter(e => new Date(e.date) >= new Date()).length,
      recentRegistrations,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/organizer/events - Organizer create event alias
router.post('/events', protect, organizerOrAdmin, async (req, res) => {
  try {
    const event = await Event.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/organizer/events/:eventId/registrations  - Full student list for an event
router.get('/events/:eventId/registrations', protect, organizerOrAdmin, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    // Organizer can only see their own event registrations
    if (req.user.role === 'organizer' && event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('student', 'name email rollNumber department year phone')
      .sort({ createdAt: -1 });

    res.json({ event, registrations, count: registrations.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/organizer/registrations/:id/status  - Approve / reject / mark attended
router.put('/registrations/:id/status', protect, organizerOrAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const reg = await Registration.findById(req.params.id).populate('event');
    if (!reg) return res.status(404).json({ message: 'Registration not found' });

    // Organizer can only manage their own events
    if (req.user.role === 'organizer' &&
      reg.event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    reg.status = status;
    if (status === 'attended') reg.attendedAt = new Date();
    await reg.save();

    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/organizer/registrations/:id/certificate - Issue certificate
router.put('/registrations/:id/certificate', protect, organizerOrAdmin, async (req, res) => {
  try {
    const reg = await Registration.findByIdAndUpdate(
      req.params.id, { certificateIssued: true }, { new: true }
    );
    if (!reg) return res.status(404).json({ message: 'Not found' });
    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/organizer/notify - Send notification to registered students (stub)
router.post('/notify', protect, organizerOrAdmin, async (req, res) => {
  try {
    const { eventId, message } = req.body;
    // In production: integrate nodemailer here to email all registered students
    const registrations = await Registration.find({ event: eventId })
      .populate('student', 'email name');
    const recipients = registrations.map(r => r.student?.email).filter(Boolean);
    // Simulated response (wire up nodemailer for real emails)
    res.json({ message: `Notification queued for ${recipients.length} students`, recipients });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
