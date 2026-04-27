const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  review: { type: String },
  suggestions: { type: String },
  wouldRecommend: { type: Boolean }
}, { timestamps: true });

feedbackSchema.index({ student: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
