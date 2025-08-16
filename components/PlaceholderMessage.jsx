import { useState, useEffect } from 'react';

export default function PlaceholderMessage(){
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [adminPw, setAdminPw] = useState('');
  const [requirePw, setRequirePw] = useState(false);

  useEffect(()=>{
    (async ()=>{
      try{
        const r = await fetch('/api/admin-mode');
        if(r.ok){
          const j = await r.json();
          if(j && j.adminPasswordEnabled) setRequirePw(true);
        }
      }catch(e){}
      try {
        if (typeof window !== 'undefined') {
          const p = localStorage.getItem('admin_password') || '';
          setAdminPw(p);
        }
      } catch {}
    })();
  },[]);

  async function send(e){
    e.preventDefault();
    if(!text) { setStatus('Type a message first'); return; }
    setSending(true);
    setStatus('');
    try{
      const body = { message: text };
      if(requirePw){
        if(!adminPw) { setStatus('Admin password required'); setSending(false); return; }
        body.admin_password = adminPw;
      }
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {'content-type':'application/json'},
        body: JSON.stringify(body)
      });
      const j = await res.json();
      if(j.ok){
        setStatus('Message posted');
        setText('');
      }else{
        setStatus('Error: ' + (j.error || 'unknown'));
      }
    }catch(e){
      setStatus('Network error');
    }finally{
      setSending(false);
      try{ if(typeof window !== 'undefined' && adminPw) localStorage.setItem('admin_password', adminPw); } catch {}
    }
  }

  return (
    <div style={{position:'fixed',right:16,bottom:16,background:'#fff',border:'1px solid #ddd',padding:12,borderRadius:8,boxShadow:'0 6px 24px rgba(0,0,0,0.08)',zIndex:9999,maxWidth:420}}>
      <form onSubmit={send} style={{display:'flex',flexDirection:'column',gap:8}}>
        <textarea placeholder="Type announcement or message..." value={text} onChange={e=>setText(e.target.value)} style={{minWidth:260,maxWidth:420,minHeight:60,padding:8}} />
        {requirePw && (
          <input placeholder="Admin password" type="password" value={adminPw} onChange={e=>setAdminPw(e.target.value)} style={{padding:8}} />
        )}
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          <button type="submit" disabled={sending} style={{padding:'8px 12px'}}>Send</button>
          <button type="button" onClick={()=>{ setText(''); setStatus(''); }} style={{padding:'8px 12px'}}>Clear</button>
          <div style={{marginLeft:'auto', fontSize:12, color:'#666'}}>{status}</div>
        </div>
      </form>
    </div>
  );
}
