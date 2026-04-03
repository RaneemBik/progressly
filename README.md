# Progressly – Full Stack Project

## Structure
```
progressly/
├── frontend/    ← React + TypeScript + Vite
└── backend/     ← NestJS + MongoDB
```

## Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`) OR a MongoDB Atlas connection string

---

## 1. Start the Backend

```bash
cd backend
npm install
# .env is already configured for local MongoDB
npm run start:dev
# → http://localhost:3001/api
```

> To use MongoDB Atlas, edit `backend/.env` and replace `MONGODB_URI`.

## 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## 3. Open the app

Visit **http://localhost:5173** → Register → Start using Progressly 🚀
