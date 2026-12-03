'use client';
import {useRouter} from 'next/navigation';
import {signOut} from 'firebase/auth';
import {doc,setDoc} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';
import {useAuth} from './Auth';
import {up} from '@/lib/upload';
import {MB} from '@/lib/config';
export default function ProfileEdit({u}) {
  const {me} = useAuth(), r = useRouter();
  if (!me || me.uid !== u.id) return null;
  const save = async e => { e.preventDefault(); const f = new FormData(e.target), p = f.get('f'); let avatar = u.avatar || '';
    if (p.size) { if (p.size > 5*MB) return alert('الصورة أكبر من 5MB'); avatar = await up(p); }
    await setDoc(doc(db,'users',u.id),{name:f.get('n').trim()||u.name,bio:f.get('b'),avatar},{merge:true}); r.refresh(); };
  return (<details className="box"><summary className="btn s">تعديل الحساب</summary><form onSubmit={save}>
    <label>الاسم</label><input name="n" defaultValue={u.name}/><label>نبذة</label><textarea name="b" defaultValue={u.bio}/>
    <label>صورة الحساب</label><input type="file" name="f" accept="image/*"/><button>حفظ</button>{' '}
    <button type="button" className="r" onClick={() => signOut(auth).then(() => r.push('/'))}>تسجيل خروج</button></form></details>);
}
