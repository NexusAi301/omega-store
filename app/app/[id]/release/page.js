'use client';
import {useEffect,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import {doc,getDoc,collection,writeBatch,serverTimestamp} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {useAuth} from '@/components/Auth';
import {up} from '@/lib/upload';
import {MB} from '@/lib/config';
export default function Release() {
  const {id} = useParams(), r = useRouter(), {me,ready,isDev} = useAuth(), [a,setA] = useState(null), [st,setSt] = useState(''), [busy,setBusy] = useState(false);
  useEffect(() => { getDoc(doc(db,'apps',id)).then(s => setA(s.exists() ? s.data() : false)).catch(() => setA(false)); }, [id]);
  if (!ready || a === null) return <p className="m">جاري التحميل...</p>;
  if (!a) return <p className="m">التطبيق غير موجود</p>;
  if (!me || !isDev || me.uid !== a.ownerId) return <p className="m">غير مسموح: صاحب التطبيق فقط يستطيع نشر إصدار جديد</p>;
  const go = async e => { e.preventDefault(); const f = new FormData(e.target), v = f.get('v').trim(), n = f.get('n').trim(), ap = f.get('ap');
    if (!v || v.length > 20) return setSt('اكتب رقم الإصدار (حتى 20 حرفًا)'); if (!ap.size) return setSt('اختر ملف التطبيق'); if (ap.size > 10*MB) return setSt('ملف التطبيق أكبر من 10MB');
    setBusy(true); setSt('جاري رفع الإصدار...');
    try { const file = await up(ap, ap.name.endsWith('.apk') ? 'application/vnd.android.package-archive' : ap.type, 'app'), b = writeBatch(db);
      b.set(doc(collection(db,'apps',id,'versions')),{v,notes:n.slice(0,1000),file,size:ap.size,createdAt:serverTimestamp()});
      b.update(doc(db,'apps',id),{file,size:ap.size,version:v,updatedAt:serverTimestamp()});
      await b.commit(); r.push('/app/' + id); r.refresh(); }
    catch (x) { setSt('فشل: ' + (x.message || x.code)); setBusy(false); } };
  return (<form className="box" onSubmit={go}><h1>إصدار جديد: {a.name}</h1><small>الإصدار الحالي: {a.version || '—'}</small><br/>
    <label>رقم الإصدار الجديد</label><input name="v" dir="ltr" placeholder="1.1" maxLength={20}/>
    <label>ما الجديد في هذا الإصدار</label><textarea name="n" rows={4} maxLength={1000}/>
    <label>ملف التطبيق (حد أقصى 10MB)</label><input type="file" name="ap" accept=".apk,.zip,.xapk"/>
    <button disabled={busy} style={{width:'100%'}}>نشر الإصدار</button><p className="m">{st}</p></form>);
}
