// يستخرج اللون الأبرز من الصورة (من الجهاز مباشرة) ليُستخدم لون علامة التوثيق وإطار الصورة
const hsl = (r,g,b) => { r/=255; g/=255; b/=255; const mx = Math.max(r,g,b), mn = Math.min(r,g,b), l = (mx+mn)/2, d = mx-mn; let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2*l - 1)); h = mx === r ? ((g-b)/d) % 6 : mx === g ? (b-r)/d + 2 : (r-g)/d + 4; h *= 60; if (h < 0) h += 360; } return [h,s,l]; };
const hex = (h,s,l) => { const a = s * Math.min(l,1-l), f = n => { const k = (n + h/30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k-3, 9-k, 1)))); }; return '#' + [f(0),f(8),f(4)].map(v => v.toString(16).padStart(2,'0')).join(''); };
export async function accentOf(src) {
  try {
    const blob = typeof src === 'string' ? await (await fetch(src)).blob() : src, bm = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(bm,0,0,64,64); const d = x.getImageData(0,0,64,64).data, B = Array.from({length:18}, () => ({w:0,sx:0,sy:0}));
    for (let i = 0; i < d.length; i += 4) { if (d[i+3] < 128) continue; const [h,s,l] = hsl(d[i],d[i+1],d[i+2]); if (s < .25 || l < .15 || l > .9) continue; const w = s * (1 - Math.abs(2*l - 1)), b = B[Math.floor(h/20) % 18], a = h * Math.PI / 180; b.w += w; b.sx += Math.cos(a) * w; b.sy += Math.sin(a) * w; }
    const t = B.reduce((m,b) => b.w > m.w ? b : m, B[0]); if (t.w < 1) return '';
    let h = Math.atan2(t.sy,t.sx) * 180 / Math.PI; if (h < 0) h += 360; return hex(h,.78,.56);
  } catch { return ''; }
}
