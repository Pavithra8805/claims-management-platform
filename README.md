# Claims Management Platform 🏥

A full-stack **Claims Management Platform** built for patients to submit insurance claims and insurers to review them — built as a 3-day capstone project.

![Tech Stack](https://img.shields.io/badge/Backend-NestJS-red) ![Tech Stack](https://img.shields.io/badge/Frontend-React-blue) ![Tech Stack](https://img.shields.io/badge/Database-MongoDB-green) ![Tech Stack](https://img.shields.io/badge/Auth-JWT-orange)

---

## 🌟 Features

### Patient Portal
- ✅ Submit a claim with name, email, amount, description
- ✅ Upload supporting document (PDF, JPG, PNG, DOC)
- ✅ View all submitted claims on a dashboard
- ✅ See status (Pending / Approved / Rejected), submission date, approved amount, and insurer comments

### Insurer Portal
- ✅ View all claims with stats overview (total, pending, approved, rejected)
- ✅ Filter claims by **Status**, **Date Range**, and **Amount Range**
- ✅ View full claim details including uploaded documents
- ✅ Approve or reject claims with an approved amount and comments

### Shared Features
- ✅ JWT-based authentication with role-based access (patient / insurer)
- ✅ Mock users pre-seeded on backend startup
- ✅ RESTful API with NestJS + Mongoose
- ✅ Professional dark UI with glassmorphism design

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6 |
| Styling | Vanilla CSS (custom design system) |
| Backend | NestJS (TypeScript) |
| Database | MongoDB + Mongoose |
| Auth | JWT + Passport.js |
| File Upload | Multer |
| Notifications | react-hot-toast |
| Icons | lucide-react |

---

## 📁 Project Structure

```
claims-management-platform/
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── auth/               # JWT auth, strategy, guards
│   │   ├── claims/             # Claims CRUD, schema, DTOs
│   │   ├── users/              # User schema, mock seeding
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── uploads/                # Uploaded documents (git-ignored)
│   └── .env                    # Environment variables
│
└── frontend/                   # React + Vite app
    └── src/
        ├── context/            # AuthContext (JWT state)
        ├── components/         # Sidebar, ProtectedRoute, shared UI
        └── pages/
            ├── Login.jsx
            ├── patient/        # Dashboard, SubmitClaim
            └── insurer/        # Dashboard, ClaimReview, ClaimsList
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally on `mongodb://localhost:27017`
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Pavithra8805/claims-management-platform.git
cd claims-management-platform
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```env
MONGODB_URI=mongodb://localhost:27017/claims_db
JWT_SECRET=claims_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
PORT=3001
```

Start the backend:
```bash
npm run start:dev
```

> The server starts at **http://localhost:3001**  
> Mock users are auto-seeded on first run ✅

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

> The app opens at **http://localhost:5173**

---

## 🔐 Mock Users (Pre-seeded)

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@demo.com | patient123 |
| Patient | john@demo.com | john123 |
| Insurer | insurer@demo.com | insurer123 |
| Insurer | admin@demo.com | admin123 |

> Use the **"Fill Demo Credentials"** button on the login page for quick access!

---

## 📡 API Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/auth/login` | Public | Login and receive JWT |
| POST | `/claims` | Patient | Submit a new claim (multipart) |
| GET | `/claims/my` | Patient | Get own submitted claims |
| GET | `/claims` | Insurer | Get all claims with filters |
| GET | `/claims/stats` | Insurer | Get aggregate stats |
| GET | `/claims/:id` | Both | Get single claim details |
| PATCH | `/claims/:id` | Insurer | Update claim status/decision |

### Filter Parameters (GET /claims)
- `status` — `Pending` | `Approved` | `Rejected`
- `dateFrom` — ISO date string (YYYY-MM-DD)
- `dateTo` — ISO date string (YYYY-MM-DD)
- `minAmount` — number
- `maxAmount` — number

---

## 🌿 Git Branch Structure

| Branch | Description |
|--------|-------------|
| `main` | Stable merged code |
| `feature/project-setup` | Initial repo setup, .gitignore, README |
| `feature/backend-auth` | NestJS backend — auth, users, claims |
| `feature/frontend-setup` | React + Vite scaffold |
| `feature/patient-portal` | Patient dashboard & submit claim UI |
| `feature/insurer-portal` | Insurer dashboard & claim review UI |

---

## 🎨 UI Screenshots

The platform features a **premium dark UI** with:
- Deep navy + violet gradient color scheme
- Glassmorphism cards
- Animated interactions
- Role-specific dashboards
- Stats cards with visual indicators

---

## 📦 Environment Variables

### Backend (`backend/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/claims_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
PORT=3001
```

---

## 🔧 Development Commands

```bash
# Backend
npm run start:dev    # Development with hot reload
npm run build        # Production build
npm run start:prod   # Run production build

# Frontend
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
```

---

## 📝 License

Built for the Kalvium 3-Day Capstone Assessment — AarogyaID.

---

*Made with ❤️ using NestJS, React, and MongoDB*
