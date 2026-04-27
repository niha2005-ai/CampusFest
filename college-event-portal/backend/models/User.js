const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin', 'organizer'], default: 'student' },
  // Student fields
  rollNumber: { type: String },
  department: { type: String },
  year: { type: String, enum: ['1st', '2nd', '3rd', '4th', ''] },
  phone: { type: String },
  // Organizer fields
  organizationName: { type: String },   // Club / Dept name
  designation: { type: String },        // e.g. "Club Secretary"
  // Common
  avatar: { type: String, default: '' },
  registeredEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  certificates: [{ eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' }, issuedAt: Date }]
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
