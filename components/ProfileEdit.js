'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {signOut} from 'firebase/auth';
import {doc,getDoc,setDoc,deleteField} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';
import {useAuth} from './Auth';
import {up} from '@/lib/upload';
import {accentOf} from '@/lib/accent';
import {MB} from '@/lib/config';
export default function ProfileEdit({u}) {
  const {me} = useAuth(), r = useRouter(), [ph,setPh] = useState(''), [er,setEr] = useState(''), [busy,setBusy] = useState(false);
  useEffect(() => { if (me?.uid === u.id) getDoc(doc(db,'priv',u.id)).then(s => setPh(s.data()?.phone || '')).catch(() => {}); }, [me?.uid]);
  if (!me || me.uid !== u.id) return null;
  const save = async e => { e.preventDefault(); setBusy(true); setEr('');
    try { const f = new FormData(e.target), p = f.get('f'); let avatar = u.avatar || '', accent = u.accent || '';
      if (p.size) { if (p.size > 5*MB) throw new Error('الصورة أكبر من 5MB'); accent = await accentOf(p); avatar = await up(p); }
      else if (avatar && !accent) accent = await accentOf(avatar);
      let un = u.username || ''; const nu = (f.get('u') || '').trim().toLowerCase().replace(/^@/,'');
      if (!un && nu) { if (!/^[a-z0-9_]{3,20}$/.test(nu)) throw new Error('اسم المستخدم: 3-20 حرفًا إنجليزيًا صغيرًا أو أرقامًا أو _');
        if ((await getDoc(doc(db,'usernames',nu))).exists()) throw new Error('اسم المستخدم مستخدم'); await setDoc(doc(db,'usernames',nu),{uid:me.uid}); un = nu; }
      const phone = (f.get('ph') || '').replace(/[\s-]/g,''); if (phone && !/^\+?[0-9]{8,15}$/.test(phone)) throw new Error('رقم الهاتف غير صحيح');
      await setDoc(doc(db,'users',u.id),{name:f.get('n').trim() || u.name,bio:f.get('b') || '',avatar,...(un ? {username:un} : {}),accent:accent || deleteField()},{merge:true});
      await setDoc(doc(db,'priv',u.id),{phone},{merge:true}); r.refresh(); setEr('تم الحفظ ✓');
    } catch (x) { setEr(x.message || x.code); } setBusy(false); };
  return (<details className="box"><summary className="btn s">تعديل الحساب</summary><form onSubmit={save}>
    <label>الاسم</label><input name="n" defaultValue={u.name} maxLength={40}/>
    {u.username ? <><label>اسم المستخدم</label><input value={'@' + u.username} disabled dir="ltr"/></> : <><label>اسم المستخدم (لا يتغير لاحقًا)</label><input name="u" dir="ltr" placeholder="مثال: ali_2026"/></>}
    <label>رقم الهاتف (خاص، لا يظهر للآخرين)</label><input name="ph" dir="ltr" inputMode="tel" defaultValue={ph} key={ph} placeholder="+966500000000"/>
    <label>نبذة</label><textarea name="b" defaultValue={u.bio} maxLength={300}/>
    <label>صورة الحساب (يُستخرج لون الإطار والتوثيق منها)</label><input type="file" name="f" accept="image/*"/><button disabled={busy}>حفظ</button>{' '}
    <button type="button" className="r" onClick={() => signOut(auth).then(() => r.push('/'))}>تسجيل خروج</button><p className="er">{er}</p></form></details>);
}
