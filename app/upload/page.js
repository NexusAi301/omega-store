'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {collection,doc,getDoc,serverTimestamp,writeBatch} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {useAuth} from '@/components/Auth';
import {up} from '@/lib/upload';
import {CATS,MB} from '@/lib/config';
export default function Upload() {
  const {me,ready,isDev} = useAuth(), r = useRouter(), [st,setSt] = useState(''), [busy,setBusy] = useState(false);
  if (ready && !me) return <div className="box m">سجّل دخولك أولًا لرفع تطبيق.<br/><br/><Link href="/login" className="btn">دخول</Link></div>;
  if (ready && !isDev) return <div className="box m">النشر متاح للمطورين فقط.<br/>تواصل مع مالك المتجر ليمنحك صلاحية المطوّر.</div>;
  if (!ready) return <p className="m">جاري التحميل...</p>;
  const go = async e => { e.preventDefault(); const f = new FormData(e.target), ic = f.get('ic'), ap = f.get('ap'), nm = f.get('nm').trim(), sh = f.getAll('sh').filter(x => x.size).slice(0,6);
    if (!nm || !ic.size || !ap.size) return setSt('اكتب الاسم واختر الصورة الرئيسية وملف التطبيق');
    if (ap.size > 10*MB) return setSt('ملف التطبيق أكبر من 10MB');
    if ([ic,...sh].some(x => x.size > 5*MB)) return setSt('كل صورة يجب أن تكون أقل من 5MB');
    setBusy(true);
    try { setSt('جاري رفع الصور...'); const icon = await up(ic,undefined,'app'), shots = []; for (const x of sh) shots.push(await up(x,undefined,'app'));
      setSt('جاري رفع التطبيق...'); const file = await up(ap, ap.name.endsWith('.apk') ? 'application/vnd.android.package-archive' : ap.type, 'app');
      const u = (await getDoc(doc(db,'users',me.uid))).data() || {};
      const vr = (f.get('vr') || '1.0').trim().slice(0,20) || '1.0', ref = doc(collection(db,'apps')), bt = writeBatch(db);
      bt.set(ref,{name:nm,cat:f.get('ct'),desc:f.get('ds'),icon,shots,file,size:ap.size,version:vr,ownerId:me.uid,ownerName:u.name||'مستخدم',downloads:0,createdAt:serverTimestamp()});
      bt.set(doc(collection(ref,'versions')),{v:vr,notes:'الإصدار الأول',file,size:ap.size,createdAt:serverTimestamp()}); await bt.commit();
      r.push('/app/' + ref.id); }
    catch (x) { setSt('فشل الرفع: ' + x.message); setBusy(false); } };
  return (<form className="box" onSubmit={go}><h1>رفع تطبيق</h1><br/><label>اسم التطبيق</label><input name="nm"/>
    <label>القسم</label><select name="ct">{CATS.map(c => <option key={c}>{c}</option>)}</select><label>الوصف</label><textarea name="ds" rows={4}/>
    <label>الصورة الرئيسية</label><input type="file" name="ic" accept="image/*"/><label>صور من داخل التطبيق (حتى 6)</label><input type="file" name="sh" accept="image/*" multiple/>
    <label>رقم الإصدار</label><input name="vr" defaultValue="1.0" maxLength={20} dir="ltr"/><label>ملف التطبيق (حد أقصى 10MB)</label><input type="file" name="ap" accept=".apk,.zip,.xapk"/><button disabled={busy} style={{width:'100%'}}>نشر التطبيق</button><p className="m">{st}</p></form>);
}
