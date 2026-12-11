# Smart Service Booking (MERN Stack + AI)

A full-stack service booking platform built with MongoDB, Express.js, React (Vite), Node.js, Tailwind CSS, and OpenAI integration.

## Project Structure

- `frontend/` — React + Vite frontend (Tailwind CSS, React Router, Axios, Lucide Icons, Recharts, React Hot Toast)
- `backend/` — Node.js + Express backend (MVC architecture, Mongoose, JWT Auth, Express Validator, Helmet, CORS, Rate Limiting)

## Local Setup

1. Configure environment variables using `.env.example` (never commit `.env` files).
2. Install dependencies:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
3. Run locally in two terminals:
   - Backend: `cd backend && npm run dev` (runs on `http://localhost:5000`)
   - Frontend: `cd frontend && npm run dev` (runs on `http://localhost:5173`)
4. Verify backend health check: `GET http://localhost:5000/api/health`
