# 🎓 CampusFest — College Event Management Portal

A full-stack MERN application for managing college events, student registrations, attendance, and certificates.

---

## 📁 Project Structure

```
college-event-portal/
│
├── frontend/          ← React.js (UI)
│   ├── public/
│   └── src/
│       ├── components/   ← Navbar, Footer, EventCard
│       ├── context/      ← AuthContext (JWT auth state)
│       └── pages/        ← All page components
│
├── backend/           ← Node.js + Express (REST API)
│   ├── models/        ← Mongoose schemas
│   ├── routes/        ← API route handlers
│   └── middleware/    ← JWT auth middleware
│
└── database/          ← MongoDB setup
    ├── seed.js        ← Sample data seeder
    └── SCHEMA.md      ← Full schema documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v16+ (https://nodejs.org)
- MongoDB v6+ (local) OR MongoDB Atlas account
- npm or yarn

---

### Step 1 — Set up the Backend

```bash
cd backend
npm install
```

Create your `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/college_event_portal
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev       # development (with nodemon)
# or
npm start         # production
```

Backend runs at: **http://localhost:5000**

---

### Step 2 — Seed the Database

```bash
cd database
npm install
node seed.js
```

This creates:
- 1 Admin account
- 3 Student accounts
- 6 Sample events
- 4 Announcements

**Demo Login Credentials:**
| Role    | Email                | Password   |
|---------|----------------------|------------|
| Admin   | admin@college.edu    | admin123   |
| Student | arjun@student.edu    | student123 |

---

### Step 3 — Set up the Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🌐 Pages & Features

### Student Features
| Page             | Route             | Description                          |
|------------------|-------------------|--------------------------------------|
| Home             | /                 | Hero banner, upcoming events, stats  |
| Events           | /events           | Browse & search all events           |
| Event Detail     | /events/:id       | Full details, register button        |
| Dashboard        | /dashboard        | My registrations, certificates       |
| Calendar         | /calendar         | Monthly event calendar view          |
| Announcements    | /announcements    | College notices                      |
| Gallery          | /gallery          | Photo gallery from past events       |
| Feedback         | /feedback/:id     | Rate & review attended events        |
| About            | /about            | About the platform                   |
| Contact          | /contact          | Contact form                         |

### Admin Features
| Page               | Route                   | Description                        |
|--------------------|-------------------------|------------------------------------|
| Admin Dashboard    | /admin                  | Stats, recent activity             |
| Manage Events      | /admin/events           | Create, edit, delete events        |
| Registrations      | /admin/registrations    | Approve, mark attendance, issue certs |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint         | Description       |
|--------|------------------|-------------------|
| POST   | /api/auth/register | Register student |
| POST   | /api/auth/login  | Login             |
| GET    | /api/auth/me     | Get current user  |

### Events
| Method | Endpoint             | Auth     | Description          |
|--------|----------------------|----------|----------------------|
| GET    | /api/events          | Public   | List all events      |
| GET    | /api/events/upcoming | Public   | Next 30-day events   |
| GET    | /api/events/:id      | Public   | Event details        |
| POST   | /api/events          | Admin    | Create event         |
| PUT    | /api/events/:id      | Admin    | Update event         |
| DELETE | /api/events/:id      | Admin    | Delete event         |

### Registrations
| Method | Endpoint                      | Auth    | Description           |
|--------|-------------------------------|---------|-----------------------|
| POST   | /api/registrations            | Student | Register for event    |
| GET    | /api/registrations/my         | Student | My registrations      |
| GET    | /api/registrations/event/:id  | Admin   | Event participants    |
| PUT    | /api/registrations/:id/status | Admin   | Approve/reject/attend |
| PUT    | /api/registrations/:id/certificate | Admin | Issue certificate |

### Announcements
| Method | Endpoint              | Auth   | Description         |
|--------|-----------------------|--------|---------------------|
| GET    | /api/announcements    | Public | List announcements  |
| POST   | /api/announcements    | Admin  | Create announcement |
| DELETE | /api/announcements/:id | Admin | Delete announcement |

### Admin
| Method | Endpoint         | Auth  | Description            |
|--------|------------------|-------|------------------------|
| GET    | /api/admin/stats | Admin | Dashboard statistics   |
| GET    | /api/admin/users | Admin | All student accounts   |

---

## 🛠️ Technology Stack

| Layer      | Technology               |
|------------|--------------------------|
| Frontend   | React 18, React Router 6 |
| Styling    | Pure CSS (custom design system) |
| HTTP Client | Axios                   |
| Backend    | Node.js, Express 4       |
| Database   | MongoDB with Mongoose    |
| Auth       | JWT (jsonwebtoken)       |
| Passwords  | bcryptjs (12 rounds)     |
| CORS       | cors middleware          |

---

## 🎨 Design System

- **Primary Font:** Playfair Display (headings)
- **Body Font:** DM Sans
- **Primary Color:** Navy Blue `#0a0f2e`
- **Accent Color:** Gold `#f0b429`
- **Theme:** Professional dark navy + gold

---

## 📦 Build for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve the /build folder with a static server or nginx
```

---

## 🔐 Security Notes

- Change `JWT_SECRET` in `.env` before deploying
- Use MongoDB Atlas with authentication in production
- Enable HTTPS in production
- Set `CLIENT_URL` to your actual frontend domain

---

## 📄 License

MIT License — Free to use for educational projects.
