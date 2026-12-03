'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {signInWithEmailAndPassword,createUserWithEmailAndPassword,signInWithPopup,GoogleAuthProvider,sendPasswordResetEmail} from 'firebase/auth';
import {doc,getDoc,setDoc} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';
const E = {'auth/email-already-in-use':'الإيميل مسجل مسبقًا','auth/weak-password':'كلمة المرور ضعيفة (6 أحرف على الأقل)','auth/invalid-email':'الإيميل غير صحيح','auth/invalid-credential':'الإيميل أو كلمة المرور غير صحيحة','auth/user-not-found':'لا يوجد حساب بهذا الإيميل','auth/wrong-password':'كلمة المرور غير صحيحة','auth/too-many-requests':'محاولات كثيرة، حاول لاحقًا','auth/popup-closed-by-user':'تم إغلاق نافذة جوجل','auth/unauthorized-domain':'أضف دومين الموقع في Firebase > Authentication > Authorized domains','auth/operation-not-allowed':'فعّل Google في Firebase > Authentication > Sign-in method','auth/network-request-failed':'مشكلة في الاتصال'};
const msg = x => E[x.code] || x.message || x.code || 'حدث خطأ';
const UN = /^[a-z0-9_]{3,20}$/, PH = /^\+?[0-9]{8,15}$/, cu = v => (v || '').trim().toLowerCase().replace(/^@/,''), cp = v => (v || '').replace(/[\s-]/g,'');
export default function Login() {
  const [mode,setMode] = useState('login'), [er,setEr] = useState(''), [ok,setOk] = useState(''), [busy,setBusy] = useState(false), [pre,setPre] = useState({}), r = useRouter();
  const fin = () => { r.push('/'); r.refresh(); };
  const after = async u => { const s = await getDoc(doc(db,'users',u.uid)); if (s.exists() && s.data().username) return fin(); setPre({name:s.data()?.name || u.displayName || ''}); setEr(''); setMode('complete'); };
  const run = f => async e => { e.preventDefault(); setEr(''); setOk(''); setBusy(true); try { await f(new FormData(e.target)); } catch (x) { setEr(msg(x)); } setBusy(false); };
  const claim = async (uid,un) => { const c = await getDoc(doc(db,'usernames',un)); if (c.exists() && c.data().uid !== uid) throw new Error('اسم المستخدم مستخدم، اختر غيره'); if (!c.exists()) await setDoc(doc(db,'usernames',un),{uid}); };
  const login = run(async f => { const c = await signInWithEmailAndPassword(auth, f.get('em').trim(), f.get('pw')); await after(c.user); });
  const reg = run(async f => { const nm = f.get('nm').trim(), un = cu(f.get('un')), em = f.get('em').trim(), ph = cp(f.get('ph')), pw = f.get('pw');
    if (!nm) throw new Error('اكتب الاسم'); if (!UN.test(un)) throw new Error('اسم المستخدم: 3-20 حرفًا إنجليزيًا صغيرًا أو أرقامًا أو _'); if (!PH.test(ph)) throw new Error('رقم الهاتف غير صحيح (مثال: +966500000000)'); if (pw !== f.get('pw2')) throw new Error('كلمتا المرور غير متطابقتين');
    if ((await getDoc(doc(db,'usernames',un))).exists()) throw new Error('اسم المستخدم مستخدم، اختر غيره');
    const c = await createUserWithEmailAndPassword(auth, em, pw), id = c.user.uid;
    await setDoc(doc(db,'priv',id),{email:em.toLowerCase(),phone:ph},{merge:true});
    try { await claim(id,un); } catch (x) { setPre({name:nm}); setMode('complete'); throw x; }
    await setDoc(doc(db,'users',id),{name:nm.slice(0,40),bio:'',avatar:'',username:un}); fin(); });
  const google = async () => { setEr(''); setBusy(true);
    try { const c = await signInWithPopup(auth, new GoogleAuthProvider()), s = await getDoc(doc(db,'users',c.user.uid));
      if (!s.exists()) await setDoc(doc(db,'users',c.user.uid),{name:(c.user.displayName || 'مستخدم').slice(0,40),bio:'',avatar:c.user.photoURL || ''}); await after(c.user); }
    catch (x) { setEr(msg(x)); } setBusy(false); };
  const done = run(async f => { const u = auth.currentUser, un = cu(f.get('un')), ph = cp(f.get('ph')), nm = f.get('nm').trim();
    if (!nm) throw new Error('اكتب الاسم'); if (!UN.test(un)) throw new Error('اسم المستخدم: 3-20 حرفًا إنجليزيًا صغيرًا أو أرقامًا أو _'); if (!PH.test(ph)) throw new Error('رقم الهاتف غير صحيح');
    await claim(u.uid,un); const old = (await getDoc(doc(db,'users',u.uid))).data() || {};
    await setDoc(doc(db,'users',u.uid),{bio:'',avatar:'',...old,name:nm.slice(0,40),username:un}); await setDoc(doc(db,'priv',u.uid),{phone:ph},{merge:true}); fin(); });
  const reset = run(async f => { await sendPasswordResetEmail(auth, f.get('em').trim()); setOk('تم إرسال رابط استعادة كلمة المرور إلى إيميلك'); });
  const L = (t,n,p={}) => <><label>{t}</label><input name={n} {...p}/></>;
  return (<form className="box" style={{maxWidth:440,margin:'30px auto'}} onSubmit={{login,reg,reset,complete:done}[mode]}>
    <h1>{{login:'تسجيل الدخول',reg:'إنشاء حساب',reset:'استعادة كلمة المرور',complete:'أكمل بياناتك'}[mode]}</h1><br/>
    {mode !== 'complete' && mode !== 'reset' && <><button type="button" className="gbtn" disabled={busy} onClick={google}><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>المتابعة عبر Google</button><div className="or">أو</div></>}
    {mode === 'complete' && <><p className="m" style={{padding:0}}>بقي خطوة واحدة لإكمال حسابك</p>{L('الاسم','nm',{defaultValue:pre.name || '',maxLength:40})}{L('اسم المستخدم','un',{dir:'ltr',placeholder:'ali_2026'})}{L('رقم الهاتف','ph',{dir:'ltr',inputMode:'tel',placeholder:'+966500000000'})}</>}
    {mode === 'reg' && <>{L('الاسم','nm',{maxLength:40})}{L('اسم المستخدم (إنجليزي، لا يتغير لاحقًا)','un',{dir:'ltr',placeholder:'ali_2026',autoCapitalize:'none'})}{L('رقم الهاتف','ph',{dir:'ltr',inputMode:'tel',placeholder:'+966500000000'})}</>}
    {(mode === 'login' || mode === 'reg' || mode === 'reset') && L('الإيميل','em',{type:'email',required:true,dir:'ltr',autoComplete:'email'})}
    {(mode === 'login' || mode === 'reg') && L('كلمة المرور','pw',{type:'password',required:true,minLength:6,autoComplete:mode === 'reg' ? 'new-password' : 'current-password'})}
    {mode === 'reg' && L('تأكيد كلمة المرور','pw2',{type:'password',required:true,minLength:6,autoComplete:'new-password'})}
    <button style={{width:'100%'}} disabled={busy}>{{login:'دخول',reg:'إنشاء الحساب',reset:'إرسال الرابط',complete:'حفظ ومتابعة'}[mode]}</button>
    <p className="er">{er}</p><p className="okk">{ok}</p>
    <p className="m" style={{padding:0}}>{mode === 'login' && <><button type="button" className="lk" onClick={() => {setMode('reg'); setEr('');}}>ليس لديك حساب؟ أنشئ حساب</button><br/><button type="button" className="lk" onClick={() => {setMode('reset'); setEr('');}}>نسيت كلمة المرور؟</button></>}
      {(mode === 'reg' || mode === 'reset') && <button type="button" className="lk" onClick={() => {setMode('login'); setEr(''); setOk('');}}>لديك حساب؟ سجّل دخولك</button>}</p></form>);
}
