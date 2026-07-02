# HostelHub Backend - Smart Hostel Management System

This is the production-ready, security-hardened backend for the **HostelHub Portal**. Built with Node.js, Express, MongoDB/Mongoose, and Socket.IO, it powers real-time curfew logs, visitor passes, outpass leaves, room rosters, mess menus, and chat communications.

---

## 🛠️ Tech Stack & Security Features

- **Core**: Node.js & Express.js (ES Modules syntax)
- **Database**: MongoDB Atlas via Mongoose ODM
- **Authentication**: JWT Access Token (header-based) + JWT Refresh Token (HTTP-Only, Secure, SameSite Cookie rotation)
- **Security**:
  - `helmet`: Safe HTTP header configurations
  - `cors`: Restricted cross-origin resource sharing
  - `express-rate-limit`: Request throttling to prevent brute-force attacks (200 requests / 15 mins block)
  - `bcryptjs`: Secure blowfish-based password hashing
- **File Uploads**: Multer disk-storage with automatic pipeline uploading and purge triggers to Cloudinary
- **Real-Time Gateway**: Socket.IO for live messaging, online indicators, typing statuses, and instant notifications

---

## ⚙️ Project Scaffolding Layout

```
backend/
├── src/
│   ├── config/          # Connection setups (db.js, cloudinary.js)
│   ├── controllers/     # MVC controller handlers
│   ├── middleware/      # Guards (authMiddleware, uploadMiddleware, validate, error)
│   ├── models/          # Mongoose database schemas
│   ├── routes/          # API route bindings
│   ├── services/        # Business logic services (notificationService)
│   ├── validations/     # Zod input validation schemas
│   ├── sockets/         # Socket.IO chat configuration (socketManager.js)
│   ├── utils/           # Shared helpers (asyncHandler, customError, token generators)
│   └── uploads/         # Local temporary files directory
├── .env                 # Local variables (git-ignored)
├── .env.example         # Template environment variables configuration
├── package.json         # Dependencies and scripts definitions
├── test-flow.js         # End-to-end local integration test runner
└── README.md            # System documentation (This file)
```

---

## 🚀 Local Installation & Setup Guide

### 1. Prerequisites
- **Node.js**: v18.0.0+ installed
- **MongoDB**: Local MongoDB instance running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection URI string

### 2. Install Dependencies
Navigate to the backend directory and run:
```bash
npm install
```

### 3. Environment Variables Configuration
Copy the `.env.example` template to a new file named `.env`:
```bash
cp .env.example .env
```
Fill in the configuration parameters inside `.env`:
```ini
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/hostelhub
JWT_ACCESS_SECRET=your_super_secret_jwt_access_key
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_SECRET=your_super_secret_jwt_refresh_key
JWT_REFRESH_EXPIRE=7d

# Cloudinary Assets Storage Config
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# SMTP Mail Server Config
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_FROM_EMAIL=noreply@hostelhub.com
SMTP_FROM_NAME=HostelHub
```

### 4. Running the Server
**Development Mode (auto-restart with nodemon):**
```bash
npm run dev
```
**Production Mode:**
```bash
npm start
```

### 5. Running Automated Integration Tests
Verify that all models, bcrypt hooks, and database schemas validate correctly:
```bash
node test-flow.js
```

---

## 📑 API Endpoints Specification

All endpoints are prefixed with `/api/v1`.

### 🔐 Authentication (`/auth`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Public | Register a new User | `{ "name": "Aarav", "email": "aarav@test.com", "password": "password123", "role": "student", "studentId": "STU101", "course": "B.Tech", "year": 2, "parentName": "Raj", "parentPhone": "9876543210" }` |
| **POST** | `/auth/login` | Public | Authenticate credentials & return token | `{ "email": "aarav@test.com", "password": "password123" }` |
| **POST** | `/auth/logout` | Private | Clear refresh cookie | None |
| **GET** | `/auth/verify/:token` | Public | Activate account via email verification token | Query URL param |
| **POST** | `/auth/forgot-password` | Public | Request password reset token to email | `{ "email": "aarav@test.com" }` |
| **PUT** | `/auth/reset-password/:token` | Public | Reset password using reset token | `{ "password": "newpassword123" }` |
| **POST** | `/auth/refresh-token` | Public | Rotates Access & Refresh JWTs | Cookies / `{ "refreshToken": "..." }` |

---

### 🛏️ Room Management (`/rooms`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/rooms` | Private | List all rooms (filterable by search, hostelName, status) | None |
| **GET** | `/rooms/:id` | Private | Get single room details and occupants | None |
| **POST** | `/rooms` | Admin | Create a new room | `{ "roomNumber": "B-102", "hostelName": "Block B", "type": "double", "rentPerSemester": 35000, "facilities": ["AC", "WiFi"] }` |
| **PUT** | `/rooms/:id` | Admin | Update room parameters | `{ "status": "maintenance" }` |
| **DELETE**| `/rooms/:id` | Admin | Delete room (only if vacant) | None |
| **POST** | `/rooms/allocate` | Warden/Admin | Allocate a student to a room | `{ "studentId": "STU101", "roomNumber": "B-102" }` |
| **POST** | `/rooms/deallocate` | Warden/Admin | Deallocate a student | `{ "studentId": "STU101" }` |
| **POST** | `/rooms/auto-allocate` | Warden/Admin | Batch allocate unassigned students | None |

---

### 📝 Complaint System (`/complaints`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/complaints` | Warden/Admin | Retrieve all complaints | None |
| **GET** | `/complaints/my` | Student | Get current student's complaints | None |
| **POST** | `/complaints` | Student | Raise grievance (supports image multipart/form-data) | `{ "category": "Electricity", "title": "Socket broken", "description": "Socket near desk...", "image": File }` |
| **GET** | `/complaints/:id` | Private | Get complaint details | None |
| **PUT** | `/complaints/:id/resolve` | Warden/Admin | Resolve and close complaint ticket | `{ "remarks": "Replaced wiring socket", "status": "Resolved" }` |

---

### 🚗 Outpass Leave Management (`/leaves`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/leaves` | Warden/Admin | View all leaves | None |
| **GET** | `/leaves/my` | Student | View personal leave history | None |
| **POST** | `/leaves` | Student | Apply for leave | `{ "startDate": "2026-07-05", "endDate": "2026-07-10", "reason": "Going home" }` |
| **GET** | `/leaves/:id` | Private | Get single leave details | None |
| **PUT** | `/leaves/:id/review` | Warden/Admin | Approve / Reject outpass leave | `{ "status": "Approved", "remarks": "Approved by warden" }` |

---

### 🛂 Visitor Passes (`/visitors`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/visitors` | Warden/Admin | View all visitor records | None |
| **GET** | `/visitors/my` | Student | Get personal visitor history | None |
| **POST** | `/visitors` | Student | Request visitor pass | `{ "name": "Rajesh Sharma", "mobile": "9999988888", "relation": "Father", "purpose": "Deliver luggage" }` |
| **GET** | `/visitors/:id` | Private | View pass details & passcode | None |
| **PUT** | `/visitors/:id/status` | Warden/Admin | Check-in / Check-out visitor | `{ "status": "CheckedIn" }` / `{ "status": "CheckedOut" }` |

---

### 📲 QR Attendance (`/attendance`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/attendance/session` | Warden/Admin | Generate active curfew check-in QR token | `{ "location": "Block B Entrance", "expiresInMinutes": 10 }` |
| **POST** | `/attendance/scan` | Student | Check in by scanning session token | `{ "token": "session_token_here" }` |
| **GET** | `/attendance/report` | Warden/Admin | Query attendance logs | Query parameters: `date`, `status` |
| **GET** | `/attendance/my` | Student | View personal check-in logs | None |

---

### 🍽️ Mess Management (`/mess`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/mess/menu` | Private | Get weekly menu (Monday-Sunday) | None |
| **PUT** | `/mess/menu/:day` | Warden/Admin | Update day's meals menu | `{ "breakfast": "Poha", "lunch": "Dal Tadka", "snacks": "Samosa", "dinner": "Paneer" }` |
| **POST** | `/mess/feedback` | Student | Rate a meal and add comments | `{ "mealType": "Lunch", "rating": 5, "comment": "Excellent Dal Paneer!" }` |
| **GET** | `/mess/feedback` | Warden/Admin | Get feedback & ratings analytics | None |

---

### 🔔 Notifications (`/notifications`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/notifications` | Private | Retrieve user notifications | None |
| **PUT** | `/notifications/:id/read` | Private | Mark notification as read | None |
| **PUT** | `/notifications/read-all` | Private | Mark all notifications as read | None |

---

### 💬 Chat System (`/chats`)

| Method | Endpoint | Access | Description | Request Body Example |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/chats/:partnerId` | Private | Fetch message logs | None |

#### Sockets Events (Client-Server WebSocket Channel):
- **Join**: Establish connection passing `userId` via handshake `auth`.
- **`send_message`**: Send direct message. payload: `{ "receiverId": "id", "message": "hello" }`.
- **`receive_message`**: Triggered on receiver's client socket.
- **`typing`**: Emits state indicators. payload: `{ "receiverId": "id", "isTyping": true }`.
- **`mark_as_read`**: Updates read status. payload: `{ "senderId": "id" }`.
- **`online_users`**: Broadcasts list of active user IDs to all clients.

---

### 📊 Dashboard Analytics (`/analytics`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/analytics/admin` | Admin | Get full platform metrics (users, occupied beds, dues outstanding) |
| **GET** | `/analytics/warden` | Warden | Get hostel-specific occupancy, pending tasks, visitors, curfew rates |
| **GET** | `/analytics/student` | Student | Get room tags, leaves status, dues status, curfew attendance rates |

---

## 🌐 Production Deployment Guide

### 1. Database Provisioning
1. Sign up on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a Shared cluster and build a database named `hostelhub`.
3. Set up Network Access to allow access from any IP (`0.0.0.0/0`) or whitelist your production server IPs.
4. Copy the connection string (e.g. `mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/hostelhub?retryWrites=true&w=majority`).

### 2. Deploying to Render / Heroku / VPS
1. Push your codebase to a remote Git repository (GitHub / GitLab).
2. Create a new **Web Service** on your hosting provider (e.g. [Render](https://render.com)).
3. Configure settings:
   - **Root Directory**: `backend` (if in monorepo layout)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add all configuration parameters from your `.env` file to the hosting provider's **Environment Variables** dashboard (use `production` for `NODE_ENV`).
5. Render/Heroku will provision a public HTTPS URL (e.g. `https://hostelhub-backend.onrender.com`). Set this URL in your frontend API call configuration, and update your backend `FRONTEND_URL` variable to point to your frontend domain.
