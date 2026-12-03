'use client';
import {doc,updateDoc,increment} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {MB} from '@/lib/config';
export default function Versions({appId,list}) {
  const dl = x => { updateDoc(doc(db,'apps',appId),{downloads:increment(1)}).catch(() => {}); const l = document.createElement('a'); l.href = x.file + '?download=1'; l.click(); };
  if (!list.length) return null;
  return (<div><h2>سجل الإصدارات</h2>{list.map((x,i) => <div className="row" key={x.id} style={{alignItems:'flex-start'}}>
    <div style={{minWidth:0,flex:1}}><b>{x.v}</b> {i === 0 && <span className="tag">الأحدث</span>}<small>{x.createdAt.slice(0,10)} • {(x.size/MB).toFixed(1)}MB</small>
      {x.notes && <p style={{whiteSpace:'pre-wrap',lineHeight:1.7,marginTop:4}}>{x.notes}</p>}</div>
    <button className="s" onClick={() => dl(x)}>تحميل</button></div>)}</div>);
}
