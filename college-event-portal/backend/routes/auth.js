const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '7d' });

// Validate RGUKT campus email domains
const isCampusEmail = (email) => {
  const allowed = ['@rguktrkv.ac.in', '@rgukt.ac.in', '@rgukt.in', '@student.rgukt.ac.in', '@college.edu'];
  return allowed.some(domain => email.toLowerCase().endsWith(domain));
};

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, rollNumber, department, year, phone, organizationName, designation } = req.body;

    if (!isCampusEmail(email)) {
      return res.status(400).json({ message: 'Only RGUKT campus email addresses are allowed (e.g. @rguktrkv.ac.in)' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    // Only allow student or organizer self-registration (admin created separately)
    const allowedRoles = ['student', 'organizer'];
    const userRole = allowedRoles.includes(role) ? role : 'student';

    const userData = { name, email, password, role: userRole, phone };
    if (userRole === 'student') {
      userData.rollNumber = rollNumber;
      userData.department = department;
      userData.year = year;
    } else if (userRole === 'organizer') {
      userData.organizationName = organizationName;
      userData.designation = designation;
      userData.department = department;
    }

    const user = await User.create(userData);
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, department: user.department,
      rollNumber: user.rollNumber, organizationName: user.organizationName,
      designation: user.designation, token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

// @PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.department = req.body.department || user.department;
    user.year = req.body.year || user.year;
    if (req.body.password) user.password = req.body.password;
    const updated = await user.save();
    res.json({ _id: updated._id, name: updated.name, email: updated.email, role: updated.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

