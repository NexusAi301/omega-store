'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {doc,setDoc,getDoc} from 'firebase/firestore';
import {auth,db} from '@/lib/firebase';
const C = createContext({});
export const useAuth = () => useContext(C);
export function AuthProvider({children}) {
  const [me,setMe] = useState(null), [role,setRole] = useState(''), [ow,setOw] = useState(false), [ready,setReady] = useState(false);
  const check = async u => {
    if (!u) { setRole(''); setOw(false); return; }
    const em = (u.email || '').toLowerCase(); let o = false;
    // المالك = إيميله مسجّل في مجموعة owners بقاعدة البيانات
    try { o = (await getDoc(doc(db,'owners',em))).exists(); } catch {}
    setOw(o);
    if (o) await setDoc(doc(db,'staff',u.uid),{role:'owner',verified:true}).catch(()=>{});
    try { const s = await getDoc(doc(db,'staff',u.uid)); setRole(s.exists() ? (s.data().role || 'dev') : ''); } catch { setRole(''); }
    setDoc(doc(db,'priv',u.uid),{email:em},{merge:true}).catch(()=>{});
  };
  useEffect(() => onAuthStateChanged(auth, async u => { setMe(u); await check(u); setReady(true); }), []);
  return <C.Provider value={{me,ready,role,isOwner:ow,isDev:ow||role==='dev'||role==='owner',reload:() => check(auth.currentUser)}}>{children}</C.Provider>;
}
