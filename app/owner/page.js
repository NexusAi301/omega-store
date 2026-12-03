'use client';
import {useEffect,useState,useCallback} from 'react';
import Link from 'next/link';
import {collection,getDocs,doc,setDoc,updateDoc,deleteDoc} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {useAuth} from '@/components/Auth';
import {Mark} from '@/components/Ui';
const rd = async n => (await getDocs(collection(db,n))).docs.map(d => ({id:d.id,...d.data()}));
export default function Owner() {
  const {ready,isOwner,reload} = useAuth(), [us,setUs] = useState([]), [as,setAs] = useState([]), [sf,setSf] = useState({}), [pv,setPv] = useState({}), [q,setQ] = useState(''), [tab,setTab] = useState('users'), [er,setEr] = useState('');
  const load = useCallback(async () => { try { const [u,a,s,p] = await Promise.all([rd('users'),rd('apps'),rd('staff'),rd('priv')]);
    setUs(u); setAs(a); setSf(Object.fromEntries(s.map(x => [x.id,x]))); setPv(Object.fromEntries(p.map(x => [x.id,x.email]))); setEr(''); } catch (x) { setEr('تعذر التحميل: ' + x.code); } }, []);
  useEffect(() => { if (isOwner) load(); }, [isOwner, load]);
  if (!ready) return <p className="m">جاري التحميل...</p>;
  if (!isOwner) return <p className="m">غير مسموح</p>;
  const act = async f => { try { await f(); await load(); reload(); } catch (x) { alert('فشل: ' + x.code); } };
  const mkDev = id => act(() => setDoc(doc(db,'staff',id),{role:'dev',verified:false}));
  const rmDev = id => confirm('إزالة صلاحية النشر؟') && act(() => deleteDoc(doc(db,'staff',id)));
  const ver = s => act(() => updateDoc(doc(db,'staff',s.id),{verified:!s.verified}));
  const feat = a => act(() => updateDoc(doc(db,'apps',a.id),{featured:!a.featured}));
  const rst = a => confirm('تصفير عداد التحميلات (مثلًا لحذف تحميلات التجربة)؟') && act(() => updateDoc(doc(db,'apps',a.id),{downloads:0}));
  const del = a => confirm('حذف التطبيق نهائيًا؟') && act(() => deleteDoc(doc(db,'apps',a.id)));
  const devs = us.filter(u => sf[u.id]), k = q.trim().toLowerCase();
  const fl = (tab === 'devs' ? devs : us).filter(u => !k || (u.name + ' ' + (pv[u.id] || '') + ' ' + u.id).toLowerCase().includes(k));
  const dls = as.reduce((s,a) => s + (a.downloads || 0), 0);
  return (<>
    <div className="stats"><div><b>{us.length}</b><small>مستخدم</small></div><div><b>{devs.length}</b><small>مطوّر</small></div><div><b>{as.length}</b><small>تطبيق</small></div><div><b>{dls}</b><small>تحميل</small></div></div>
    <div className="chips" style={{marginTop:10}}>{[['users','المستخدمون'],['devs','المطورون'],['apps','التطبيقات']].map(([i,t]) => <a key={i} href="#" className={tab === i ? 'on' : ''} onClick={e => {e.preventDefault(); setTab(i);}}>{t}</a>)}</div>
    {er && <p className="m">{er}</p>}
    {tab !== 'apps' ? <div className="box"><input placeholder="ابحث بالاسم أو الإيميل..." value={q} onChange={e => setQ(e.target.value)}/>
      {fl.map(u => { const s = sf[u.id], isO = s?.role === 'owner'; return (<div className="row" key={u.id}>
        <Link href={`/user/${u.id}`} style={{minWidth:0}}><span style={{display:'flex',alignItems:'center',gap:5}}>{u.name} <Mark st={s} s={16}/></span><small style={{wordBreak:'break-all'}}>{pv[u.id] || u.id}</small></Link>
        <span style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}}>{isO ? <small>المالك</small> : s ? <>
          <button className="s" onClick={() => ver(s)}>{s.verified ? 'إلغاء التوثيق' : 'توثيق ✓'}</button><button className="r" onClick={() => rmDev(u.id)}>إزالة مطوّر</button></>
          : <button onClick={() => mkDev(u.id)}>تعيين مطوّر</button>}</span></div>); })}
      {!fl.length && <p className="m">لا نتائج</p>}</div>
    : <div className="box">{as.map(a => <div className="row" key={a.id}><Link href={`/app/${a.id}`} style={{minWidth:0}}>{a.name} <small>{a.ownerName} • {a.downloads || 0} تحميل</small></Link>
        <span style={{display:'flex',gap:6}}><button className={a.featured ? '' : 's'} onClick={() => feat(a)}>{a.featured ? '★ مميز' : 'تمييز'}</button><button className="s" onClick={() => rst(a)}>تصفير التحميلات</button><button className="r" onClick={() => del(a)}>حذف</button></span></div>)}
      {!as.length && <p className="m">لا توجد تطبيقات</p>}</div>}
  </>);
}
