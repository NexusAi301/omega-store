import Link from 'next/link';
import {listApps,staffMap,ratingsMap} from '@/lib/server';
import {Card,Tile} from '@/components/Ui';
import {CATS} from '@/lib/config';
export default async function Home({searchParams}) {
  const {q='',c=''} = await searchParams, [all,st,r] = await Promise.all([listApps(), staffMap(), ratingsMap()]);
  const l = all.filter(a => (!c || a.cat === c) && (a.name + a.ownerName).toLowerCase().includes(q.toLowerCase()));
  const top = [...all].sort((x,y) => (y.downloads||0) - (x.downloads||0)).slice(0,8), f = q || c;
  const feat = all.filter(a => a.featured).slice(0,10), best = all.filter(a => r[a.id]).sort((x,y) => r[y.id].avg - r[x.id].avg || r[y.id].n - r[x.id].n).slice(0,8);
  return (<>
    <section className="hero"><h1>متجر أوميغا</h1><p>Omega Store — حمّل واكتشف أفضل التطبيقات والألعاب</p><b>{all.length} تطبيق</b></section>
    <div className="chips">{['',...CATS].map(x => <Link key={x} href={x ? `/?c=${encodeURIComponent(x)}` : '/'} className={x === c ? 'on' : ''}>{x || 'الكل'}</Link>)}</div>
    {!f && feat.length > 0 && <><h2>مختارات المتجر</h2><div className="rail">{feat.map(a => <Tile key={a.id} a={a} r={r}/>)}</div></>}
    {!f && top.length > 0 && <><h2>الأكثر تحميلًا</h2><div className="rail">{top.map(a => <Tile key={a.id} a={a} r={r}/>)}</div></>}
    {!f && best.length > 0 && <><h2>الأعلى تقييمًا</h2><div className="rail">{best.map(a => <Tile key={a.id} a={a} r={r}/>)}</div></>}
    <h2>{f ? 'نتائج البحث' : 'أحدث التطبيقات'}</h2>
    <div className="grid">{l.map(a => <Card key={a.id} a={a} st={st} r={r}/>)}</div>
    {!l.length && <p className="m">لا توجد تطبيقات مطابقة</p>}
  </>);
}
