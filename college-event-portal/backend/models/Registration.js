const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'attended'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['not_required', 'pending', 'paid'],
    default: 'not_required'
  },
  registeredAt: { type: Date, default: Date.now },
  attendedAt: { type: Date },
  certificateIssued: { type: Boolean, default: false }
}, { timestamps: true });

// Prevent duplicate registrations
registrationSchema.index({ student: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
