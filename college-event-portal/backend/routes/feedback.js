const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, async (req, res) => {
  try {
    const fb = await Feedback.create({ ...req.body, student: req.user._id });
    res.status(201).json(fb);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Feedback already submitted' });
    res.status(500).json({ message: err.message });
  }
});

router.get('/event/:eventId', async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ event: req.params.eventId })
      .populate('student', 'name').sort({ createdAt: -1 });
    const avg = feedbacks.length
      ? feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length
      : 0;
    res.json({ feedbacks, averageRating: avg.toFixed(1), total: feedbacks.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
