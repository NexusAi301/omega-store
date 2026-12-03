import {notFound} from 'next/navigation';
import {getUser,listApps,staffMap,ratingsMap} from '@/lib/server';
import {Card,Mark} from '@/components/Ui';
import ProfileEdit from '@/components/ProfileEdit';
export async function generateMetadata({params}) { const {id} = await params, u = await getUser(id); return u ? {title: `${u.name} - متجر أوميغا`} : {}; }
export default async function User({params}) {
  const {id} = await params, u = await getUser(id); if (!u) notFound();
  const [all,st,r] = await Promise.all([listApps(), staffMap(), ratingsMap()]), l = all.filter(a => a.ownerId === id), me = st[id];
  return (<>
    <div className="box" style={{textAlign:'center'}}>{u.avatar ? <img className="av" src={u.avatar} alt={u.name}/> : <div className="av" style={{margin:'auto'}}/>}
      <h1 style={{display:'flex',justifyContent:'center',gap:6,alignItems:'center',margin:'8px 0'}}>{u.name} <Mark st={me} s={24}/></h1>
      {me && <span className="tag">{me.role === 'owner' ? 'مالك المتجر' : me.verified ? 'مطوّر موثّق' : 'مطوّر'}</span>}<p className="m" style={{padding:4}}>{u.bio}</p></div>
    <br/><ProfileEdit u={{...u, id}}/>{(me || l.length > 0) && <><h2>التطبيقات ({l.length})</h2>
    <div className="grid">{l.map(a => <Card key={a.id} a={a} st={st} r={r}/>)}</div></>}
  </>);
}
