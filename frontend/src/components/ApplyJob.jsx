import React, {useState} from 'react';
export default function ApplyJob({job,onClose,api,token}){
  const [form,setForm]=useState({name:'',mobile:'',coverletter:''});
  const [file,setFile]=useState(null);
  const submit = async ()=>{
    if(!form.name||!form.mobile||!file){ alert('Name, mobile and resume required'); return; }
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('mobile', form.mobile);
    fd.append('coverletter', form.coverletter);
    fd.append('resume', file);
    const res = await fetch(`${api}/api/jobs/${job.id}/apply`, {method:'POST', headers:{Authorization:'Bearer '+token}, body:fd});
    const r = await res.json();
    if(r.id){ alert('Applied successfully'); onClose(); } else alert(r.error||'Failed');
  };
  return (
    <div className="card" style={{position:'fixed',right:20,top:80,width:380}}>
      <div style={{display:'flex',justifyContent:'space-between'}}><strong>Apply: {job.title}</strong><button onClick={onClose}>X</button></div>
      <div style={{marginTop:8}} className="small muted">{job.city} • {job.category}</div>
      <div style={{marginTop:12}}><input placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
      <div style={{marginTop:8}}><input placeholder="Mobile" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} /></div>
      <div style={{marginTop:8}}><textarea placeholder="Cover letter (optional)" value={form.coverletter} onChange={e=>setForm({...form,coverletter:e.target.value})} /></div>
      <div style={{marginTop:8}}><input type="file" onChange={e=>setFile(e.target.files[0])} /></div>
      <div style={{marginTop:10,display:'flex',justifyContent:'flex-end'}}><button onClick={submit}>Submit Application</button></div>
    </div>
  );
}
