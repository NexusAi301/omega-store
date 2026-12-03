import {notFound} from 'next/navigation';
import {getUser,listApps,staffMap,ratingsMap} from '@/lib/server';
import {Card} from '@/components/Ui';
import ProfileHead from '@/components/ProfileHead';
import ProfileEdit from '@/components/ProfileEdit';
export async function generateMetadata({params}) { const {id} = await params, u = await getUser(id); return u ? {title: `${u.name} - متجر أوميغا`} : {}; }
export default async function User({params}) {
  const {id} = await params, u = await getUser(id); if (!u) notFound();
  const [all,st,r] = await Promise.all([listApps(), staffMap(), ratingsMap()]), l = all.filter(a => a.ownerId === id), sd = st[id]?.role ? st[id] : null;
  return (<>
    <ProfileHead u={{...u, id}} st0={sd}/>
    <br/><ProfileEdit u={{...u, id}}/>{(sd || l.length > 0) && <><h2>التطبيقات ({l.length})</h2>
    <div className="grid">{l.map(a => <Card key={a.id} a={a} st={st} r={r}/>)}</div></>}
  </>);
}
