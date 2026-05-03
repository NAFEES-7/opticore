# 🎓 OptiCore — College Events Platform

A full-stack platform bridging colleges and students for discovering and participating in college events.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, React Hot Toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| File Upload | Multer |
| Email | Nodemailer (SMTP) |
| Payment | Razorpay (ready to plug in) |
| Security | Helmet, CORS, Rate Limiting, bcryptjs |

---

## 📁 Project Structure

```
opticore/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Student/College/Admin auth
│   │   ├── eventController.js   # Event CRUD
│   │   ├── registrationController.js
│   │   ├── adminController.js   # Admin operations
│   │   └── paymentController.js # Razorpay integration
│   ├── middleware/
│   │   ├── auth.js              # JWT protect/authorize
│   │   └── upload.js            # Multer file upload
│   ├── models/
│   │   ├── User.js              # Student/Admin model
│   │   ├── College.js           # College model
│   │   ├── Event.js             # Event model
│   │   └── Registration.js      # Registration model
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── registrations.js
│   │   ├── colleges.js
│   │   ├── admin.js
│   │   └── payments.js
│   ├── utils/
│   │   ├── email.js             # Email templates + Nodemailer
│   │   └── seeder.js            # Database seeder
│   ├── .env.example
│   ├── package.json
│   └── server.js                # Entry point
│
└── frontend/
    ├── public/
    └── src/
        ├── components/
        │   ├── common/
        │   │   ├── EventCard.js  # Reusable event card
        │   │   └── UI.js         # Button, Input, Modal, Badge, etc.
        │   └── layout/
        │       └── Navbar.js     # Navigation bar
        ├── context/
        │   └── AuthContext.js    # Global auth state
        ├── pages/
        │   ├── LandingPage.js    # Home page
        │   ├── EventsPage.js     # Browse events
        │   ├── EventDetailPage.js # Event + registration
        │   ├── student/
        │   │   ├── StudentLogin.js
        │   │   └── StudentDashboard.js
        │   ├── college/
        │   │   ├── CollegeLogin.js
        │   │   ├── CollegeRegister.js
        │   │   └── CollegeDashboard.js
        │   └── admin/
        │       ├── AdminLogin.js
        │       └── AdminDashboard.js
        ├── utils/
        │   ├── api.js            # Axios instance
        │   └── helpers.js        # Formatting utilities
        ├── App.js                # Routes
        └── index.js
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd opticore

# Install all dependencies at once
npm run install:all
```

### 2. Configure backend environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your values:

```env
MONGO_URI=mongodb://localhost:27017/opticore
JWT_SECRET=your_super_secret_key_here
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### 3. Seed the database

```bash
cd backend
npm run seed
```

This creates:
- Admin: `admin@opticore.in` / `admin@123`
- Student: `arjun@student.com` / `student123`
- College (IIT Madras): `events@iitm.ac.in` / `college123`
- College (NIT Trichy): `events@nitt.edu` / `college123`
- College (PSG Tech — pending approval): `events@psgtech.ac.in` / `college123`
- 4 sample events

### 4. Start development servers

```bash
# From root — starts both frontend and backend
npm run dev

# Or separately:
cd backend && npm run dev     # http://localhost:5000
cd frontend && npm run dev    # http://localhost:3000
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@opticore.in | admin@123 |
| Student | arjun@student.com | student123 |
| College (IIT Madras) | events@iitm.ac.in | college123 |
| College (NIT Trichy) | events@nitt.edu | college123 |
| College (PSG - Pending) | events@psgtech.ac.in | college123 |

---

## 🌐 API Endpoints

### Auth
```
POST /api/auth/student/register    Register student
POST /api/auth/student/verify-otp  Verify email OTP
POST /api/auth/student/login       Student login
POST /api/auth/college/register    Register college
POST /api/auth/college/verify-otp  Verify email+phone OTPs
POST /api/auth/college/login       College login
POST /api/auth/admin/login         Admin login
GET  /api/auth/me                  Get profile (protected)
```

### Events
```
GET    /api/events                 List events (search/filter/paginate)
GET    /api/events/featured        Featured upcoming events
GET    /api/events/:id             Single event
POST   /api/events                 Create event (college only)
PUT    /api/events/:id             Update event (college only)
DELETE /api/events/:id             Delete event (college only)
GET    /api/events/college/mine    College's own events
```

### Registrations
```
POST   /api/registrations          Register for event (student)
GET    /api/registrations/mine     Student's registrations
GET    /api/registrations/college  College's registrations
DELETE /api/registrations/:id      Cancel registration
```

### Admin
```
GET    /api/admin/stats                Platform statistics
GET    /api/admin/colleges             All colleges
PATCH  /api/admin/colleges/:id/approve Approve college
PATCH  /api/admin/colleges/:id/remove  Remove college
GET    /api/admin/events               All events
DELETE /api/admin/events/:id           Remove event
GET    /api/admin/students             All students
GET    /api/admin/registrations        All registrations
```

### Payments (Razorpay)
```
POST /api/payments/create-order    Create Razorpay order
POST /api/payments/verify          Verify payment signature
GET  /api/payments/status/:id      Get payment status
```

---

## 💳 Razorpay Integration

To enable payments:

1. Create account at [razorpay.com](https://razorpay.com)
2. Add keys to backend `.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxx
   RAZORPAY_KEY_SECRET=xxxxx
   ```
3. Add key to frontend `.env`:
   ```env
   REACT_APP_RAZORPAY_KEY_ID=rzp_test_xxxxx
   ```
4. Add Razorpay script to `frontend/public/index.html`:
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```

---

## 📧 Email Setup (Gmail)

1. Enable 2-Factor Auth on your Google account
2. Generate an App Password: Google Account → Security → App Passwords
3. Add to `.env`:
   ```env
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_16_char_app_password
   ```

In `development` mode, OTPs are also returned in the API response for easy testing.

---

## 🚀 Production Deployment

### Backend (Railway / Render / Heroku)
```bash
cd backend
# Set all environment variables in your platform
# Set NODE_ENV=production
npm start
```

### Frontend (Vercel / Netlify)
```bash
cd frontend
# Set REACT_APP_API_URL=https://your-backend-url.com/api
npm run build
# Deploy the build/ folder
```

### MongoDB Atlas
Replace `MONGO_URI` with your Atlas connection string.

---

## ✨ Features Summary

### Landing Page
- Hero section with search bar
- Quick-filter domain chips
- Upcoming events grid
- How it works section
- College CTA section

### Student Dashboard
- Overview with stats
- Browse & search events with filters
- My registrations with payment status
- Team registration form (dynamic member count)
- Razorpay payment on registration

### College Dashboard
- Create / Edit / Delete events
- Event poster upload
- View all registrations with student details
- Dashboard analytics

### Admin Dashboard
- Platform-wide statistics
- Approve / reject college registrations
- Remove inappropriate events
- View all students and registrations

### Authentication
- Email OTP verification for students
- Email + Phone OTP verification for colleges
- JWT-based session management
- Role-based route protection

---

## 📄 License

MIT License — free to use and modify.
