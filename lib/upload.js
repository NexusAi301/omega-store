import {upload} from '@vercel/blob/client';
import {auth} from './firebase';
// kind: 'avatar' (أي مستخدم، صور فقط) | 'app' (للمطورين فقط)
export async function up(f, type, kind = 'avatar') {
  const t = await auth.currentUser.getIdToken(), cp = JSON.stringify({t, k:kind}), path = 'files/' + Date.now() + '-' + f.name.replace(/[^\w.-]/g, '_');
  try {
    return (await upload(path, f, {access:'public', handleUploadUrl:'/api/upload', clientPayload:cp, contentType:type || f.type || 'application/octet-stream'})).url;
  } catch (e) {
    // نجلب رسالة الخطأ الحقيقية من السيرفر بدل الرسالة العامة
    let m = e.message;
    try { const r = await fetch('/api/upload', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({type:'blob.generate-client-token', payload:{pathname:path, clientPayload:cp, multipart:false, callbackUrl:location.origin + '/api/upload'}})}); const j = await r.json(); if (j.error) m = j.error; } catch {}
    throw new Error(m);
  }
}
