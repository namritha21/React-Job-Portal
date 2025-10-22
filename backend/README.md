Backend (Node/Express + SQLite)
------------------------------
1. cd backend
2. npm install
3. npm start
Server will run on port 4000 by default.

Endpoints:
- POST /api/register  {username,email,mobile,password,role}
- POST /api/login     {email,password}
- POST /api/jobs      (auth employer)
- GET /api/jobs?q=... (auth)
- POST /api/jobs/:id/apply (auth jobseeker) (multipart form-data with 'resume' file)
- GET /api/my-applications (auth jobseeker)
- GET /api/my-jobs (auth employer)
- GET /api/applications (auth employer)
