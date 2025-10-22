import React, {useState, useEffect} from 'react';
import LoginRegister from './components/LoginRegister';
import JobSeeker from './components/JobSeeker';
import Employer from './components/Employer';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')||'null'));

  useEffect(()=>{ if(token) localStorage.setItem('token', token); else localStorage.removeItem('token') },[token]);
  useEffect(()=>{ if(user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user') },[user]);

  const logout = ()=>{ setToken(null); setUser(null); }

  if(!token || !user) return <div className="app"><LoginRegister onAuth={(u,t)=>{ setUser(u); setToken(t); }} /></div>;
  return (
    <div className="app">
      <div className="nav card">
        <div className="row"><div className="logo">JobPortal</div><div className="muted">Welcome, {user.username}</div></div>
        <div className="row">
          <div className="chip">{user.role}</div>
          <button onClick={logout}>Logout</button>
        </div>
      </div>
      {user.role==='jobseeker' ? <JobSeeker api={API} token={token} user={user} /> : <Employer api={API} token={token} user={user} />}
    </div>
  );
}
