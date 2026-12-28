// Zajednički crteži za igre: rolnica kao iks, presek rolnice kao oks, kocka šećera, i pretvaranje SVG lika u sliku za canvas.
import { moje, VB } from '../garderoba.js?v=261228020059';

const stap = r => `<g transform="rotate(${r} 50 50)"><rect x="4" y="38" width="92" height="24" rx="11" fill="#43182f"/><rect x="7" y="41" width="86" height="18" rx="9" fill="#8a3647"/><path d="M16 46H80" stroke="#b8606c" stroke-width="4" stroke-linecap="round"/><ellipse cx="91" cy="50" rx="6.5" ry="11" fill="#43182f"/><ellipse cx="91" cy="50" rx="4" ry="8" fill="#5a2a18"/><circle cx="91" cy="47" r="2" fill="#e2b45c"/><circle cx="90.500" cy="53" r="1.700" fill="#e2b45c"/></g>`;
export const iksSvg = `<svg viewBox="0 0 100 100" aria-hidden="true">${stap(45)}${stap(-45)}</svg>`;
const spirala = (() => { let d = ''; for (let i = 0; i <= 70; i++) { const a = i / 70 * Math.PI * 4.6, r = 7 + i / 70 * 31; d += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return d; })();
const mrve = [[0, 15], [50, 17], [110, 20], [165, 22], [220, 24], [275, 26], [325, 28], [20, 30], [75, 31]].map(([a, r], i) => `<circle cx="${(50 + r * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(50 + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${3 + i % 3}" fill="${['#a4d05f', '#e2b45c', '#7fae35'][i % 3]}"/>`).join('');
export const oksSvg = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#7d3411"/><circle cx="50" cy="50" r="40" fill="#f0c98a"/>${mrve}<path d="${spirala}" fill="none" stroke="#7d3411" stroke-width="10" stroke-linecap="round"/><path d="${spirala}" fill="none" stroke="#c9601f" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="41" fill="none" stroke="#c9601f" stroke-width="6"/></svg>`;
export const kockaSvg = (x, y, a = 75) => `<g transform="translate(${x} ${y}) scale(${a / 75})"><path d="M2 14L14 2H73V61L61 73H2Z" fill="#c8d2e8"/><path d="M2 14H61V73H2Z" fill="#fff"/><path d="M2 14L14 2H73L61 14Z" fill="#eef2fa"/><g fill="#d5ddee"><rect x="12" y="26" width="6" height="6"/><rect x="38" y="22" width="5" height="5"/><rect x="24" y="44" width="6" height="6"/><rect x="47" y="52" width="5" height="5"/><rect x="11" y="59" width="4" height="4"/></g></g>`;

export function uSliku(svg, w, h) {
  return new Promise((ok, ne) => {
    const s = svg.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}"`);
    const u = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })), i = new Image();
    i.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
    i.onerror = () => { URL.revokeObjectURL(u); ne(new Error('slika')); }; i.src = u;
  });
}
export const uSlikuFajl = src => new Promise((ok, ne) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ne; i.src = src; });

// Lik rastavljen na telo, ruke i noge, da u trci svaki deo može da se okreće
export async function delovi(vis) {
  const h = vis * VB[3] / 682, izvor = moje({ pose: 'stoji' }).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), w = h * VB[2] / VB[3], imena = ['noga-l', 'noga-d', 'ruka-l', 'ruka-d'];
  const isecak = sta => {
    const s = new DOMParser().parseFromString(izvor, 'image/svg+xml').documentElement, t = s.querySelector('.telo');
    [...t.children].forEach(c => { const ime = c.getAttribute('class'); if (sta === 'telo' ? imena.includes(ime) : ime !== sta) c.remove(); });
    return uSliku(new XMLSerializer().serializeToString(s).replace(' xmlns="http://www.w3.org/2000/svg"', ''), w, h);
  };
  const r = await Promise.all(['telo', ...imena].map(isecak));
  return { w, h, telo: r[0], nogaL: r[1], nogaD: r[2], rukaL: r[3], rukaD: r[4] };
}
