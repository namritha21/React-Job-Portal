import React, {useState} from 'react';
import JobList from './JobList';
export default function JobSeeker({api, token, user}){
  const [view, setView] = useState('search');
  return (
    <div>
      <div className="row" style={{gap:10, marginBottom:12}}>
        <button onClick={()=>setView('search')}>Search Jobs</button>
        <button onClick={()=>setView('applied')}>Applied Jobs</button>
        <div style={{marginLeft:'auto'}} className="muted">Signed in as {user.username}</div>
      </div>
      {view==='search' ? <JobList api={api} token={token} /> : <MyApplications api={api} token={token} />}
    </div>
  );
}

function MyApplications({api, token}){
  const [apps,setApps]=useState(null);
  React.useEffect(()=>{
    fetch(api+'/api/my-applications',{headers:{Authorization:'Bearer '+token}}).then(r=>r.json()).then(setApps);
  },[]);
  if(!apps) return <div className="card">Loading...</div>;
  return <div className="card">{apps.length?apps.map(a=>(
    <div key={a.id} className="list-item">
      <div><strong>{a.title}</strong></div>
      <div className="small muted">Applied on: {a.created_at}</div>
      <div className="small">Name: {a.name} • Mobile: {a.mobile}</div>
      <div><a href={api+'/'+a.resume_path} target="_blank" rel="noreferrer">Download Resume</a></div>
    </div>
  )):<div className="muted">No applications yet</div>}</div>
}
