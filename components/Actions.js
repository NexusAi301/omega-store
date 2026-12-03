'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {doc,updateDoc,deleteDoc,increment} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {useAuth} from './Auth';
import {DlIcon,ShIcon} from './Ui';
export default function Actions({a}) {
  const {me,isOwner} = useAuth(), r = useRouter(), can = me && (me.uid === a.ownerId || isOwner);
  const dl = () => { updateDoc(doc(db,'apps',a.id),{downloads:increment(1)}).catch(()=>{}); const l = document.createElement('a'); l.href = a.file + '?download=1'; l.click(); };
  const sh = async () => { const u = location.origin + '/app/' + a.id; if (navigator.share) navigator.share({title:a.name,url:u}).catch(()=>{}); else { await navigator.clipboard.writeText(u); alert('تم نسخ الرابط'); } };
  const del = async () => { if (confirm('حذف التطبيق؟')) { await deleteDoc(doc(db,'apps',a.id)); r.push('/'); r.refresh(); } };
  return (<><div className="acts"><button className="dl" onClick={dl}><DlIcon/> تحميل التطبيق</button><button className="ib" onClick={sh} title="مشاركة"><ShIcon/></button></div>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{me && me.uid === a.ownerId && <Link className="btn" href={`/app/${a.id}/release`}>نشر إصدار جديد</Link>}{can && <button className="r" onClick={del}>حذف التطبيق</button>}</div></>);
}
