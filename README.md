# Ishtiaq Medical Center — Clinic & OPD Management System

A full-featured, offline-first **Clinic & OPD Management System** built with **React (Vite + Tailwind CSS)**, **Node.js (Express)**, and **SQLite (`better-sqlite3`)**.

## Key Features
- **OPD Token Desk:** Doctor-wise token generation, vitals recording, and 80mm thermal slip printing.
- **Interactive Queue Screen:** Live waiting-area display with **Call Next** and **Mark Checked** controls.
- **Patients & Consultation (Rx):** Patient registration, visit history, and printable prescriptions.
- **Doctors, Staff & Payouts:** Doctor schedules, fee management, staff salaries, and doctor payout ledgers.
- **Finance & Expenses:** Clinic income, expenses, and net profit tracking.
- **Reports & WhatsApp Sharing:** Individual & full-page print, offline PDF export, and 1-click WhatsApp report sharing.
- **Local Network & Offline Ready:** Bundled local fonts and assets; works on LAN (`http://<local-ip>:5000`).

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, jsPDF
- **Backend:** Node.js, Express, JWT Authentication
- **Database:** SQLite (`better-sqlite3`)

## Local Setup
```bash
# 1. Install server dependencies
cd server
npm install

# 2. Install client dependencies & build
cd ../client
npm install
npm run build

# 3. Start the server
cd ../server
node index.js
```
The app will be available at `http://localhost:5000`.

## Git & Vercel Deployment
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in **Vercel**.
3. `vercel.json` is pre-configured to route `/api/*` to `server/index.js` and serve the built React frontend from `client/dist`.
4. Set `JWT_SECRET` in Vercel Environment Variables.
