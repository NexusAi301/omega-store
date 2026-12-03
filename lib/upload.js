import {upload} from '@vercel/blob/client';
import {auth} from './firebase';
// kind: 'avatar' (أي مستخدم، صور فقط) | 'app' (للمطورين فقط)
export async function up(f, type, kind = 'avatar') {
  const t = await auth.currentUser.getIdToken();
  return (await upload('files/' + Date.now() + '-' + f.name.replace(/[^\w.-]/g, '_'), f, {access:'public', handleUploadUrl:'/api/upload', clientPayload:JSON.stringify({t, k:kind}), contentType:type || f.type || 'application/octet-stream'})).url;
}
