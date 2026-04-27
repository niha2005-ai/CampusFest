# 🗄️ Database Schema Documentation
## College Event Management Portal — MongoDB

---

## Collections Overview

| Collection      | Purpose                          | Key Fields                           |
|-----------------|----------------------------------|--------------------------------------|
| users           | Students & Admins                | name, email, role, rollNumber        |
| events          | All campus events                | title, category, date, totalSeats    |
| registrations   | Event registrations              | student, event, status               |
| announcements   | Notices & updates                | title, content, type                 |
| feedbacks       | Post-event reviews               | student, event, rating               |

---

## Collection: `users`

```json
{
  "_id": "ObjectId",
  "name": "Arjun Reddy",
  "email": "arjun@student.edu",
  "password": "<bcrypt hash>",
  "role": "student",             // "student" | "admin"
  "rollNumber": "21CS001",
  "department": "CSE",
  "year": "3rd",                 // "1st" | "2nd" | "3rd" | "4th"
  "phone": "9876543210",
  "avatar": "",
  "registeredEvents": ["<EventId>", "..."],
  "certificates": [
    { "eventId": "<EventId>", "issuedAt": "ISODate" }
  ],
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

---

## Collection: `events`

```json
{
  "_id": "ObjectId",
  "title": "National Level Hackathon 2025",
  "category": "Technical",       // Technical | Cultural | Sports | Workshop | Seminar | Other
  "description": "...",
  "date": "ISODate",
  "endDate": "ISODate",          // optional
  "time": "9:00 AM",
  "venue": "Main Auditorium",
  "organizer": "CSE Department",
  "organizerContact": "email/phone",
  "totalSeats": 200,
  "registeredCount": 143,
  "eligibility": "All B.Tech students",
  "rules": ["Rule 1", "Rule 2"],
  "speakers": [
    { "name": "Dr. Kumar", "designation": "CTO", "bio": "..." }
  ],
  "image": "https://...",
  "registrationDeadline": "ISODate",
  "isPaid": false,
  "fee": 0,
  "isActive": true,
  "createdBy": "<UserId>",
  "participants": ["<UserId>", "..."],
  "tags": ["hackathon", "coding"],
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

---

## Collection: `registrations`

```json
{
  "_id": "ObjectId",
  "student": "<UserId>",
  "event": "<EventId>",
  "status": "pending",           // pending | approved | rejected | attended
  "paymentStatus": "not_required", // not_required | pending | paid
  "registeredAt": "ISODate",
  "attendedAt": "ISODate",       // set when status → attended
  "certificateIssued": false,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```
> **Unique index** on `{ student, event }` — prevents duplicate registrations.

---

## Collection: `announcements`

```json
{
  "_id": "ObjectId",
  "title": "Registration Open for Hackathon",
  "content": "Full announcement text...",
  "type": "success",             // info | warning | success | urgent
  "isActive": true,
  "createdBy": "<UserId>",
  "relatedEvent": "<EventId>",   // optional
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

---

## Collection: `feedbacks`

```json
{
  "_id": "ObjectId",
  "student": "<UserId>",
  "event": "<EventId>",
  "rating": 5,                   // 1–5
  "review": "Amazing event!",
  "suggestions": "More food stalls next time",
  "wouldRecommend": true,
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```
> **Unique index** on `{ student, event }` — one review per student per event.

---

## Relationships

```
User  ──< Registration >── Event
User  ──< Feedback >──── Event
Admin ──< Announcement
Admin ──< Event (createdBy)
```

---

## Indexes

| Collection    | Index                          | Type    | Purpose                    |
|---------------|--------------------------------|---------|----------------------------|
| users         | email                          | Unique  | Login lookup               |
| registrations | { student, event }             | Unique  | No duplicate registrations |
| feedbacks     | { student, event }             | Unique  | One feedback per event     |
| events        | date, isActive                 | Normal  | Upcoming events query      |

---

## Setup Instructions

### 1. Install MongoDB
- Download from https://www.mongodb.com/try/download/community
- Or use MongoDB Atlas (cloud): https://www.mongodb.com/atlas

### 2. Run the Seed Script
```bash
cd database
npm install
node seed.js
```

### 3. Demo Credentials (after seeding)
| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@college.edu      | admin123    |
| Student | arjun@student.edu      | student123  |
| Student | priya@student.edu      | student123  |
