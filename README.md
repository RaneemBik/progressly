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

## Deploying to Vercel (multi-service setup)

This repository contains two services: a Vite frontend and a NestJS backend. Vercel's "experimentalServices" can be used to deploy both from the same repo. A `vercel.json` is included at the project root.

Quick checklist to deploy on Vercel:
- Import the GitHub repo `RaneemBik/progressly` into Vercel.
- Project root: `./` (root of this repository).
- The included `vercel.json` maps `frontend` → `/` and `backend` → `/_/backend`.
- In Vercel dashboard add required Environment Variables (paste your `.env` values):
	- `MONGODB_URI` — MongoDB connection string
	- `JWT_SECRET` — JWT signing secret
	- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — for outgoing email (optional)
	- any other keys from `backend/.env`
- Ensure both services have appropriate build scripts in their `package.json` files:
	- `frontend`: Vite (
		`cd frontend && npm install && npm run build`
		)
	- `backend`: NestJS build/start (e.g. `cd backend && npm install && npm run build && npm run start:prod`)

If you want, I can add or adjust build/start scripts for Vercel compatibility and confirm deployment steps.
