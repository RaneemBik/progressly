# Progressly - Project Management Tool

A full-stack project management application with task tracking, team collaboration, and role-based access control.

## Features

- 📋 **Project Management** - Create and manage multiple projects
- 👥 **Team Collaboration** - Invite team members with role-based permissions
- ✅ **Task Tracking** - Organize tasks by status (To Do, In Progress, Done)
- 🔗 **Task Dependencies** - Define task dependencies and track blocking issues
- 📊 **Dashboard** - Real-time overview of all projects and pending invitations
- 🔐 **Authentication** - JWT-based authentication with secure password hashing
- 📧 **Email Invitations** - Send invitations to join projects with expiration dates
- 👤 **Role Management** - Owner, Admin, and Member roles with specific permissions

## Tech Stack

### Backend
- **NestJS** - Node.js framework for building efficient server-side applications
- **MongoDB** - NoSQL database for flexible data storage
- **JWT** - Secure token-based authentication
- **Passport** - Authentication middleware
- **TypeScript** - Type-safe JavaScript

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Lightning-fast build tool
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons

## Project Structure

```
progressly-v2/
├── backend/                  # NestJS backend
│   ├── src/
│   │   ├── auth/            # Authentication module
│   │   ├── users/           # User management
│   │   ├── projects/        # Project management
│   │   ├── tasks/           # Task management
│   │   ├── members/         # Team member & invitation management
│   │   └── common/          # Shared utilities
│   ├── seed.ts              # Database seeding script
│   └── package.json
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # State management
│   │   └── types/           # TypeScript types
│   └── package.json
└── README.md
```

## Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v8 or higher)
- **MongoDB** (v4.4 or higher) - Local or Atlas

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/RaneemBik/progressly.git
cd progressly-v2
```

### 2. Set Up Environment Variables

#### Backend (.env)
Create `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/progressly

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# Email Service (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# Client URL (for CORS - set to your frontend domain in production)
CLIENT_URL=http://localhost:5173
```

**Production Backend Configuration:**
```env
PORT=3000
NODE_ENV=production
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/progressly
JWT_SECRET=your_secure_jwt_secret_key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
CLIENT_URL=https://your-frontend-domain.com
```

#### Frontend (.env)
Create `.env` file in the `frontend` directory:

```env
# Optional: Explicitly set API URL (auto-detects if not set)
VITE_API_URL=http://localhost:3000/api
```

**Production Frontend Configuration:**
```env
# Option 1 (recommended for this Vercel monorepo): leave VITE_API_URL unset.
# The app auto-uses: https://<your-frontend-domain>/_/backend/api

# Option 2 (if backend is deployed separately):
# VITE_API_URL=https://your-api-domain.com/api
```

**Important for Vercel:**
- This repo uses `vercel.json` with backend route prefix `/_/backend`.
- If you manually set `VITE_API_URL`, it must include that prefix when using the same Vercel project:
  `VITE_API_URL=https://your-frontend-domain/_/backend/api`

### 3. Install Dependencies

#### Backend
```bash
cd backend
npm install
```

#### Frontend
```bash
cd frontend
npm install
```

### 4. Start MongoDB

If running MongoDB locally:
```bash
mongod
```

Or use MongoDB Atlas (cloud):
- Update `MONGO_URI` in backend `.env` with your Atlas connection string

### 5. Seed Database (Optional)

The seed script (`seed.ts`) populates your MongoDB database with realistic sample data so you can immediately explore the application's features without manually creating data.

#### What the Seed Does

The seed script creates:

- **4 Sample Users** (with hashed passwords)
  - Raneem Bikai
  - Ahmed Hassan
  - Fatima Mohamed
  - John Smith

- **4 Sample Projects** with different configurations
  - Website Redesign (dependency mode enabled)
  - Mobile App Development
  - Backend API Refactor (dependency mode enabled)
  - Database Migration

- **9 Project Member Assignments** with role-based relationships
  - Owner, Admin, and Member roles
  - Multiple users assigned to different projects

- **15 Sample Tasks** across all projects
  - Various statuses: To Do, In Progress, Done
  - Different priorities: Low, Medium, High
  - Task assignments to team members

- **3 Pending Project Invitations**
  - Different email addresses
  - Expiration dates set
  - Role assignments (admin/member)

#### How to Run the Seed

1. **Make sure MongoDB is running:**
   ```bash
   mongod
   ```

2. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

3. **Run the seed script:**
   ```bash
   npm run seed
   ```

4. **Expected Output:**
   ```
   ✅ Connected to MongoDB
   🗑️  Clearing existing data...
   👥 Creating seed users...
   ✅ Created 4 users
   📋 Creating seed projects...
   ✅ Created 4 projects
   👤 Creating project members...
   ✅ Created 9 project members
   📝 Creating sample tasks...
   ✅ Created 15 tasks
   💌 Creating sample invitations...
   ✅ Created 3 invitations

   ✨ Seed data created successfully!

   📌 Test Credentials:
      Email: raneem@example.com
      Email: ahmed@example.com
      Email: fatima@example.com
      Email: john@example.com
      Password: Password123! (for all accounts)

   🔌 Disconnected from MongoDB
   ```

#### Test the Application

After seeding, you can:

1. **Login with any test account:**
   - Use any of the provided email addresses
   - Password: `Password123!`

2. **Explore Features:**
   - View projects and dashboards
   - See pending invitations
   - Manage team members
   - Create, edit, and move tasks
   - Test role-based permissions

3. **Admin Features (test with any account):**
   - Invite new members to projects
   - Change member roles
   - Remove members from projects
   - View pending invitations for a project

⚠️ **Note:** Running the seed will clear all existing data in your Mongoose collections. Use this only in development environments.

### 6. Run the Application

#### Start Backend (Development)
```bash
cd backend
npm run start:dev
```

Backend will run on: `http://localhost:3000`

#### Start Frontend (Development)
```bash
cd frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Building for Production

### Backend
```bash
cd backend
npm run build
npm run start:prod
```

### Frontend
```bash
cd frontend
npm run build
```

Production build will be in `frontend/dist`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Projects
- `GET /api/projects` - Get all user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/restore` - Restore deleted project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `POST /api/projects/:projectId/tasks` - Create task
- `PUT /api/tasks/:taskId` - Update task
- `DELETE /api/tasks/:taskId` - Delete task

### Team Members
- `GET /api/projects/:projectId/members` - Get project members
- `POST /api/projects/:projectId/members/invite` - Invite member
- `PUT /api/projects/:projectId/members/:memberId/role` - Update member role
- `DELETE /api/projects/:projectId/members/:memberId` - Remove member

### Invitations
- `GET /api/invites/pending` - Get pending invitations
- `POST /api/invites/:inviteId/accept-from-dashboard` - Accept invitation
- `DELETE /api/invites/:inviteId/reject` - Reject invitation
- `GET /api/invites/:token` - Get invitation by token
- `POST /api/invites/:token/accept` - Accept invitation via token

## Database Collections

### Users
```json
{
  "_id": "ObjectId",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "avatar": "string (optional)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Projects
```json
{
  "_id": "ObjectId",
  "name": "string",
  "description": "string",
  "ownerId": "ObjectId (ref: User)",
  "dependencyMode": "boolean",
  "deletedAt": "Date (null if active)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### ProjectMembers
```json
{
  "_id": "ObjectId",
  "projectId": "ObjectId (ref: Project)",
  "userId": "ObjectId (ref: User)",
  "role": "owner | admin | member",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### Tasks
```json
{
  "_id": "ObjectId",
  "projectId": "ObjectId (ref: Project)",
  "title": "string",
  "description": "string",
  "status": "todo | in_progress | done",
  "priority": "low | medium | high",
  "assigneeId": "ObjectId (ref: User, nullable)",
  "dependsOn": "[ObjectId] (array of task IDs)",
  "isBlocked": "boolean",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### ProjectInvites
```json
{
  "_id": "ObjectId",
  "projectId": "ObjectId (ref: Project)",
  "email": "string",
  "role": "admin | member",
  "invitedBy": "ObjectId (ref: User)",
  "token": "string (unique)",
  "status": "pending | accepted | cancelled",
  "expiresAt": "Date",
  "acceptedBy": "ObjectId (ref: User, nullable)",
  "acceptedAt": "Date (nullable)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Role-Based Permissions

### Owner
- Full control over project
- Can invite team members
- Can assign roles (admin/member)
- Can remove team members
- Can delete project
- Can view all tasks

### Admin
- Can invite team members (except owner)
- Can change member roles (member ↔ admin)
- Can remove team members
- Can manage project tasks
- Can view invitations management

### Member
- Can view project and tasks
- Can update task status
- Cannot invite/remove team members
- Cannot view invitations tab

## Troubleshooting

### Failed to Fetch / API Connection Errors

**Issue:** Getting "Failed to fetch" when trying to login or use the app

**Solution:**

1. **Verify backend is running:**
   ```bash
   cd backend
   npm run start:dev  # Development
   # or
   npm run start:prod  # Production
   ```

2. **Check CORS configuration in backend `.env`:**
   ```env
   # For local development
   CLIENT_URL=http://localhost:5173
   
   # For deployment, set to your frontend domain
   CLIENT_URL=https://your-frontend-domain.com
   ```

3. **Verify frontend API URL:**
   - If `VITE_API_URL` is not set, the app will auto-detect using window.location
   - For custom API endpoints, set in frontend `.env`:
     ```env
     VITE_API_URL=https://your-api-domain.com/api
     ```

4. **Check network tab in browser DevTools:**
   - Look at the failed request to see the CORS error message
   - Ensure the API URL is correct (should be `http://localhost:3000/api` for local dev)

### Connection to MongoDB Failed
- Ensure MongoDB is running (`mongod` for local)
- Check `MONGO_URI` in `.env`
- For MongoDB Atlas, whitelist your IP address

### Port Already in Use
- Backend (3000): `lsof -i :3000` and kill the process
- Frontend (5173): `lsof -i :5173` and kill the process

### Dependencies Not Installing
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

## Deployment Guide

### Environment Variables for Production

**Backend Production (.env):**
```env
PORT=3000
NODE_ENV=production
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/progressly
JWT_SECRET=your_very_secure_jwt_secret_key_change_this
JWT_EXPIRES_IN=24h
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
CLIENT_URL=https://your-frontend-domain.com
```

**Frontend Production (.env):**
```env
# Optional - auto-detects if not set
VITE_API_URL=https://your-api-domain.com/api
```

### Deployment Checklist

- [ ] MongoDB Atlas cluster created and configured
- [ ] Backend `.env` configured with production values
- [ ] Frontend `.env` configured with correct API URL
- [ ] `npm run build` successful in backend
- [ ] `npm run build` successful in frontend
- [ ] Backend server deployed (Heroku, Railway, Vercel, AWS, etc.)
- [ ] Frontend deployed (Vercel, Netlify, AWS S3, etc.)
- [ ] `CLIENT_URL` in backend matches deployed frontend URL
- [ ] Test login with deployed backend and frontend
- [ ] Verify CORS headers in browser DevTools Network tab

### Common Deployment Issues

**CORS Error after Deployment:**
- Check that `CLIENT_URL` in backend `.env` matches your frontend domain exactly
- Include protocol (https://) and exclude trailing slashes
- Restart backend after changing `.env`

**API Returns 404:**
- Verify API URL includes `/api` prefix (e.g., `https://api.example.com/api`)
- Check that backend is deployed and running

**Seed Not Working in Production:**
- Seed script is for development only
- Use your production database management tools to add test data
- Or manually create users through the signup endpoint

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the UNLICENSED License - see the LICENSE file for details. - Project Management & Task Tracking Platform

A modern, full-stack project management application that enables teams to collaborate efficiently. Built with React, TypeScript, NestJS, MongoDB, and Tailwind CSS.

> **Current Version:** v5.0 | **Status:** Active Development | **License:** MIT

[![Repository](https://img.shields.io/badge/GitHub-RaneemBik%2Fprogressly-blue)](https://github.com/RaneemBik/progressly)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Environment Configuration](#environment-configuration)
- [Database Seeding](#database-seeding)
- [Running the Application](#running-the-application)
- [Project Management](#project-management)
- [Team Collaboration](#team-collaboration)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

### Core Functionality
- ✅ **Project Management** - Create, edit, delete, and restore projects
- ✅ **Task Management** - Organize tasks in columns (To Do, In Progress, Done)
- ✅ **Drag & Drop** - Intuitive task board with Framer Motion animations
- ✅ **Team Collaboration** - Invite members with role-based permissions
- ✅ **Real-time Updates** - Instant UI changes on project modifications
- ✅ **Pending Invitations** - Accept/reject project invites from dashboard
- ✅ **Role-Based Access Control** - Owner, Admin, and Member permission levels
- ✅ **Member Management** - Edit roles, remove members, view team info
- ✅ **Dependency Tracking** - Link related tasks and visualize dependencies
- ✅ **Project Trash** - Safe deletion with restore capability

### Technical Features
- JWT-based authentication with secure token storage
- Email-based invitation system
- Role hierarchical permissions
- MongoDB with Mongoose validation
- TypeScript for type safety
- Tailwind CSS for responsive design
- Context API + useReducer for state management

---

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library with hooks
- **TypeScript** - Type-safe JavaScript
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations
- **Lucide React** - Modern icon library
- **React Router** - Client-side routing

### Backend
- **NestJS** - Progressive Node.js framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM with validation
- **Passport.js** - Authentication middleware
- **JWT** - JSON Web Token authentication
- **Nodemailer** - Email service
- **TypeScript** - Type-safe Node.js development

### Infrastructure
- **Node.js 18+** - JavaScript runtime
- **npm** - Package manager
- **Vercel** - Hosting platform
- **Docker** - Containerization (optional)

---

## 🚀 Quick Start

### 1. Clone & Setup (5 minutes)

```bash
# Clone repository
git clone https://github.com/RaneemBik/progressly.git
cd progressly

# Install dependencies
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure Environment (2 minutes)

```bash
# Backend environment
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Seed Database (1 minute)

```bash
# Using MongoDB Shell
mongosh progressly < seeds/seed.mongodb.js
```

### 4. Run Application (1 minute)

Open 3 terminals:

```bash
# Terminal 1: Backend
cd backend && npm run start:dev

# Terminal 2: Frontend  
cd frontend && npm run dev

# Terminal 3: MongoDB (optional if using local)
mongod
```

Visit: **http://localhost:5173** 🎉

**Test Credentials:**
- Email: `user1@example.com`
- Password: `password123`

---

## 📋 Prerequisites

### Required
- **Node.js 18.0.0+** 
  - Download: https://nodejs.org/
  - Verify: `node --version` (should be v18 or higher)

- **MongoDB**
  - **Local Setup**: https://docs.mongodb.com/manual/installation/
  - **Cloud (Recommended)**: MongoDB Atlas https://www.mongodb.com/cloud/atlas

- **Git**
  - Download: https://git-scm.com/

### Optional
- **MongoDB Compass** - GUI for MongoDB: https://www.mongodb.com/products/compass
- **Postman** - API testing: https://www.postman.com/
- **VS Code** - Code editor: https://code.visualstudio.com/

---

## 📁 Project Structure

```
progressly/
│
├── frontend/                      # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/         # Dashboard UI
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── StatsCards.tsx
│   │   │   │   └── PendingInvitations.tsx
│   │   │   ├── project/           # Project features
│   │   │   │   ├── TaskBoard.tsx
│   │   │   │   ├── MemberList.tsx
│   │   │   │   ├── ProjectInvitations.tsx
│   │   │   │   └── DependencyGraph.tsx
│   │   │   ├── ui/                # Reusable components
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   └── Toast.tsx
│   │   │   └── layout/            # Layout components
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ProjectPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── LandingPage.tsx
│   │   ├── services/
│   │   │   └── api.ts             # API client with typed endpoints
│   │   ├── store/
│   │   │   └── useStore.tsx       # Global state management
│   │   ├── types/
│   │   │   └── index.ts           # TypeScript interface definitions
│   │   ├── App.tsx                # Root component
│   │   └── index.tsx              # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                       # NestJS Backend
│   ├── src/
│   │   ├── app.module.ts          # Root application module
│   │   ├── main.ts                # Application bootstrap
│   │   │
│   │   ├── auth/                  # Authentication
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   │   └── jwt-auth.guard.ts
│   │   │   └── strategies/
│   │   │       └── jwt.strategy.ts
│   │   │
│   │   ├── users/                 # User management
│   │   │   ├── users.module.ts
│   │   │   ├── users.service.ts
│   │   │   └── schemas/
│   │   │       └── user.schema.ts
│   │   │
│   │   ├── projects/              # Project operations
│   │   │   ├── projects.module.ts
│   │   │   ├── projects.controller.ts
│   │   │   ├── projects.service.ts
│   │   │   ├── dto/
│   │   │   └── schemas/
│   │   │       └── project.schema.ts
│   │   │
│   │   ├── tasks/                 # Task management
│   │   │   ├── tasks.module.ts
│   │   │   ├── tasks.controller.ts
│   │   │   ├── tasks.service.ts
│   │   │   ├── dto/
│   │   │   └── schemas/
│   │   │       └── task.schema.ts
│   │   │
│   │   ├── members/               # Team member management
│   │   │   ├── members.module.ts
│   │   │   ├── members.controller.ts
│   │   │   ├── members.service.ts
│   │   │   ├── invites.controller.ts
│   │   │   ├── dto/
│   │   │   └── schemas/
│   │   │       ├── member.schema.ts
│   │   │       └── member-invite.schema.ts
│   │   │
│   │   └── common/                # Shared utilities
│   │       └── email.service.ts
│   │
│   ├── seeds/
│   │   └── seed.mongodb.js        # Database seed file
│   ├── .env.example               # Environment template
│   ├── package.json
│   ├── tsconfig.json
│   ├── main.ts
│   └── README.md
│
├── postman/                       # API Testing
│   ├── Progressly_API.postman_collection.json
│   ├── Progressly_Env.postman_environment.json
│   ├── ENDPOINTS.md
│   └── README.md
│
├── .gitignore                     # Git ignore patterns
├── vercel.json                    # Vercel deployment config
└── README.md                      # This file
```

---

## ⚙️ Setup & Installation

### Step 1: Clone Repository

```bash
git clone https://github.com/RaneemBik/progressly.git
cd progressly
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

Monitor the installation:
- ✅ All packages installed
- ✅ `node_modules/` directory created
- ✅ `package-lock.json` updated

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

Expected output:
- ✅ React, TypeScript, Vite dependencies installed
- ✅ Tailwind CSS configured
- ✅ Ready for development

### Step 4: Return to Root

```bash
cd ..
```

Your project structure is now ready!

---

## 🔐 Environment Configuration

### Backend Environment Setup

#### Create `.env` file

```bash
cd backend
cp .env.example .env
```

Or create manually:

```bash
nano .env  # or use your editor
```

#### Configure `.env` (backend/.env)

```env
# ============================================
# APPLICATION SETTINGS
# ============================================
PORT=3001
NODE_ENV=development

# ============================================
# DATABASE CONFIGURATION
# ============================================
# For Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/progressly

# For MongoDB Atlas (Recommended):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/progressly?retryWrites=true&w=majority

# ============================================
# AUTHENTICATION
# ============================================
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRATION=7d

# ============================================
# EMAIL CONFIGURATION (for invitations)
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@progressly.com

# ============================================
# FRONTEND URL
# ============================================
FRONTEND_URL=http://localhost:5173
```

### Important Configuration Notes

⚠️ **Security:**
- Never commit `.env` to Git (it's in `.gitignore`)
- Use strong, random `JWT_SECRET` (e.g., 32+ characters)
- In production, use environment variables from your hosting platform

📧 **Email Configuration:**
- For **Gmail**: Use [App Passwords](https://support.google.com/accounts/answer/185833)
- Enable "Less secure app access" if using regular password
- Test with a fresh inbox first

🔌 **MongoDB Atlas:**
1. Create account: https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string: `mongodb+srv://...`
4. Whitelist your IP in Network Access

---

## 🌱 Database Seeding

### Seed File Location
`backend/seeds/seed.mongodb.js`

This file includes:
- **3 Demo Users** with pre-set passwords
- **2 Sample Projects** with tasks
- **Team members** and invitations
- **Dependency relationships** between tasks

### How to Seed

#### Method 1: Using MongoDB Shell (Recommended)

**For Local MongoDB:**
```bash
mongosh progressly < backend/seeds/seed.mongodb.js
```

**For MongoDB Atlas:**
```bash
mongosh "mongodb+srv://username:password@cluster.mongodb.net/progressly" < backend/seeds/seed.mongodb.js
```

#### Method 2: Using MongoDB Compass

1. Open **MongoDB Compass**
2. Connect to your MongoDB instance
3. Select `progressly` database
4. Navigate to **Mongosh** tab
5. Copy-paste contents of `backend/seeds/seed.mongodb.js`
6. Execute the script

#### Method 3: Using Node.js Script

Create `backend/run-seed.js`:
```javascript
const mongoose = require('mongoose');
const seedScript = require('./seeds/seed.mongodb.js');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => seedScript())
  .then(() => mongoose.disconnect())
  .catch(err => console.error(err));
```

Run: `node backend/run-seed.js`

### Seeded Demo Account

After seeding, login with:
- **Email**: `user1@example.com`
- **Password**: `password123`

**Other test accounts:**
- `user2@example.com` / `password123`
- `user3@example.com` / `password123`

---

## ▶️ Running the Application

### Setup: Open 3 Terminal Windows

This setup allows you to monitor backend, frontend, and database simultaneously.

### Terminal 1: Start MongoDB (Local Setup)

Only needed if using local MongoDB. **Skip if using MongoDB Atlas.**

```bash
# On Windows, macOS, or Linux
mongod
```

Expected output:
```
[initandlisten] waiting for connections on port 27017
[initandlisten] listening on socket /tmp/mongodb-27017.sock
```

### Terminal 2: Start Backend Server

```bash
cd backend
npm run start:dev
```

**Expected Output:**
```
[Nest] 12345  - 04/06/2026, 3:30:45 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 04/06/2026, 3:30:45 PM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 04/06/2026, 3:30:45 PM     LOG [RoutesResolver] ProjectsController {/api/projects}: true
[Nest] 12345  - 04/06/2026, 3:30:45 PM     LOG [RoutesResolver] TasksController {/api/tasks}: true
[Nest] 12345  - 04/06/2026, 3:30:46 PM     LOG [NestApplication] Nest application successfully started
```

**Backend URL:** http://localhost:3001/api

Check health: `curl http://localhost:3001/api`

### Terminal 3: Start Frontend Development Server

```bash
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v4.x.x  ready in 245 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

**Frontend URL:** http://localhost:5173

### Step 4: Open in Browser

Visit: **http://localhost:5173**

**Login with seeded account:**
- Email: `user1@example.com`
- Password: `password123`

🎉 **Application is now running!**

---

## 📊 Project Management Features

### Creating a Project

```
Dashboard → New Project → Enter details → Create
```

1. Click **"+ New Project"** button on Dashboard
2. Fill project details:
   - **Name** - Project title
   - **Description** - Project overview
3. Click **"Create Project"**
4. Start adding tasks to your board!

### Task Board Navigation

The task board displays three columns:

| Column | Purpose | Default |
|--------|---------|---------|
| **To Do** | New tasks awaiting assignment | Tasks here |
| **In Progress** | Currently active tasks | Assigned to users |
| **Done** | Completed tasks | Automatically moved |

### Task Operations

**Create Task:**
```
Click "+" → Enter task title → Add details (optional)
```

**Edit Task:**
```
Click task card → Edit fields → Save
```

**Move Task:**
```
Drag task card between columns
```

**Delete Task:**
```
Open task → Click delete icon → Confirm
```

### Task Dependencies

Link related tasks:
1. Open task
2. Click "Add Dependency"
3. Select dependent task
4. Visualize in dependency graph

### Project Trash & Recovery

**View Deleted Projects:**
```
Sidebar → Trash → View deleted projects
```

**Restore Project:**
```
Trash → Click project → Restore
```

**Permanently Delete:**
```
Trash → Click project → Permanent Delete (Data lost!)
```

---

## 👥 Team Collaboration

### Inviting Team Members

1. **Open Project** → Click **"Team"** panel (right sidebar)
2. **Click "Invite Member"** button
3. **Enter Details:**
   - Email address
   - Role: **Member** or **Admin**
4. **Send Invite** - Email sent to member
5. Member receives invitation and can accept/reject

### Managing Invitations

#### For Team Members (Receiving Invitations)

```
Dashboard → View Invitations → Accept or Reject
```

When you login after being invited:
1. See invitation on **Dashboard**
2. View **"View Invitations"** section
3. **Accept** to join project
4. **Reject** to decline

#### For Admins (Managing Invitations)

```
Project → Invitations Tab (admin-only) → Manage pending/accepted invitations
```

In the **Invitations tab**, you can:
- View all pending invitations
- View accepted members
- Cancel pending invitations
- Track invitation status and dates

### Member Role Management

#### Change Member Role

1. **Project** → **Team** panel
2. **Click on member name** → Popup appears
3. **Select new role** (Member ↔ Admin)
4. **Role updates immediately**

#### Remove Member

1. **Project** → **Team** panel
2. **Click on member name** → Popup appears
3. **Click "Remove from Project"** button
4. **Member no longer has access**

### Role Permissions Matrix

| Action | Owner | Admin | Member |
|--------|:-----:|:-----:|:------:|
| View Project | ✅ | ✅ | ✅ |
| Create Tasks | ✅ | ✅ | ✅ |
| Edit Own Tasks | ✅ | ✅ | ✅ |
| Create Project | ✅ | ❌ | ❌ |
| Edit Project | ✅ | ✅ | ❌ |
| Delete Project | ✅ | ✅ | ❌ |
| Invite Members | ✅ | ✅ | ❌ |
| Manage Invitations | ✅ | ✅ | ❌ |
| Remove Members | ✅ | ✅ | ❌ |
| Change Member Role | ✅ | ✅ | ❌ |

---

## 📡 API Documentation

### Base URL
- **Development:** `http://localhost:3001/api`
- **Production:** `https://progressly.vercel.app/api`

### Complete Documentation
- **Postman Collection:** `postman/Progressly_API.postman_collection.json`
- **Detailed Endpoints:** `postman/ENDPOINTS.md`

### Key Endpoints

#### Authentication
```
POST   /auth/register              Register new user
POST   /auth/login                 Login with email/password
POST   /auth/logout                Logout user
```

#### Projects
```
GET    /projects                   Get all user projects
POST   /projects                   Create new project
GET    /projects/:id               Get project details
PUT    /projects/:id               Update project
DELETE /projects/:id               Delete project (soft delete)
POST   /projects/:id/restore       Restore deleted project
```

#### Tasks
```
GET    /tasks?projectId=:id        Get project tasks
POST   /tasks                      Create task
PUT    /tasks/:id                  Update task
DELETE /tasks/:id                  Delete task
```

#### Team Members
```
GET    /projects/:id/members                          Get all members
POST   /projects/:id/members/invite                   Invite member
PUT    /projects/:id/members/:memberId/role           Change member role
DELETE /projects/:id/members/:memberId                Remove member

GET    /invites/pending                              Get pending invites
POST   /invites/:inviteId/accept-from-dashboard      Accept invite
DELETE /invites/:inviteId/reject                     Reject invite
```

### Authentication Header

All protected endpoints require:
```
Authorization: Bearer <your-jwt-token>
```

Token is stored in `localStorage` automatically after login.

---

## 🚢 Deployment to Vercel

### Prerequisites
- GitHub account with repository pushed
- Vercel account: https://vercel.com/signup
- MongoDB Atlas URI (cloud database recommended)

### Step 1: Push to GitHub

```bash
git add .
git commit -m "Production ready: seed, docs, gitignore"
git push origin main
```

### Step 2: Import into Vercel

1. Visit: https://vercel.com/dashboard
2. Click **"Add New"** → **"Project"**
3. Select **"RaneemBik/progressly"** repository
4. Click **"Import"**
5. Vercel auto-detects `vercel.json` configuration
6. Click **"Deploy"**

### Step 3: Configure Environment Variables

In **Vercel Dashboard**:
1. Go to **Project Settings** → **Environment Variables**
2. Add variables from your `backend/.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/progressly?retryWrites=true&w=majority
JWT_SECRET=your-production-secret-key-change-this
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@progressly.com
FRONTEND_URL=https://progressly-<your-domain>.vercel.app
NODE_ENV=production
```

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for automatic deployment (2-5 minutes)
3. Get your URLs:
   - **Frontend:** `https://progressly-xxx.vercel.app`
   - **Backend:** `https://progressly-api-xxx.vercel.app`

### Vercel Project Structure

The `vercel.json` automatically routes:
- `/` → Frontend (http://localhost:5173)
- `/_/backend` → Backend (http://localhost:3001)

No additional configuration needed!

---

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Error:** `MongooseError: Cannot connect to MongoDB`

**Debugging:**
```bash
# Check if MongoDB is running
mongosh --eval "db.version()"

# For Atlas, verify connection string format
# Should start with: mongodb+srv://
```

**Solutions:**
1. **Local MongoDB:** Run `mongod` command
2. **Atlas:** 
   - Verify IP is whitelisted
   - Check username/password
   - Ensure cluster is active
3. Verify `MONGODB_URI` in `.env`

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3001`

**Solution:**
```bash
# Windows: Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS/Linux: Find and kill process
lsof -i :3001 | grep LISTEN
kill -9 <PID>
```

### JWT Token Expiration

**Problem:** User frequently logged out

**Solutions:**
```env
# Increase expiration in .env
JWT_EXPIRATION=30d  # or higher

# Clear browser storage and login again
# localStorage.clear()
```

### Email Not Sending

**Problem:** Invitation emails not received

**Solutions:**
1. **Gmail:** Use [App Password](https://support.google.com/accounts/answer/185833)
2. **Enable SMTP:** Check email provider settings
3. **Test SMTP:**
   ```bash
   # Use Postman to test /auth/send-test-email endpoint
   ```
4. **Check Spam:** Emails might be in spam folder

### Build Warnings

**Problem:** TypeScript compilation warnings

**Solution:**
```bash
cd frontend
npm run build  # Shows specific issues

# Or check tsconfig.json
```

### Dependency Conflicts

**Problem:** Module not found or version conflict

**Solution:**
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install

# Update all packages
npm update
```

### API Not Responding

**Problem:** Frontend cannot reach backend

**Solutions:**
1. Verify backend is running: `http://localhost:3001/api`
2. Check `FRONTEND_URL` in backend `.env`
3. Verify CORS is enabled
4. Check network tab in DevTools for actual error

---

## 📝 Development Best Practices

### Code Style
```typescript
// Use TypeScript for type safety
interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
}

// Use meaningful names
const handleMemberInvitation = () => { }

// Add comments for complex logic
// Calculate dependencies before deletion
const canDeleteTask = (taskId: string) => { }
```

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/add-notifications

# Make changes and commit
git add .
git commit -m "feat: Add email notifications for task assignments"

# Push to origin
git push origin feature/add-notifications

# Create Pull Request on GitHub
```

### Commit Message Format
```
feat:  Add new feature
fix:   Fix a bug
docs:  Update documentation
style: Format code
refactor: Reorganize code
test:  Add tests
chore: Update dependencies or build config
```

---

## 🎯 Roadmap

Future features in development:

- [ ] Real-time collaboration with WebSockets
- [ ] File attachments for tasks
- [ ] Advanced search and filters
- [ ] Custom fields for projects
- [ ] Recurring tasks
- [ ] Slack/Discord integrations
- [ ] Mobile app (React Native)
- [ ] Dark/Light theme toggle
- [ ] Calendar view for tasks
- [ ] Time tracking integration

---

## 📞 Support

For issues, questions, or feature requests:

- **GitHub Issues:** [RaneemBik/progressly/issues](https://github.com/RaneemBik/progressly/issues)
- **Email:** raneem.bilal@example.com
- **Documentation:** Check `postman/ENDPOINTS.md`

---

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

---

## 🎓 Learning Resources

Useful links for understanding the stack:

### Frontend
- **React Docs:** https://react.dev
- **TypeScript:** https://www.typescriptlang.org/docs
- **Vite:** https://vitejs.dev
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Framer Motion:** https://www.framer.com/motion

### Backend
- **NestJS:** https://docs.nestjs.com
- **MongoDB:** https://docs.mongodb.com
- **Mongoose:** https://mongoosejs.com
- **Passport.js:** https://www.passportjs.org

---

## ❤️ Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

**Happy Building! 🚀**

Last Updated: April 6, 2026 | Version: 5.0
