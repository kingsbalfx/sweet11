import { useState, useRef, useEffect } from 'react';

export default function AdminNotify(){
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [adminPw, setAdminPw] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const videoRef = useRef(null);
  const [capturing, setCapturing] = useState(false);
  const [imageData, setImageData] = useState(null);

  useEffect(()=>{
    if (typeof window !== 'undefined') {
      try {
        const p = localStorage.getItem('admin_password') || '';
        setAdminPw(p);
      } catch {}
    }
  },[]);

  async function startCamera(){
    try{
      if (typeof navigator==='undefined' || !navigator.mediaDevices) {
        throw new Error('Camera not available');
      }
      const s = await navigator.mediaDevices.getUserMedia({ video: true });
      if(videoRef.current) videoRef.current.srcObject = s;
      setCapturing(true);
    }catch(e){
      setStatus('Camera access denied or not available');
    }
  }

  function captureImage(){
    if(!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/png');
    setImageData(data);
    setStatus('Captured image');
  }

  async function submit(e){
    e.preventDefault();
    setStatus('');
    if(process.env && process.env.NODE_ENV === 'production' && !adminPw) { setStatus('Admin password required'); return; }
    if(!message) { setStatus('Message required'); return; }
    setSending(true);
    try{
      const body = { message, title, admin_password: adminPw, image: imageData };
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {'content-type':'application/json'},
        body: JSON.stringify(body)
      });
      const j = await res.json();
      if(j.ok){
        setStatus('Notification posted and Mailchimp campaign queued (if configured).');
        setMessage(''); setTitle(''); setImageData(null);
        if (typeof window !== 'undefined') localStorage.setItem('admin_password', adminPw);
      }else{
        setStatus('Error: ' + (j.error || 'unknown'));
      }
    }catch(e){
      setStatus('Network error');
    }finally{
      setSending(false);
    }
  }

  return (
    <main style={{padding:20,fontFamily:'Inter, Arial, sans-serif'}}>
      <h1>Admin — Post Notification</h1>
      <form onSubmit={submit} style={{maxWidth:720,display:'flex',flexDirection:'column',gap:12}}>
        <input placeholder="Title (optional)" value={title} onChange={e=>setTitle(e.target.value)} style={{padding:8}} />
        <textarea placeholder="Message" value={message} onChange={e=>setMessage(e.target.value)} style={{minHeight:120,padding:8}} />
        <input placeholder="Admin password" type="password" value={adminPw} onChange={e=>setAdminPw(e.target.value)} style={{padding:8}} />
        <div>
          <button type="button" onClick={startCamera} style={{marginRight:8}}>Start Camera</button>
          <button type="button" onClick={captureImage} style={{marginRight:8}}>Capture</button>
        </div>
        <div>
          {capturing && <video ref={videoRef} autoPlay style={{maxWidth:420,border:'1px solid #ddd'}} />}
          {imageData && <div style={{marginTop:8}}><img src={imageData} style={{maxWidth:420}} alt="captured" /></div>}
        </div>
        <div style={{display:'flex',gap:8}}>
          <button type="submit" disabled={sending}>Post Notification</button>
          <div style={{marginLeft:'auto', color:'#666'}}>{status}</div>
        </div>
      </form>
      <p style={{marginTop:20,fontSize:13,color:'#666'}}>Note: Camera capture uses browser permission prompt. No USB autorun is supported.</p>
    </main>
  );
}

// Force SSR to avoid server-side render touching browser-only APIs during build
export async function getServerSideProps(){ return { props: {} }; }
