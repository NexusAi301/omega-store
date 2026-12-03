import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getApp,staffMap,appReviews,appVersions} from '@/lib/server';
import Actions from '@/components/Actions';
import Reviews from '@/components/Reviews';
import Versions from '@/components/Versions';
import {Mark,Stars} from '@/components/Ui';
import {MB,SITE} from '@/lib/config';
export async function generateMetadata({params}) {
  const {id} = await params, a = await getApp(id); if (!a) return {};
  const t = `تحميل ${a.name} - متجر أوميغا`;
  return {title: t, description: (a.desc || '').slice(0,160) || t, alternates: {canonical: `/app/${id}`}, openGraph: {title: t, images: [a.icon]}};
}
export default async function AppPage({params}) {
  const {id} = await params, a = await getApp(id); if (!a) notFound();
  const [st,rv,vs] = await Promise.all([staffMap(), appReviews(id), appVersions(id)]), n = rv.length, avg = n ? rv.reduce((s,x) => s + (+x.stars || 0), 0) / n : 0;
  const list = rv.map(x => ({id:x.id,name:x.name || 'مستخدم',avatar:x.avatar || '',stars:+x.stars || 0,text:x.text || '',createdAt:String(x.createdAt || '')}));
  const ld = JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:a.name,applicationCategory:a.cat,...(a.version ? {softwareVersion:a.version} : {}),operatingSystem:'Android',image:a.icon,description:a.desc,url:`${SITE}/app/${id}`,author:{'@type':'Person',name:a.ownerName},...(n ? {aggregateRating:{'@type':'AggregateRating',ratingValue:avg.toFixed(1),ratingCount:n}} : {})}).replace(/</g,'\\u003c');
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: ld}}/>
    <div className="ah" style={{'--bg': `url(${a.icon})`}}><div className="top"><img src={a.icon} alt={a.name}/>
      <div><h1>{a.name}</h1><Link href={`/user/${a.ownerId}`}><small>{a.ownerName} <Mark st={st[a.ownerId]} s={16}/></small></Link>
      <small>{n ? <><Stars v={avg} s={15}/> {avg.toFixed(1)} ({n})</> : 'لا توجد تقييمات'}</small>
      <small>{a.cat} • {a.version ? 'الإصدار ' + a.version + ' • ' : ''}{(a.size/MB).toFixed(1)}MB • {a.downloads||0} تحميل</small></div></div></div>
    <div className="box"><Actions a={{id, file: a.file, name: a.name, ownerId: a.ownerId}}/>
      {a.shots?.length > 0 && <div className="shots">{a.shots.map(u => <img key={u} src={u} alt={`لقطة من ${a.name}`}/>)}</div>}
      <h2>الوصف</h2><p style={{whiteSpace:'pre-wrap',lineHeight:1.9}}>{a.desc}</p>
      <Versions appId={id} list={vs.map(x => ({id:x.id,v:x.v,notes:x.notes || '',file:x.file,size:+x.size || 0,createdAt:String(x.createdAt || '')}))}/></div>
    <br/><div className="box"><Reviews appId={id} ownerId={a.ownerId} list={list} st={st}/></div>
  </>);
}
