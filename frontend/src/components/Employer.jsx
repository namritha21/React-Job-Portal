import React, {useState, useEffect} from 'react';
export default function Employer({api, token, user}){
  const [view,setView]=useState('post');
  return (
    <div>
      <div className="row" style={{gap:10, marginBottom:12}}>
        <button onClick={()=>setView('post')}>Post a New Job</button>
        <button onClick={()=>setView('posted')}>Posted Jobs</button>
        <button onClick={()=>setView('applications')}>View Applications</button>
        <div style={{marginLeft:'auto'}} className="muted">Signed in as {user.username}</div>
      </div>
      {view==='post' && <PostJob api={api} token={token} />}
      {view==='posted' && <PostedJobs api={api} token={token} />}
      {view==='applications' && <ViewApplications api={api} token={token} />}
    </div>
  );
}

function PostJob({api, token}){
  const [form,setForm]=useState({title:'',description:'',city:'',location:'',category:'',salary:'',skills:''});
  const submit=async ()=>{
    const res = await fetch(api+'/api/jobs',{method:'POST',headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},body:JSON.stringify(form)});
    const r = await res.json();
    if(r.id){ alert('Posted'); setForm({title:'',description:'',city:'',location:'',category:'',salary:'',skills:''}); }
    else alert(r.error||'Failed');
  };
  return (
    <div className="card">
      <h3>Post a new job</h3>
      <div className="row"><input placeholder="Job Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} /></div>
      <div style={{marginTop:8}}><textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} /></div>
      <div className="row" style={{marginTop:8}}><input placeholder="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} /><input placeholder="Location" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} /></div>
      <div className="row" style={{marginTop:8}}><input placeholder="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} /><input placeholder="Salary" value={form.salary} onChange={e=>setForm({...form,salary:e.target.value})} /></div>
      <div style={{marginTop:8}}><input placeholder="Required skills (comma separated)" value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})} /></div>
      <div style={{marginTop:12,display:'flex',justifyContent:'flex-end'}}><button onClick={submit}>Post Job</button></div>
    </div>
  );
}

function PostedJobs({api, token}){
  const [jobs,setJobs]=useState([]);
  useEffect(()=>{ fetch(api+'/api/my-jobs',{headers:{Authorization:'Bearer '+token}}).then(r=>r.json()).then(setJobs); },[]);
  const del = async (id)=>{
    if(!confirm('Delete this job?')) return;
    const r = await fetch(api+'/api/jobs/'+id,{method:'DELETE',headers:{Authorization:'Bearer '+token}});
    const j = await r.json();
    if(j.deleted){ setJobs(jobs.filter(x=>x.id!==id)); alert('Deleted'); } else alert(j.error||'Failed');
  };
  return <div className="card">{jobs.map(j=>(
    <div key={j.id} className="list-item">
      <div className="row"><div><strong>{j.title}</strong><div className="muted small">{j.city} • {j.category}</div></div>
      <div><button onClick={()=>del(j.id)}>Delete</button></div></div>
      <div style={{marginTop:8}} className="small">{j.description}</div>
    </div>
  ))}</div>;
}

function ViewApplications({api, token}){
  const [apps,setApps]=useState([]);
  useEffect(()=>{ fetch(api+'/api/applications',{headers:{Authorization:'Bearer '+token}}).then(r=>r.json()).then(setApps); },[]);
  return <div className="card">{apps.length?apps.map(a=>(
    <div key={a.id} className="list-item">
      <div><strong>{a.name}</strong> applied for <strong>{a.title}</strong></div>
      <div className="small">Mobile: {a.mobile}</div>
      <div><a href={api+'/'+a.resume_path} target="_blank" rel="noreferrer">Download Resume</a></div>
    </div>
  )):<div className="muted">No applications yet</div>}</div>;
}
