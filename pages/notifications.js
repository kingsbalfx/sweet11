import { useEffect, useState } from 'react';

export default function Notifications(){
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  async function loadNotes(){
    try{
      const res = await fetch('/api/notifications');
      const j = await res.json();
      if(j.ok) setNotes(j.notes || []);
    }catch(e){
      console.error(e);
      setToast('Failed to load notifications');
    }finally{
      setLoading(false);
    }
  }

  useEffect(()=>{
    loadNotes();
    const id = setInterval(loadNotes, 10000); // poll every 10s
    return ()=>clearInterval(id);
  },[]);

  return (
    <main style={{padding:'20px', fontFamily:'Inter, Arial, sans-serif'}}>
      <h1>Notifications</h1>
      <button onClick={loadNotes} style={{marginBottom:12}}>Refresh</button>
      {loading && <p>Loading...</p>}
      {!loading && notes.length===0 && <p>No notifications yet.</p>}
      <ul style={{listStyle:'none',padding:0}}>
        {notes.map(n => (
          <li key={n.id} style={{marginBottom:12, padding:10, border:'1px solid #eee', borderRadius:8}}>
            <strong>{n.title || 'Update'}</strong>
            <div style={{fontSize:14, marginTop:6, whiteSpace:'pre-wrap'}}>{n.message}</div>
            {n.image && <div style={{marginTop:8}}><img src={n.image} style={{maxWidth:320}} alt="attached" /></div>}
            <div style={{fontSize:12, color:'#666', marginTop:6}}>{n.author} — {new Date(n.created_at).toLocaleString()}</div>
          </li>
        ))}
      </ul>
      {toast && <div style={{position:'fixed',left:16,bottom:16,background:'#111',color:'#fff',padding:8,borderRadius:6}}>{toast}</div>}
    </main>
  );
}
