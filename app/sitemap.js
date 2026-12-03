import {listApps} from '@/lib/server';
import {SITE} from '@/lib/config';
export default async function sitemap() {
  const a = await listApps();
  return [{url: SITE, changeFrequency: 'daily', priority: 1}, ...a.map(x => ({url: `${SITE}/app/${x.id}`, changeFrequency: 'weekly'}))];
}
