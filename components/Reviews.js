'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {doc,getDoc,setDoc,deleteDoc,serverTimestamp} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {useAuth} from './Auth';
import {Stars,Mark,ring} from './Ui';
export default function Reviews({appId,ownerId,list,st}) {
  const {me,ready,isOwner} = useAuth(), r = useRouter(), mine = me && list.find(x => x.id === me.uid);
  const [v,setV] = useState(0), [t,setT] = useState(''), [busy,setBusy] = useState(false), [er,setEr] = useState('');
  useEffect(() => { if (mine) { setV(+mine.stars || 0); setT(mine.text || ''); } }, [me?.uid]);
  const n = list.length, avg = n ? list.reduce((s,x) => s + (+x.stars || 0), 0) / n : 0;
  const send = async () => { if (!v) return setEr('اختر عدد النجوم أولًا'); setBusy(true); setEr('');
    try { const u = (await getDoc(doc(db,'users',me.uid))).data() || {};
      await setDoc(doc(db,'apps',appId,'reviews',me.uid),{uid:me.uid,name:u.name || 'مستخدم',avatar:u.avatar || '',stars:v,text:t.trim().slice(0,500),createdAt:serverTimestamp()});
      r.refresh(); } catch (x) { setEr('تعذر الحفظ (' + x.code + ')'); } setBusy(false); };
  const del = async id => { if (!confirm('حذف المراجعة؟')) return; await deleteDoc(doc(db,'apps',appId,'reviews',id)).catch(x => alert('فشل: ' + x.code)); if (id === me?.uid) { setV(0); setT(''); } r.refresh(); };
  return (<div id="reviews"><h2>التقييمات والمراجعات</h2>
    <div className="sum"><div style={{textAlign:'center'}}><big>{n ? avg.toFixed(1) : '—'}</big><br/><Stars v={avg} s={16}/><small style={{justifyContent:'center'}}>{n} تقييم</small></div>
      <div className="bars">{[5,4,3,2,1].map(k => { const c = list.filter(x => +x.stars === k).length; return <div className="bar" key={k}><span>{k}</span><i><b style={{width: n ? c / n * 100 + '%' : 0}}/></i><span>{c}</span></div>; })}</div></div>
    {!ready ? null : !me ? <p className="m" style={{padding:12}}><Link href="/login" style={{color:'var(--g)'}}>سجّل دخولك</Link> لتقييم التطبيق</p>
      : me.uid === ownerId ? <p className="m" style={{padding:12}}>لا يمكنك تقييم تطبيقك الخاص</p>
      : <div className="box" style={{background:'rgba(255,255,255,.04)'}}><b>{mine ? 'تعديل تقييمك' : 'قيّم هذا التطبيق'}</b>
        <div style={{direction:'ltr',textAlign:'right'}}>{[1,2,3,4,5].map(k => <button type="button" key={k} className={'pk' + (k <= v ? ' on' : '')} onClick={() => setV(k)} aria-label={k + ' نجوم'}>★</button>)}</div>
        <textarea rows={3} maxLength={500} value={t} onChange={e => setT(e.target.value)} placeholder="اكتب مراجعتك (اختياري)"/>
        <button disabled={busy} onClick={send}>{mine ? 'تحديث المراجعة' : 'نشر المراجعة'}</button>{mine && <> <button className="r" onClick={() => del(me.uid)}>حذف</button></>}<p className="m" style={{padding:6}}>{er}</p></div>}
    {list.map(x => <div className="rv" key={x.id}>{x.avatar ? <img className="av" style={ring(st[x.id]?.accent)} src={x.avatar} alt={x.name}/> : <div className="av" style={ring(st[x.id]?.accent)}/>}
      <div style={{flex:1,minWidth:0}}><div className="row" style={{border:0,padding:0}}><Link href={`/user/${x.id}`} style={{display:'flex',gap:4,alignItems:'center'}}><b>{x.name}</b><Mark st={st[x.id]} s={15}/></Link><small>{String(x.createdAt || '').slice(0,10)}</small></div>
        <Stars v={+x.stars} s={14}/>{x.text && <p>{x.text}</p>}</div>
      {isOwner && x.id !== me?.uid && <button className="r" onClick={() => del(x.id)}>حذف</button>}</div>)}
    {!n && <p className="m">لا توجد مراجعات بعد، كن أول من يقيّم</p>}</div>);
}
