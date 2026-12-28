// Frully družina: SVG likovi sa odvojenim delovima (ruke, noge, oči, kapci) da mogu da se animiraju.
let n = 0;

export const SKIN = {
  jabuka:  { l: '#d3f07c', m: '#a2d23f', d: '#5f9a1c', deep: '#3f7414' },
  kajsija: { l: '#ffc07a', m: '#fb9234', d: '#d9600f', deep: '#b84a0a' },
  sljiva:  { l: '#d4aefc', m: '#a469ea', d: '#6a30bd', deep: '#4f1f98' },
};
const WEAR = {
  jabuka:  { l: '#9a4fe0', m: '#7429bd', d: '#4c1486', pants: '#26222e', sock: '#26222e', shoe: '#7a30c4' },
  kajsija: { l: '#3f86ea', m: '#1f5fc9', d: '#123d8c', pants: '#f08a30', sock: '#ffffff', shoe: '#22252e' },
  sljiva:  { l: '#3d4f93', m: '#26356f', d: '#151f49', pants: '#9a5fe2', sock: '#ffffff', shoe: '#2f6fe0' },
};

const HEAD = {
  jabuka:  'M220 88C190 52 84 54 68 154C54 252 142 362 220 360C298 362 386 252 372 154C356 54 250 52 220 88Z',
  kajsija: 'M218 50C128 42 70 112 70 202C70 296 136 364 220 364C304 364 370 296 370 202C370 112 312 42 218 50Z',
  sljiva:  'M220 38C138 38 90 112 90 200C90 300 148 368 222 368C296 368 350 298 350 200C350 112 302 38 220 38Z',
};

export const EYES = {
  jabuka:  [[222, 184, 54, 0.24]],
  kajsija: [[172, 142, 38, 0], [262, 134, 38, 0], [222, 212, 37, 0]],
  sljiva:  [[222, 166, 58, 0]],
};

const MOUTH = {
  jabuka:  'M148 262C190 282 252 280 298 252C298 308 268 336 226 336C184 336 152 308 148 262Z',
  kajsija: 'M160 264C196 280 246 280 284 260C282 316 256 342 222 342C188 342 162 316 160 264Z',
  sljiva:  'M154 250C194 270 250 270 290 246C290 312 262 342 224 342C186 342 156 308 154 250Z',
};
const TEETH = {
  jabuka:  [[182, 262, 26, 26], [238, 262, 24, 24]],
  kajsija: [[186, 264, 22, 22], [236, 264, 24, 24]],
  sljiva:  [[178, 252, 26, 26], [240, 252, 24, 24]],
};

// Položaj kape, krune i drške naočara na svakoj glavi (za igru sa oblačenjem)
const KAPA = { jabuka: '', kajsija: 'translate(0 -52)', sljiva: 'translate(15 -26) scale(.93)' };
const KRUNA = { jabuka: 'translate(0 8)', kajsija: 'translate(0 -10)', sljiva: 'translate(0 -8)' };
const NOSAC = { jabuka: 'M66 172L166 182M278 182L374 172', kajsija: 'M84 134L130 140M304 132L352 134M190 172L200 186M246 166L238 182', sljiva: 'M92 158L162 164M282 164L348 158' };

function hand(x, y, rot, s, pose) {
  const f = pose === 'mir'
    ? '<path d="M-7 -8L-17 -40M7 -8L15 -42"/>'
    : '<path d="M-10 -6L-19 -31M1 -8L1 -37M12 -6L20 -30"/>';
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><g fill="none" stroke="${s.d}" stroke-width="19" stroke-linecap="round">${f}<path d="M12 6L29 -6"/></g>
  <g fill="none" stroke="${s.m}" stroke-width="15" stroke-linecap="round">${f}<path d="M12 6L29 -6"/></g><circle r="20" fill="${s.m}"/><circle cx="-5" cy="-5" r="10" fill="${s.l}" opacity=".45"/></g>`;
}

function arm(cls, d, hx, hy, rot, s, w, bare, pose, ox, oy, uz = '') {
  const c = bare ? s : w;
  const wd = bare ? 24 : 44;
  return `<g class="${cls}" style="transform-origin:${ox}px ${oy}px"><path d="${d}" fill="none" stroke="${c.d}" stroke-width="${wd + 5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.m}" stroke-width="${wd}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.l}" stroke-width="${wd * .3}" stroke-linecap="round" opacity=".4" transform="translate(-5 -7)"/>${uz && `<g transform="translate(${hx} ${hy}) rotate(${pose === 'dole' ? 14 : 8})">${uz}</g>`}${hand(hx, hy, rot, s, pose === 'dole' ? 'mase' : pose)}</g>`;
}

function leg(cls, x, k, s, w, bare, uz) {
  if (bare) return `<g class="${cls}" style="transform-origin:${x}px 350px"><path d="M${x} 350V430" stroke="${s.d}" stroke-width="26" stroke-linecap="round"/><path d="M${x} 350V430" stroke="${s.m}" stroke-width="20" stroke-linecap="round"/><ellipse cx="${x + (x < 220 ? -8 : 8)}" cy="440" rx="28" ry="15" fill="${s.d}"/></g>`;
  const o = x < 220 ? -1 : 1;
  const stripes = k === 'sljiva' ? `<path d="M${x - 19} 556H${x + 19}M${x - 19} 572H${x + 19}" stroke="#2f6fe0" stroke-width="7"/>` : '';
  return `<g class="${cls}" style="transform-origin:${x}px 480px"><path d="M${x} 480V560" stroke="${w.pants}" stroke-width="42" stroke-linecap="round"/><path d="M${x} 545V590" stroke="${w.sock}" stroke-width="38"/>${stripes}
  <path d="M${x - 24 * o} 616V588C${x - 24 * o} 574 ${x + 22 * o} 570 ${x + 26 * o} 588C${x + 52 * o} 590 ${x + 58 * o} 602 ${x + 58 * o} 616Z" fill="${w.shoe}"/><path d="M${x - 27 * o} 612H${x + 60 * o}V620Q${x + 60 * o} 630 ${x + 50 * o} 630H${x - 27 * o}Z" fill="#fff"/><path d="M${x + 6 * o} 580L${x + 20 * o} 594M${x + 18 * o} 578L${x + 32 * o} 592" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${uz ? `<g transform="translate(${x} 0) scale(${o} 1)">${uz}</g>` : ''}</g>`;
}

function stem(k, bare) {
  const y = { jabuka: bare ? 82 : 34, kajsija: 46, sljiva: 40 }[k];
  const calyx = k === 'sljiva'
    ? `<g fill="#6a30bd">${[-70, -35, 0, 35, 70].map(a => `<ellipse cx="0" cy="24" rx="13" ry="28" transform="translate(220 44) rotate(${a})"/>`).join('')}</g><circle cx="220" cy="46" r="17" fill="#7d42d2"/>` : '';
  return `${calyx}<path d="M218 ${y + 14}C218 ${y - 14} 224 ${y - 34} 244 ${y - 52}" fill="none" stroke="#6e3714" stroke-width="25" stroke-linecap="round"/><path d="M216 ${y + 10}C216 ${y - 14} 222 ${y - 34} 240 ${y - 52}" fill="none" stroke="#a65a26" stroke-width="15" stroke-linecap="round"/>
  <g class="list" style="transform-origin:216px ${y - 6}px"><path d="M214 ${y - 6}C190 ${y - 62} 134 ${y - 66} 104 ${y - 46}C120 ${y - 4} 170 ${y + 16} 214 ${y - 6}Z" fill="#59b332"/><path d="M214 ${y - 6}C184 ${y - 30} 140 ${y - 44} 104 ${y - 46}C134 ${y - 66} 190 ${y - 62} 214 ${y - 6}Z" fill="#82d24e"/></g>`;
}

const headphones = (c, cd, x1, x2, top) => ({
  band: `<path d="M${x1} 200C${x1 - 8} ${top - 30} ${x2 + 8} ${top - 30} ${x2} 200" fill="none" stroke="${cd}" stroke-width="26"/><path d="M${x1} 200C${x1 - 8} ${top - 32} ${x2 + 8} ${top - 32} ${x2} 200" fill="none" stroke="${c}" stroke-width="14"/>`,
  cups: [x1, x2].map((x, i) => `<ellipse cx="${x + (i ? -6 : 6)}" cy="212" rx="25" ry="49" fill="#10204e"/><ellipse cx="${x + (i ? 7 : -7)}" cy="212" rx="25" ry="46" fill="${cd}"/><ellipse cx="${x + (i ? 11 : -11)}" cy="209" rx="19" ry="38" fill="${c}"/><ellipse cx="${x + (i ? 13 : -13)}" cy="196" rx="8" ry="14" fill="#fff" opacity=".3"/>`).join(''),
});

/**
 * @param {'jabuka'|'kajsija'|'sljiva'} k
 * @param {{pose?:'mase'|'gura'|'mir'|'stoji', bare?:boolean, monokl?:boolean, glava?:'kapa'|'slusalice'|'kruna'|'nista', naocare?:'okvir'|'tamne', boje?:object, cls?:string, attrs?:string}} o
 */
export function monster(k, o = {}) {
  const id = 'm' + (++n);
  const s = o.koza || SKIN[k], dod = o.dod || {}, w = o.boje ? { ...WEAR[k], ...o.boje } : WEAR[k], bare = !!o.bare, naGlavi = o.glava || (bare ? '' : k === 'jabuka' ? 'kapa' : 'slusalice');
  const pose = o.pose || 'mase';

  const eyes = EYES[k].map(([x, y, r, lid], i) => `
    <g class="oko" data-x="${x}" data-y="${y}" data-r="${r}">
      <clipPath id="${id}e${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
      <circle cx="${x}" cy="${y + 4}" r="${r + 4}" fill="${s.deep}" opacity=".45"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}w)"/>
      <g class="zenica"><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#120d16"/><circle cx="${x + r * .17}" cy="${y - r * .19}" r="${r * .15}" fill="#fff"/><circle cx="${x - r * .17}" cy="${y + r * .18}" r="${r * .07}" fill="#fff" opacity=".7"/></g>
      <g clip-path="url(#${id}e${i})"><g class="kapak" style="--r:${r * 2 + 4}px;--l:${lid}"><rect x="${x - r - 4}" y="${y - r * 3 - 6}" width="${r * 2 + 8}" height="${r * 2 + 6}" fill="${s.m}"/><path d="M${x - r - 4} ${y - r}H${x + r + 4}" stroke="${s.d}" stroke-width="8"/></g></g>
    </g>`).join('');

  const spots = {
    jabuka: `<g fill="${s.deep}" opacity=".8"><ellipse cx="112" cy="196" rx="11" ry="9"/><ellipse cx="136" cy="176" rx="8" ry="7"/><ellipse cx="134" cy="210" rx="8" ry="7"/><ellipse cx="318" cy="262" rx="9" ry="8"/><ellipse cx="334" cy="238" rx="7" ry="6"/></g>`,
    kajsija: `<path d="M292 66C346 104 366 178 346 244" fill="none" stroke="${s.d}" stroke-width="7" stroke-linecap="round" opacity=".75"/><g fill="#d9480f" opacity=".7"><ellipse cx="316" cy="284" rx="10" ry="7" transform="rotate(-45 316 284)"/><ellipse cx="338" cy="258" rx="8" ry="6" transform="rotate(-50 338 258)"/><ellipse cx="294" cy="308" rx="8" ry="6" transform="rotate(-35 294 308)"/></g>`,
    sljiva: `<g fill="${s.d}" opacity=".7"><ellipse cx="122" cy="226" rx="8" ry="13" transform="rotate(12 122 226)"/><ellipse cx="136" cy="256" rx="6" ry="9"/><ellipse cx="318" cy="240" rx="8" ry="13" transform="rotate(-14 318 240)"/><ellipse cx="308" cy="272" rx="5" ry="8"/></g>`,
  }[k];

  const hp = naGlavi !== 'slusalice' ? null : k === 'jabuka' ? headphones('#9a4fe0', '#4c1486', 72, 368, 44) : k === 'kajsija' ? headphones('#2f7be8', '#174a9e', 64, 376, 34) : headphones('#4a8cf0', '#1d3f8c', 84, 356, 18);
  const cap = naGlavi === 'kapa' ? `<g transform="${KAPA[k]}">
    <path d="M334 134C380 116 424 132 436 170C404 186 362 178 336 160Z" fill="${w.d}"/>
    <path d="M334 134C380 112 420 128 434 162C402 172 364 164 336 150Z" fill="${w.m}"/>
    <path d="M66 162C56 56 150 12 232 18C322 24 380 84 374 162C300 112 144 108 66 162Z" fill="url(#${id}h)"/>
    <path d="M66 162C144 108 300 112 374 162L373 146C300 96 144 92 65 146Z" fill="${w.d}"/>
    <path d="M190 118C192 76 262 74 270 120C244 112 216 112 190 118Z" fill="${s.d}"/><path d="M190 118C216 108 246 108 270 120L271 132C246 120 214 119 189 130Z" fill="${w.m}"/>
    <path d="M112 92C128 58 160 42 188 38" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".28"/></g>` : '';
  const kruna = naGlavi === 'kruna' ? `<g transform="${KRUNA[k]}"><path d="M118 100L104 6L162 56L220 -18L278 56L336 6L322 100Q220 74 118 100Z" fill="#f8da48"/><path d="M118 100Q220 74 322 100L325 80Q220 54 115 80Z" fill="#dcb51e"/><g fill="#dd552b"><circle cx="104" cy="6" r="11"/><circle cx="220" cy="-18" r="12"/><circle cx="336" cy="6" r="11"/></g></g>` : '';
  const okv = o.naocare && EYES[k].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${o.naocare === 'tamne' ? '#16131d' : 'none'}" stroke="${o.naocare === 'tamne' ? '#16131d' : '#dd552b'}" stroke-width="12"/>${o.naocare === 'tamne' ? `<path d="M${x - r * .5} ${y + r * .1}L${x} ${y - r * .55}" stroke="#fff" stroke-width="9" opacity=".5"/>` : ''}`).join('');
  const naocare = okv ? `<path d="${NOSAC[k]}" fill="none" stroke="${o.naocare === 'tamne' ? '#16131d' : '#dd552b'}" stroke-width="12"/>${okv}` : '';

  const hoodie = bare ? '' : `
    <ellipse cx="220" cy="352" rx="92" ry="32" fill="${w.d}"/>
    <path d="M150 350C122 392 122 452 134 496C188 516 252 516 306 496C318 452 318 392 290 350Z" fill="url(#${id}h)"/>
    <path d="M134 484C188 504 252 504 306 484V500C252 520 188 520 134 500Z" fill="${w.d}"/>
    <path d="M176 446H264L280 488C240 498 200 498 160 488Z" fill="${w.d}" opacity=".5"/>
    ${dod.sara ? `<clipPath id="${id}d"><path d="M150 350C122 392 122 452 134 496C188 516 252 516 306 496C318 452 318 392 290 350Z"/></clipPath><g clip-path="url(#${id}d)">${dod.sara}</g>` : ''}<path d="M196 372V412M244 372V412" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;

  const sh = bare ? [96, 250, 344, 250] : [160, 388, 280, 388];
  let armL, armR;
  if (bare) {
    armL = arm('ruka-l', 'M92 244Q50 226 44 180', 42, 166, -8, s, w, true, 'mase', sh[0], sh[1]);
    armR = arm('ruka-d', 'M348 250Q390 270 402 310', 404, 322, 160, s, w, true, 'mase', sh[2], sh[3]);
  } else if (pose === 'gura') {
    armL = arm('ruka-l', 'M160 392Q104 396 62 384', 40, 380, -80, s, w, false, 'mase', sh[0], sh[1]);
    armR = arm('ruka-d', 'M270 420Q170 450 66 436', 42, 432, -84, s, w, false, 'mase', sh[2], sh[3]);
  } else {
    armL = arm('ruka-l', 'M160 392Q110 414 92 462', 86, 480, 200, s, w, false, 'mase', sh[0], sh[1]);
    armR = pose === 'stoji'
      ? arm('ruka-d', 'M280 392Q330 414 348 462', 354, 480, 164, s, w, false, 'dole', sh[2], sh[3], dod.ruka)
      : arm('ruka-d', 'M280 394Q352 412 374 346', 380, 324, 10, s, w, false, k === 'sljiva' && !dod.ruka ? 'mir' : 'mase', sh[2], sh[3], dod.ruka);
  }

  const mon = o.monokl ? `<circle cx="222" cy="166" r="66" fill="none" stroke="#17131d" stroke-width="12"/><path d="M156 160L96 146" stroke="#17131d" stroke-width="10"/><path d="M288 160L330 152" stroke="#17131d" stroke-width="10"/><path d="M330 154C340 190 322 214 334 250C338 268 328 282 330 296" fill="none" stroke="#17131d" stroke-width="7" stroke-dasharray="9 5"/>` : '';

  return `<svg class="cudo ${k} ${o.cls || ''}" ${o.attrs || ''} viewBox="${o.vb || (bare ? '0 -40 440 500' : '0 -48 440 682')}" aria-hidden="true">
  <defs>
    <radialGradient id="${id}s" cx=".36" cy=".26" r=".82"><stop offset="0" stop-color="${s.l}"/><stop offset=".42" stop-color="${s.m}"/><stop offset="1" stop-color="${s.d}"/></radialGradient>
    <radialGradient id="${id}h" cx=".34" cy=".2" r=".95"><stop offset="0" stop-color="${w.l}"/><stop offset=".5" stop-color="${w.m}"/><stop offset="1" stop-color="${w.d}"/></radialGradient>
    <radialGradient id="${id}w" cx=".4" cy=".34" r=".72"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#cfd3e6"/></radialGradient>
    <clipPath id="${id}m"><path d="${MOUTH[k]}"/></clipPath>
  </defs>
  <g class="telo">
    ${dod.iza || ''}${leg('noga-l', 186, k, s, w, bare, dod.cipele)}${leg('noga-d', 254, k, s, w, bare, dod.cipele)}
    ${pose === 'gura' ? armR : ''}${hoodie}${bare ? armR : ''}
    <g class="glava" style="transform-origin:220px 356px">
      ${hp ? hp.band : ''}
      <path d="${HEAD[k]}" fill="url(#${id}s)"/>
      <path d="${HEAD[k]}" fill="none" stroke="${s.l}" stroke-width="5" opacity=".28"/>
      ${spots}${cap}${dod.bezPeteljke ? '' : stem(k, bare || (k === 'jabuka' && naGlavi !== 'kapa'))}${hp ? hp.cups : ''}${kruna}${dod.glava ? `<g transform="${KRUNA[k]}">${dod.glava}</g>` : ''}
      ${dod.ociIspod || ''}${eyes}${naocare}${dod.oci || ''}${mon}
      <g class="usta" style="transform-origin:222px 268px"><path d="${MOUTH[k]}" fill="#2b0d1a"/><g clip-path="url(#${id}m)"><ellipse cx="226" cy="338" rx="46" ry="34" fill="#ea4f8b"/><ellipse cx="216" cy="326" rx="20" ry="9" fill="#ff8db7" opacity=".7"/>${TEETH[k].map(([x, y, a, b]) => `<rect x="${x}" y="${y - 4}" width="${a}" height="${b + 4}" rx="9" fill="#fff"/>`).join('')}</g></g>${dod.lice || ''}${dod.preko || ''}
    </g>${dod.vrat || ''}
    ${armL}${bare || pose === 'gura' ? '' : armR}
  </g></svg>`;
}

// Ravne voćkice sa očima, kao na Frully objavama
export function vocka(k, body, leaf = body) {
  const S = {
    jabuka: `<path d="M50 30C40 18 12 22 11 50C10 76 32 96 50 92C68 96 90 76 89 50C88 22 60 18 50 30Z" fill="${body}"/><path d="M50 31C50 22 53 15 58 11" stroke="${leaf}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 20C44 5 30 3 22 5C26 17 37 24 50 20Z" fill="${leaf}"/>`,
    kajsija: `<circle cx="50" cy="59" r="37" fill="${body}"/><path d="M50 26C49 18 51 11 55 7" stroke="${leaf}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M53 20C60 6 76 6 85 12C77 23 65 27 53 20Z" fill="${leaf}"/>`,
    sljiva: `<ellipse cx="50" cy="60" rx="31" ry="37" fill="${body}"/><path d="M50 26C49 18 51 11 55 7" stroke="${leaf}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M53 20C60 6 76 6 85 12C77 23 65 27 53 20Z" fill="${leaf}"/>`,
  };
  return S[k];
}
const OCI = { jabuka: [[50, 57, 17]], kajsija: [[52, 42, 11], [37, 62, 11], [64, 66, 11]], sljiva: [[52, 57, 16]] };
export const okice = k => OCI[k].map(([x, y, r]) => `<g class="oko" data-x="${x}" data-y="${y}" data-r="${r}"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g class="zenica"><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#111"/><circle cx="${x + r * .15}" cy="${y - r * .15}" r="${r * .14}" fill="#fff"/></g></g>`).join('');
export const ikona = (k, body, leaf) => `<svg class="ikona" viewBox="0 0 100 100" aria-hidden="true">${vocka(k, body, leaf)}${okice(k)}</svg>`;
