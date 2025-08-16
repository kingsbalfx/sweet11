import { getNotifications, addNotification } from '../../lib/storage.js';
import { getBaseUrl } from '../../lib/baseUrl.js';

async function sendMailchimpCampaign(note){
  if(!process.env.MAILCHIMP_API_KEY || !process.env.MAILCHIMP_LIST_ID) return;
  try{
    const apiKey = process.env.MAILCHIMP_API_KEY;
    const listId = process.env.MAILCHIMP_LIST_ID;
    const dc = apiKey.split('-').pop();
    const base = `https://${dc}.api.mailchimp.com/3.0`;
    const createRes = await fetch(`${base}/campaigns`, {
      method: 'POST',
      headers: { 'Authorization': `apikey ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'regular',
        recipients: { list_id: listId },
        settings: { subject_line: note.title || 'Update', title: (note.title || 'Notification'), from_name: process.env.MAILCHIMP_FROM_NAME || 'Site', reply_to: process.env.MAILCHIMP_REPLY_TO || 'no-reply@example.com' }
      })
    });
    const createJson = await createRes.json();
    if(!createJson || !createJson.id) return;
    const campaignId = createJson.id;
    const content = {
      plain_text: (note.message || ''),
      html: `<p>${(note.message || '').replace(/\n/g,'<br/>')}</p>`
    };
    await fetch(`${base}/campaigns/${campaignId}/content`, {
      method: 'PUT',
      headers: { 'Authorization': `apikey ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(content)
    });
    await fetch(`${base}/campaigns/${campaignId}/actions/send`, {
      method: 'POST',
      headers: { 'Authorization': `apikey ${apiKey}` }
    });
  }catch(e){
    console.error('Mailchimp campaign error', e && e.message);
  }
}

export default async function handler(req, res){
  if(req.method === 'GET'){
    try{
      const notes = await getNotifications();
      return res.json({ ok:true, notes });
    }catch(e){
      return res.status(500).json({ ok:false, error: e.message || 'error' });
    }
  }
  if(req.method === 'POST'){
    try{
      const body = req.body || {};
      if(process.env.ADMIN_PASSWORD){
        if(!body.admin_password) return res.status(401).json({ ok:false, error: 'admin_password required' });
        if(body.admin_password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ ok:false, error: 'invalid admin password' });
      }
      if(!body.message) return res.status(400).json({ ok:false, error: 'message required' });

      const note = await addNotification({ message: body.message, title: body.title || '', author: body.author || 'admin', image: body.image || null });
      if(process.env.MAILCHIMP_API_KEY && process.env.MAILCHIMP_LIST_ID){
        sendMailchimpCampaign(note).catch(err => console.error('sendMailchimpCampaign failed', err));
      }
      return res.json({ ok:true, note });
    }catch(e){
      return res.status(500).json({ ok:false, error: e.message || 'error' });
    }
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
