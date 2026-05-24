# 🎓 Student Management System

A full-stack web application to manage student records including registration, marks, and attendance.

---

## 📁 Project Structure

```
student-management-system/
├── backend/                    # Node.js + Express REST API
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT auth + role guard
│   ├── models/
│   │   ├── User.js            # User (admin/student)
│   │   └── Student.js         # Student profile + marks + attendance
│   ├── routes/
│   │   ├── auth.js            # /api/auth — login, register, me
│   │   └── students.js        # /api/students — full CRUD + marks + attendance
│   ├── server.js              # Entry point
│   ├── package.json
│   └── .env.example           # Copy to .env and fill in values
│
├── frontend/                  # Vanilla HTML/CSS/JS + Bootstrap-like custom CSS
│   ├── css/
│   │   └── style.css          # Complete design system
│   ├── js/
│   │   └── api.js             # API helpers, auth, toast notifications
│   └── pages/
│       ├── admin-dashboard.html    # Stats overview
│       ├── admin-students.html     # CRUD for students
│       ├── admin-marks.html        # Add/edit/delete marks
│       ├── admin-attendance.html   # Record/delete attendance
│       ├── student-dashboard.html  # Student home
│       ├── student-profile.html    # Read-only profile view
│       ├── student-marks.html      # View marks + chart
│       └── student-attendance.html # View attendance + summary
│
└── index.html                 # Login / Register page
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v16+ — https://nodejs.org
- **MongoDB** (local) — https://www.mongodb.com/try/download/community  
  OR use **MongoDB Atlas** (free cloud): https://www.mongodb.com/atlas

---

### 1. Set Up the Backend

```bash
cd backend
npm install
```

Copy the environment file and fill it in:

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/student_management
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
```

Start the server:

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

You should see:
```
✅ MongoDB Connected: localhost
🎓 Student Management Server running on http://localhost:5000
```

Test the API: http://localhost:5000/api/health

---

### 2. Set Up the Frontend

The frontend is pure HTML/CSS/JS — **no build step required**.

**Option A: Open directly in browser**
```
Open: student-management-system/index.html
```

**Option B: Serve with a local server** (recommended, avoids CORS issues)
```bash
# Using Python
python3 -m http.server 3000

# Using Node.js live-server
npx live-server --port=3000

# Then open: http://localhost:3000
```

---

### 3. Create Demo Accounts

Register via the UI or use the API directly:

**Admin account:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@school.edu","password":"admin123","role":"admin"}'
```

**Student account:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"student@school.edu","password":"student123","role":"student"}'
```

---

## 🔑 Features

### Admin
- ✅ Login / Register
- ✅ Dashboard with stats (total, active, inactive, by department, by year)
- ✅ Add, Edit, Delete students (CRUD)
- ✅ Search and filter students
- ✅ Add, Edit, Delete marks per student
- ✅ Record and delete attendance per student

### Student
- ✅ Login
- ✅ View own profile (read-only)
- ✅ View marks with grade breakdown and visual chart
- ✅ View attendance with summary and progress bar

---

## 🔌 REST API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (protected) |

### Students (Admin only unless noted)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students |
| GET | `/api/students/me` | Own profile (student) |
| GET | `/api/students/stats/overview` | Dashboard stats |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |
| POST | `/api/students/:id/marks` | Add mark |
| PUT | `/api/students/:id/marks/:markId` | Update mark |
| DELETE | `/api/students/:id/marks/:markId` | Delete mark |
| POST | `/api/students/:id/attendance` | Add attendance |
| DELETE | `/api/students/:id/attendance/:attId` | Delete attendance |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| API | REST with JSON |

---

## 📦 Dependencies

### Backend
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.3.1",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "cors": "^2.8.5",
  "dotenv": "^16.0.3"
}
```

---

## 🎓 Concepts Covered

- **CRUD Operations** — Create, Read, Update, Delete for students, marks, attendance
- **REST API Design** — Resource-based URLs, HTTP methods, status codes
- **JWT Authentication** — Stateless auth with role-based access control
- **Password Security** — bcrypt hashing with salt rounds
- **MongoDB / Mongoose** — Schema design, virtuals, pre-save hooks, subdocuments
- **Frontend–Backend Integration** — Fetch API, async/await, error handling
- **Role-based UI** — Admin vs Student views with separate dashboards
- **Form Validation** — Client-side and server-side validation
- **Responsive Design** — Mobile-friendly CSS with custom design system
