const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'],
    required: true
  },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  endDate: { type: Date },
  time: { type: String, required: true },
  venue: { type: String, required: true },
  organizer: { type: String, required: true },
  organizerContact: { type: String },
  totalSeats: { type: Number, required: true },
  registeredCount: { type: Number, default: 0 },
  eligibility: { type: String },
  rules: [{ type: String }],
  speakers: [{
    name: String,
    designation: String,
    bio: String
  }],
  image: { type: String, default: '' },
  registrationDeadline: { type: Date },
  isPaid: { type: Boolean, default: false },
  fee: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  tags: [String]
}, { timestamps: true });

eventSchema.virtual('seatsLeft').get(function () {
  return this.totalSeats - this.registeredCount;
});

eventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
