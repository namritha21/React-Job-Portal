import React, {useState} from 'react';
export default function LoginRegister({onAuth}){
  const [mode,setMode]=useState('login');
  const [form,setForm]=useState({});
  const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const post = async (path, body)=>{
    const res = await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    return res.json();
  };

  const handleLogin = async ()=>{
    const r = await post('/api/login', {email:form.email,password:form.password});
    if(r.token) onAuth(r.user, r.token);
    else alert(r.error||'Login failed');
  };
  const handleRegister = async ()=>{
    const r = await post('/api/register', {username:form.username,email:form.email,mobile:form.mobile,password:form.password,role:form.role});
    if(r.token) onAuth(r.user, r.token);
    else alert(r.error||'Register failed');
  };

  return (
    <div className="card">
      <h2>{mode==='login' ? 'Login' : 'Register'}</h2>
      {mode==='register' && <div className="row"><input placeholder='Username' value={form.username||''} onChange={e=>setForm({...form,username:e.target.value})} /></div>}
      <div className="row" style={{marginTop:8}}>
        <input placeholder='Email' value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})} />
      </div>
      {mode==='register' && <div className="row" style={{marginTop:8}}><input placeholder='Mobile' value={form.mobile||''} onChange={e=>setForm({...form,mobile:e.target.value})} /></div>}
      <div className="row" style={{marginTop:8}}><input type="password" placeholder='Password' value={form.password||''} onChange={e=>setForm({...form,password:e.target.value})} /></div>
      {mode==='register' && <div className="row" style={{marginTop:8}}>
        <select value={form.role||'jobseeker'} onChange={e=>setForm({...form,role:e.target.value})}>
          <option value="jobseeker">Jobseeker</option>
          <option value="employer">Employer</option>
        </select>
      </div>}
      <div className="row" style={{marginTop:12,justifyContent:'flex-end'}}>
        <button onClick={mode==='login'?handleLogin:handleRegister}>{mode==='login'?'Login':'Register'}</button>
      </div>
      <div style={{marginTop:10}} className="small muted">
        <a href="#" onClick={e=>{e.preventDefault(); setMode(mode==='login'?'register':'login')}}>{mode==='login'?'Create an account':'Have an account? Login'}</a>
      </div>
    </div>
  );
}
