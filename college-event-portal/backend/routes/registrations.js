const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// @POST /api/registrations - Register for event
router.post('/', protect, async (req, res) => {
  try {
    const { eventId } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.seatsLeft <= 0) return res.status(400).json({ message: 'No seats available' });

    const existing = await Registration.findOne({ student: req.user._id, event: eventId });
    if (existing) return res.status(400).json({ message: 'Already registered for this event' });

    const registration = await Registration.create({
      student: req.user._id,
      event: eventId,
      paymentStatus: event.isPaid ? 'pending' : 'not_required'
    });

    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: 1 } });
    await User.findByIdAndUpdate(req.user._id, { $push: { registeredEvents: eventId } });

    res.status(201).json(registration);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already registered' });
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/registrations/my - Student's registrations
router.get('/my', protect, async (req, res) => {
  try {
    const regs = await Registration.find({ student: req.user._id })
      .populate('event', 'title date venue category image organizer')
      .sort({ createdAt: -1 });
    res.json(regs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/registrations/event/:eventId - Admin: all registrations for event
router.get('/event/:eventId', protect, adminOnly, async (req, res) => {
  try {
    const regs = await Registration.find({ event: req.params.eventId })
      .populate('student', 'name email rollNumber department year phone');
    res.json(regs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/registrations/:id/status - Admin update status
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const reg = await Registration.findByIdAndUpdate(
      req.params.id,
      { status, ...(status === 'attended' ? { attendedAt: new Date() } : {}) },
      { new: true }
    ).populate('student', 'name email').populate('event', 'title');
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/registrations/:id/certificate - Issue certificate
router.put('/:id/certificate', protect, adminOnly, async (req, res) => {
  try {
    const reg = await Registration.findByIdAndUpdate(
      req.params.id, { certificateIssued: true }, { new: true }
    );
    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
