const B = 'https://firestore.googleapis.com/v1/projects/api-server-556b1/databases/(default)/documents';
const v = x => { const k = Object.keys(x)[0], y = x[k]; return k === 'arrayValue' ? (y.values || []).map(v) : k === 'integerValue' || k === 'doubleValue' ? +y : k === 'mapValue' ? dec(y.fields) : y; };
const dec = f => Object.fromEntries(Object.entries(f || {}).map(([k, x]) => [k, v(x)]));
const row = d => ({id: d.name.split('/').pop(), ...dec(d.fields)});
const get = async (p, o) => { try { const r = await fetch(B + p, o); return r.ok ? r.json() : null; } catch { return null; } };
export const listApps = async () => ((await get('/apps?pageSize=300&orderBy=createdAt%20desc', {next:{revalidate:30}}))?.documents || []).map(row);
export const getApp = async id => { const d = await get('/apps/' + id, {cache:'no-store'}); return d && row(d); };
export const getUser = async id => { const d = await get('/users/' + id, {cache:'no-store'}); return d && row(d); };
export const staffMap = async () => { const [s,u] = await Promise.all([get('/staff?pageSize=300', {next:{revalidate:20}}), get('/users?pageSize=300&mask.fieldPaths=accent', {next:{revalidate:20}})]), o = {};
  for (const d of u?.documents || []) { const r = row(d); if (r.accent) o[r.id] = {accent:r.accent}; }
  for (const d of s?.documents || []) { const r = row(d); o[r.id] = {...(o[r.id] || {}), ...r}; }
  return o; };
export const appReviews = async id => ((await get('/apps/' + id + '/reviews?pageSize=200', {cache:'no-store'}))?.documents || []).map(row).sort((a,b) => String(b.createdAt || '') > String(a.createdAt || '') ? 1 : -1);
export const ratingsMap = async () => { try {
  const r = await fetch(B + ':runQuery', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({structuredQuery:{from:[{collectionId:'reviews', allDescendants:true}], limit:5000}}), next:{revalidate:30}});
  if (!r.ok) return {}; const o = {};
  for (const x of await r.json()) { if (!x.document) continue; const id = x.document.name.split('/')[6], k = o[id] || (o[id] = {sum:0, n:0}); k.sum += +(x.document.fields?.stars?.integerValue || 0); k.n++; }
  for (const k in o) o[k].avg = o[k].sum / o[k].n; return o;
} catch { return {}; } };
export const appVersions = async id => ((await get('/apps/' + id + '/versions?pageSize=100', {cache:'no-store'}))?.documents || []).map(row).sort((a,b) => String(b.createdAt || '') > String(a.createdAt || '') ? 1 : -1);
