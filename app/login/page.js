'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {signInWithEmailAndPassword,createUserWithEmailAndPassword} from 'firebase/auth';
import {doc,setDoc} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';
export default function Login() {
  const [reg,setReg] = useState(false), [er,setEr] = useState(''), r = useRouter();
  const go = async e => { e.preventDefault(); const f = new FormData(e.target);
    try { if (reg) { const c = await createUserWithEmailAndPassword(auth, f.get('em'), f.get('pw')); await setDoc(doc(db,'users',c.user.uid),{name:f.get('nm').trim()||'مستخدم',bio:'',avatar:''}); }
      else await signInWithEmailAndPassword(auth, f.get('em'), f.get('pw')); r.push('/'); r.refresh(); }
    catch (x) { setEr('تعذر الدخول، تحقق من البيانات (' + x.code + ')'); } };
  return (<form className="box" style={{maxWidth:420,margin:'30px auto'}} onSubmit={go}><h1>{reg ? 'إنشاء حساب' : 'تسجيل الدخول'}</h1><br/>
    {reg && <><label>الاسم</label><input name="nm"/></>}<label>الإيميل</label><input name="em" type="email" required/><label>كلمة المرور</label><input name="pw" type="password" required minLength={6}/>
    <button style={{width:'100%'}}>{reg ? 'إنشاء' : 'دخول'}</button><p className="m" style={{padding:10}}>{er}</p>
    <p className="m" style={{padding:0}}><a href="#" style={{color:'var(--g)'}} onClick={e => {e.preventDefault(); setReg(!reg);}}>{reg ? 'لديك حساب؟ سجّل دخولك' : 'ليس لديك حساب؟ أنشئ حساب'}</a></p></form>);
}
