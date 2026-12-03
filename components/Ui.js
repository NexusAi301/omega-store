import Link from 'next/link';
import {MB} from '@/lib/config';
const Seal = ({s,c,children}) => (<svg width={s} height={s} viewBox="0 0 24 24" aria-label="موثّق" style={{flex:'none'}}><g fill={c || '#1d9bf0'}><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" transform="rotate(45 12 12)"/></g><g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</g></svg>);
export const Verified = ({s=18,c}) => <Seal s={s} c={c}><path d="M7.6 12.4l3 3 5.8-6.4"/></Seal>;
export const OwnerMark = ({s=18,c}) => <Seal s={s} c={c}><path d="M5.4 12.7l2.7 2.7 4.7-5.3M10.5 14.5l.9.9 6-6.8"/></Seal>;
export const Mark = ({st,s=16}) => st?.role === 'owner' ? <OwnerMark s={s} c={st.accent}/> : st?.verified ? <Verified s={s} c={st.accent}/> : null;
export const ring = a => a ? {'--c1':a,'--c2':`color-mix(in srgb, ${a} 50%, #fff)`,'--c3':`color-mix(in srgb, ${a} 60%, #000)`} : {};
export const Stars = ({v=0,s=14}) => <span className="st" style={{'--v':v,fontSize:s}} aria-label={`${(+v).toFixed(1)} من 5`}>★★★★★</span>;
export const DlIcon = () => (<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>);
export const ShIcon = () => (<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>);
const Rt = ({r}) => r ? <small><Stars v={r.avg} s={13}/> {r.avg.toFixed(1)} ({r.n})</small> : <small>جديد</small>;
export const Card = ({a,st={},r={}}) => (
  <Link href={`/app/${a.id}`} className="card"><img src={a.icon} alt={a.name} width="72" height="72"/>
    <div><h3>{a.name}</h3><small>{a.ownerName} <Mark st={st[a.ownerId]} s={14}/></small><Rt r={r[a.id]}/>
    <small>{a.cat} • {a.downloads||0} تحميل • {(a.size/MB).toFixed(1)}MB</small></div></Link>);
export const Tile = ({a,r={}}) => (<Link href={`/app/${a.id}`} className="tile"><img src={a.icon} alt={a.name}/><b>{a.name}</b>{r[a.id] ? <small><Stars v={r[a.id].avg} s={12}/> {r[a.id].avg.toFixed(1)}</small> : <small>{a.downloads||0} تحميل</small>}</Link>);
