'use client';
import {useEffect,useState} from 'react';
import {doc,getDoc} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {Mark,ring} from './Ui';
export default function ProfileHead({u,st0}) {
  const [s,setS] = useState(st0 || null);
  useEffect(() => { getDoc(doc(db,'staff',u.id)).then(x => setS(x.exists() ? x.data() : null)).catch(() => {}); }, [u.id]);
  const m = s && {...s, accent:u.accent}, tag = !s ? '' : s.role === 'owner' ? 'مالك المتجر' : s.verified ? 'مطوّر موثّق' : 'مطوّر';
  return (<div className="box" style={{textAlign:'center'}}>
    {u.avatar ? <img className="av big" style={{...ring(u.accent),margin:'auto'}} src={u.avatar} alt={u.name}/> : <div className="av big" style={{...ring(u.accent),margin:'auto'}}/>}
    <h1 style={{display:'flex',justifyContent:'center',gap:6,alignItems:'center',margin:'10px 0 2px'}}>{u.name} <Mark st={m} s={26}/></h1>
    {u.username && <small style={{justifyContent:'center',direction:'ltr'}}>@{u.username}</small>}
    {tag && <span className="tag" style={u.accent ? {'--t':u.accent} : {}}>{tag}</span>}<p className="m" style={{padding:6}}>{u.bio}</p></div>);
}
