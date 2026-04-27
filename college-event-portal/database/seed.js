/**
 * DATABASE SEED SCRIPT
 * Run: node database/seed.js
 * This creates sample admin, students, events, and announcements.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college_event_portal';

// ── Inline schemas (no model import needed) ──────────────────────────────────

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: { type: String, default: 'student' },
  rollNumber: String, department: String, year: String, phone: String,
  registeredEvents: [mongoose.Schema.Types.ObjectId],
  certificates: Array,
}, { timestamps: true });

const eventSchema = new mongoose.Schema({
  title: String, category: String, description: String,
  date: Date, time: String, venue: String, organizer: String,
  organizerContact: String, totalSeats: Number, registeredCount: { type: Number, default: 0 },
  eligibility: String, rules: [String],
  speakers: [{ name: String, designation: String, bio: String }],
  image: String, registrationDeadline: Date,
  isPaid: { type: Boolean, default: false }, fee: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdBy: mongoose.Schema.Types.ObjectId,
  tags: [String],
}, { timestamps: true });

const announcementSchema = new mongoose.Schema({
  title: String, content: String,
  type: { type: String, default: 'info' },
  isActive: { type: Boolean, default: true },
  createdBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Event = mongoose.model('Event', eventSchema);
const Announcement = mongoose.model('Announcement', announcementSchema);

// ── Seed data ────────────────────────────────────────────────────────────────

const USERS = [
  {
    name: 'Admin User',
    email: 'admin@rguktrkvl.ac.in',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
  },
  {
    name: 'Arjun Reddy',
    email: 'arjun@rguktrkvl.ac.in',
    password: 'student123',
    role: 'student',
    rollNumber: '21CS001',
    department: 'CSE',
    year: '3rd',
    phone: '9876543210',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@rguktrkvl.ac.in',
    password: 'student123',
    role: 'student',
    rollNumber: '21IT002',
    department: 'IT',
    year: '3rd',
    phone: '9876543211',
  },
  {
    name: 'Vikram Singh',
    email: 'vikram@rguktrkvl.ac.in',
    password: 'student123',
    role: 'student',
    rollNumber: '20CSE003',
    department: 'CSE',
    year: '4th',
    phone: '9876543212',
  },
  // Organizer accounts
  {
    name: 'Dr. Ramesh Kumar',
    email: 'ramesh@rguktrkvl.ac.in',
    password: 'organizer123',
    role: 'organizer',
    organizationName: 'CSE Department',
    designation: 'Faculty Coordinator',
    department: 'CSE',
    phone: '9876543220',
  },
  {
    name: 'Sneha Patel',
    email: 'sneha@rguktrkvl.ac.in',
    password: 'organizer123',
    role: 'organizer',
    organizationName: 'AI Research Club',
    designation: 'Club Secretary',
    department: 'IT',
    phone: '9876543221',
  },
];

const getEvents = (adminId) => [
  {
    title: 'National Level Hackathon 2025',
    category: 'Technical',
    description: 'A 24-hour coding marathon where teams of 2–4 build innovative solutions to real-world problems. Prizes worth ₹1,00,000 to be won! Open to all engineering students.\n\nTheme: AI for Social Good.',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    time: '9:00 AM',
    venue: 'Main Auditorium & Lab Block',
    organizer: 'CSE Department',
    organizerContact: 'techfest@college.edu | 9876543200',
    totalSeats: 200,
    registeredCount: 143,
    eligibility: 'All B.Tech / M.Tech students. Teams of 2–4.',
    rules: [
      'Teams must register before the deadline',
      'Code must be written during the event only',
      'Use of pre-built templates is not allowed',
      'Judging based on innovation, impact, and execution',
    ],
    speakers: [
      { name: 'Dr. Ramesh Kumar', designation: 'CTO, TechStartup India', bio: '20+ years in software engineering and AI.' },
      { name: 'Sneha Patel', designation: 'Senior Engineer, Google', bio: 'Open source contributor and hackathon veteran.' },
    ],
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=80',
    registrationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    isPaid: false,
    tags: ['hackathon', 'coding', 'AI', 'prize'],
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'AI & Machine Learning Workshop',
    category: 'Workshop',
    description: 'A hands-on 2-day workshop covering the fundamentals of AI and ML using Python, TensorFlow, and real datasets. Participants will build and deploy their first ML model by the end of the workshop.',
    date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    time: '10:00 AM',
    venue: 'Seminar Hall A, Block 3',
    organizer: 'AI Research Club',
    organizerContact: 'aiclub@college.edu',
    totalSeats: 60,
    registeredCount: 54,
    eligibility: 'Basic Python knowledge required. 2nd year and above.',
    rules: [
      'Bring your own laptop with Python 3.8+ installed',
      'Attendance both days is mandatory for certificate',
    ],
    speakers: [
      { name: 'Prof. Anita Verma', designation: 'Head of AI Dept', bio: 'PhD in Machine Learning from IIT Bombay.' },
    ],
    image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&q=80',
    registrationDeadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    isPaid: true,
    fee: 199,
    tags: ['AI', 'ML', 'Python', 'workshop'],
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Annual Cultural Night 2025',
    category: 'Cultural',
    description: 'The most awaited event of the year! Dance, music, drama, and fashion show performances by talented students. Special celebrity performance as the grand finale.',
    date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    time: '6:00 PM',
    venue: 'College Open Air Theatre',
    organizer: 'Cultural Committee',
    organizerContact: 'cultural@college.edu',
    totalSeats: 1000,
    registeredCount: 620,
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&q=80',
    isPaid: false,
    tags: ['dance', 'music', 'drama', 'fashion', 'entertainment'],
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Inter-College Cricket Tournament',
    category: 'Sports',
    description: 'A T20 cricket tournament featuring 16 college teams from across the state. Knockout format with the grand final on the last day.',
    date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    time: '8:00 AM',
    venue: 'College Cricket Ground',
    organizer: 'Sports Department',
    organizerContact: 'sports@college.edu | 9876543201',
    totalSeats: 120,
    registeredCount: 96,
    eligibility: 'Teams of 11 players + 4 substitutes. One team per college.',
    rules: [
      'BCCI standard T20 rules apply',
      'Players must carry valid college ID',
      'No outside professionals allowed',
    ],
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80',
    registrationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    isPaid: true,
    fee: 500,
    tags: ['cricket', 'sports', 'tournament', 'T20'],
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Entrepreneurship & Startup Summit',
    category: 'Seminar',
    description: 'Learn from successful entrepreneurs, VCs, and startup founders. Includes panel discussions, pitch sessions, and a startup expo. Best pitch wins seed funding of ₹50,000!',
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    time: '9:30 AM',
    venue: 'Convention Centre, Admin Block',
    organizer: 'E-Cell MVIT',
    organizerContact: 'ecell@college.edu',
    totalSeats: 300,
    registeredCount: 211,
    speakers: [
      { name: 'Ravi Teja', designation: 'Founder, EduTech Startup', bio: 'Forbes 30 Under 30 India 2023.' },
      { name: 'Meera Nair', designation: 'Partner, Sequoia Capital', bio: 'Leading early-stage investments in edtech and fintech.' },
    ],
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&q=80',
    registrationDeadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    isPaid: false,
    tags: ['startup', 'entrepreneurship', 'VC', 'pitch'],
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Web Development Bootcamp',
    category: 'Workshop',
    description: 'A 3-day intensive bootcamp covering HTML, CSS, JavaScript, React, and Node.js. Build a full-stack project by the end. Perfect for beginners and intermediate developers.',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    time: '9:00 AM',
    venue: 'Computer Lab 4, Block 2',
    organizer: 'Web Dev Club',
    organizerContact: 'webdev@college.edu',
    totalSeats: 40,
    registeredCount: 38,
    eligibility: 'Open to all years. No prior web dev experience needed.',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    registrationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    isPaid: true,
    fee: 299,
    tags: ['web', 'React', 'Node.js', 'fullstack'],
    isActive: true,
    createdBy: adminId,
  },
];

const getAnnouncements = (adminId) => [
  {
    title: 'Registration Open for Hackathon 2025',
    content: 'Registrations are now open for the National Level Hackathon. Slots are filling up fast! Register before April 20th to secure your spot.',
    type: 'success',
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'AI Workshop – Seats Almost Full',
    content: 'Only 6 seats remaining for the AI & ML Workshop. Register immediately to avoid missing out. Fee payment must be completed to confirm your seat.',
    type: 'urgent',
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Cultural Night Venue Update',
    content: 'The Annual Cultural Night will be held at the Open Air Theatre (changed from Main Auditorium due to higher registrations). Entry is free for all students.',
    type: 'warning',
    isActive: true,
    createdBy: adminId,
  },
  {
    title: 'Certificates from TechFest 2024 Ready',
    content: 'Participation certificates for all registered students of TechFest 2024 are now available for download from your dashboard.',
    type: 'info',
    isActive: true,
    createdBy: adminId,
  },
];

// ── Main seed function ────────────────────────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Announcement.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const u of USERS) {
      const hashed = await bcrypt.hash(u.password, 12);
      const user = await User.create({ ...u, password: hashed });
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.email} (${user.role})`);
    }

    const admin = createdUsers.find(u => u.role === 'admin');

    // Create events
    const eventData = getEvents(admin._id);
    for (const ev of eventData) {
      await Event.create(ev);
      console.log(`🎉 Created event: ${ev.title}`);
    }

    // Create announcements
    const annData = getAnnouncements(admin._id);
    for (const ann of annData) {
      await Announcement.create(ann);
      console.log(`📢 Created announcement: ${ann.title}`);
    }

    console.log('\n🌱 Database seeded successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('DEMO LOGIN CREDENTIALS:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Admin     → admin@rguktrkvl.ac.in     / admin123');
    console.log('  Organizer → ramesh@rguktrkvl.ac.in    / organizer123');
    console.log('  Organizer → sneha@rguktrkvl.ac.in     / organizer123');
    console.log('  Student   → arjun@rguktrkvl.ac.in     / student123');
    console.log('  Student   → priya@rguktrkvl.ac.in     / student123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
