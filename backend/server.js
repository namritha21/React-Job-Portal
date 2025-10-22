const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const SECRET = 'change_this_secret_in_production';
const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname,'uploads')));

// ensure uploads folder
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

// setup sqlite
const dbFile = './database.sqlite';
const db = new sqlite3.Database(dbFile);

db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT, email TEXT UNIQUE, mobile TEXT, password TEXT, role TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employer_id INTEGER,
    title TEXT, description TEXT, city TEXT, location TEXT, category TEXT, salary TEXT, skills TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id INTEGER,
    seeker_id INTEGER,
    name TEXT, mobile TEXT, coverletter TEXT, resume_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// multer for resume uploads
const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null,'uploads/'),
  filename: (req,file,cb)=> cb(null,Date.now()+'-'+file.originalname.replace(/\s+/g,'_'))
});
const upload = multer({storage});

// register
app.post('/api/register', async (req,res)=>{
  const {username,email,mobile,password,role} = req.body;
  if(!email||!password||!role) return res.status(400).json({error:'email,password,role required'});
  const hash = await bcrypt.hash(password,10);
  db.run(`INSERT INTO users (username,email,mobile,password,role) VALUES (?,?,?,?,?)`,
    [username,email,mobile,hash,role], function(err){
      if(err) return res.status(400).json({error:err.message});
      const user = {id:this.lastID, username,email,mobile,role};
      const token = jwt.sign(user, SECRET);
      res.json({user, token});
    });
});

// login
app.post('/api/login', (req,res)=>{
  const {email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'email,password required'});
  db.get('SELECT * FROM users WHERE email=?',[email], async (err, row)=>{
    if(err) return res.status(500).json({error:err.message});
    if(!row) return res.status(400).json({error:'Invalid credentials'});
    const ok = await bcrypt.compare(password, row.password);
    if(!ok) return res.status(400).json({error:'Invalid credentials'});
    const user = {id:row.id, username:row.username, email:row.email, mobile:row.mobile, role:row.role};
    const token = jwt.sign(user, SECRET);
    res.json({user, token});
  });
});

// auth middleware
function auth(req,res,next){
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({error:'No token'});
  const token = header.split(' ')[1];
  try{
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  }catch(e){
    return res.status(401).json({error:'Invalid token'});
  }
}

// Post a job (employer)
app.post('/api/jobs', auth, (req,res)=>{
  if(req.user.role !== 'employer') return res.status(403).json({error:'Only employers'});
  const {title,description,city,location,category,salary,skills} = req.body;
  db.run(`INSERT INTO jobs (employer_id,title,description,city,location,category,salary,skills)
    VALUES (?,?,?,?,?,?,?,?)`, [req.user.id,title,description,city,location,category,salary,skills], function(err){
      if(err) return res.status(500).json({error:err.message});
      res.json({id:this.lastID});
    });
});

// Get all jobs or search
app.get('/api/jobs', auth, (req,res)=>{
  const q = req.query.q || '';
  const sql = `SELECT * FROM jobs WHERE title LIKE ? OR description LIKE ? OR city LIKE ? ORDER BY created_at DESC`;
  const term = '%'+q+'%';
  db.all(sql,[term,term,term], (err, rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

// Employer: get my posted jobs
app.get('/api/my-jobs', auth, (req,res)=>{
  if(req.user.role !== 'employer') return res.status(403).json({error:'Only employers'});
  db.all('SELECT * FROM jobs WHERE employer_id=?',[req.user.id], (err,rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

// Employer: edit job
app.put('/api/jobs/:id', auth, (req,res)=>{
  if(req.user.role !== 'employer') return res.status(403).json({error:'Only employers'});
  const id = req.params.id;
  const {title,description,city,location,category,salary,skills} = req.body;
  db.run(`UPDATE jobs SET title=?,description=?,city=?,location=?,category=?,salary=?,skills=? WHERE id=? AND employer_id=?`,
    [title,description,city,location,category,salary,skills,id,req.user.id], function(err){
      if(err) return res.status(500).json({error:err.message});
      res.json({changes:this.changes});
    });
});

// Employer: delete job
app.delete('/api/jobs/:id', auth, (req,res)=>{
  if(req.user.role !== 'employer') return res.status(403).json({error:'Only employers'});
  const id = req.params.id;
  db.run('DELETE FROM jobs WHERE id=? AND employer_id=?',[id,req.user.id], function(err){
    if(err) return res.status(500).json({error:err.message});
    res.json({deleted:this.changes});
  });
});

// Apply to a job (jobseeker) - requires resume upload
app.post('/api/jobs/:id/apply', auth, upload.single('resume'), (req,res)=>{
  if(req.user.role !== 'jobseeker') return res.status(403).json({error:'Only jobseekers'});
  const jobId = req.params.id;
  const {name,mobile,coverletter} = req.body;
  if(!name||!mobile||!req.file) return res.status(400).json({error:'name,mobile and resume required'});
  const resumePath = req.file.path;
  db.run(`INSERT INTO applications (job_id,seeker_id,name,mobile,coverletter,resume_path) VALUES (?,?,?,?,?,?)`,
    [jobId, req.user.id, name, mobile, coverletter || '', resumePath], function(err){
      if(err) return res.status(500).json({error:err.message});
      res.json({id:this.lastID});
    });
});

// Jobseeker: view applied jobs
app.get('/api/my-applications', auth, (req,res)=>{
  if(req.user.role !== 'jobseeker') return res.status(403).json({error:'Only jobseekers'});
  db.all('SELECT a.*, j.title FROM applications a LEFT JOIN jobs j ON j.id=a.job_id WHERE a.seeker_id=? ORDER BY a.created_at DESC',[req.user.id], (err,rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

// Employer: view applications for a job OR all applications
app.get('/api/applications', auth, (req,res)=>{
  if(req.user.role !== 'employer') return res.status(403).json({error:'Only employers'});
  const jobId = req.query.jobId;
  let sql = 'SELECT a.*, j.title FROM applications a LEFT JOIN jobs j ON j.id=a.job_id WHERE j.employer_id=?';
  const params = [req.user.id];
  if(jobId){ sql += ' AND a.job_id=?'; params.push(jobId); }
  db.all(sql, params, (err,rows)=>{
    if(err) return res.status(500).json({error:err.message});
    res.json(rows);
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=> console.log('Server running on',PORT));
