Job Portal Starter (React + Node/Express + SQLite)
------------------------------------------------
How to run:
1. Backend:
   cd backend
   npm install
   npm start
   (server runs at http://localhost:4000)

2. Frontend:
   cd frontend
   npm install
   npm run dev
   (open the vite dev url)

Notes:
- This is a starter template implementing:
  - Register/Login (email+password) with roles (jobseeker/employer)
  - Employers can post/edit/delete jobs and view applications
  - Jobseekers can search jobs and apply (resume upload required)
  - SQLite DB at backend/database.sqlite
- Change SECRET in server.js before production.
