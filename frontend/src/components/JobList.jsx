import React, {useState, useEffect} from 'react';
import ApplyJob from './ApplyJob';

export default function JobList({api, token}){
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);

  const load = ()=>{
    fetch(api+'/api/jobs?q='+encodeURIComponent(q), {headers:{Authorization:'Bearer '+token}}).then(r=>r.json()).then(setJobs);
  }
  useEffect(()=>{ load(); },[]);

  return (
    <div>
      <div className="card" style={{marginBottom:8}}>
        <div className="row"><input placeholder="Search jobs..." value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={load}>Search</button></div>
      </div>
      <div>
        {jobs.map(j=>(
          <div key={j.id} className="card list-item">
            <div className="row"><div><strong>{j.title}</strong><div className="muted small">{j.city} • {j.category}</div></div>
            <div><button onClick={()=>setSelected(j)}>View / Apply</button></div></div>
            <div style={{marginTop:8}} className="small">{j.description}</div>
          </div>
        ))}
      </div>

      {selected && <ApplyJob job={selected} onClose={()=>setSelected(null)} api={api} token={token} />}
    </div>
  );
}
