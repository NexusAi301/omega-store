import {handleUpload} from '@vercel/blob/client';
import {NextResponse} from 'next/server';
import {FB} from '@/lib/config';
const STAFF = `https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/staff/`;
export async function POST(req) {
  const body = await req.json();
  try {
    const j = await handleUpload({body, request: req,
      onBeforeGenerateToken: async (pathname, payload) => {
        let p = {}; try { p = JSON.parse(payload || '{}'); } catch {}
        const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FB.apiKey}`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({idToken:p.t})});
        const u = (await r.json()).users?.[0];
        if (!u) throw new Error('غير مصرح');
        if (p.k === 'app') {
          const s = await fetch(STAFF + u.localId, {cache:'no-store'});
          if (!s.ok) throw new Error('النشر للمطورين فقط');
          return {allowedContentTypes:['image/*','application/vnd.android.package-archive','application/octet-stream','application/zip','application/x-zip-compressed'], maximumSizeInBytes:10*1024*1024, addRandomSuffix:true};
        }
        return {allowedContentTypes:['image/*'], maximumSizeInBytes:5*1024*1024, addRandomSuffix:true};
      },
      onUploadCompleted: async () => {}});
    return NextResponse.json(j);
  } catch (e) { console.error('UPLOAD_ERR:', e.message); return NextResponse.json({error: e.message}, {status: 400}); }
}
