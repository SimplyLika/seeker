'use strict';

/* ---------- Categories (edit here to change what each one asks) ---------- */
const BOOK_G = ['Fantasy','Romance','Mystery','Thriller','Sci-fi','Literary','Historical','Horror','Non-fiction','Memoir','Poetry','Graphic novel','Young adult','Self-help','Other'];
const SCREEN_G = ['Action','Adventure','Animation','Comedy','Crime','Documentary','Drama','Fantasy','Horror','Musical','Mystery','Romance','Sci-fi','Thriller','Reality','Other'];
const GAME_G = ['Adventure','Action','RPG','Puzzle','Simulation','Cozy','Strategy','Platformer','Shooter','Sports','Party','Rhythm','Other'];
const MUSIC_G = ['Pop','K-pop','R&B','Hip-hop','Rock','Indie','Electronic','Jazz','Classical','Folk','Country','Soundtrack','Other'];

const f = (key, label, type = 'text', opts) => ({ key, label, type, opts });
const CATS = {
  books:    { name:'Books', one:'Book', color:'--butter', shape:'book', stages:['Wishlist','Reading','Finished','Dropped'], rate:['⭐','Your rating'],
              fields:[f('author','Author'), f('genre','Genre','select',BOOK_G), f('pages','Total pages','number'), f('format','Format','select',['Paperback','Hardcover','E-book','Audiobook']), f('quote','Favourite quote','area'), f('review','Review','area')] },
  movies:   { name:'Movies', one:'Movie', color:'--pink', shape:'popcorn', stages:['Wishlist','Watched'], rate:['⭐','Your rating'],
              fields:[f('genre','Genre','select',SCREEN_G), f('review','Review','area'), f('where','Where','select',['Cinema','Home','Other']), f('who','Who with'), f('rewatch','Rewatch?','yn')] },
  tv:       { name:'TV series', one:'TV season', color:'--sky', shape:'tv', stages:['Wishlist','Watching','Finished','Dropped'], rate:['⭐','Your rating'],
              fields:[f('season','Season number','number'), f('genre','Genre','select',SCREEN_G), f('review','Review','area'), f('platform','Platform'), f('rewatch','Rewatch?','yn')] },
  games:    { name:'Games', one:'Game', color:'--sage', shape:'pad', stages:['Wishlist','Playing','Finished','Dropped'], rate:['⭐','Your rating'],
              fields:[f('genre','Genre','select',GAME_G), f('review','Review','area'), f('platform','Platform')] },
  crafts:   { name:'Crafts', one:'Craft', color:'--peach', shape:'yarn', stages:['Wishlist','Making','Finished','Paused'], rate:['🩷','How happy are you with it?'], captions:true,
              fields:[f('caption','Short caption','area'), f('taken','How long it took')] },
  cooking:  { name:'Cooking', one:'Dish', color:'--peach', shape:'pot', stages:['Wishlist','Cooked'], rate:['🩷','How delicious was it?'],
              fields:[f('caption','Short caption','area'), f('ingredients','Ingredients','area'), f('difficulty','Difficulty','select',['Easy','Medium','Hard']), f('again','Cook again?','yn')] },
  workouts: { name:'Workouts', one:'Workout', color:'--sage', shape:'bell', stages:['Done'], rate:['🔥','How hard was it to finish?'],
              fields:[f('caption','Short caption','area'), f('sport','Sport'), f('minutes','Duration (minutes)','number'), f('km','Distance (km)','number'), f('who','Who with')] },
  music:    { name:'Music', one:'Song', color:'--lilac', shape:'note', stages:['Listened'], rate:['⭐','Your rating'],
              fields:[f('artist','Artist'), f('album','Album'), f('genre','Genre','select',MUSIC_G), f('review','Review','area')] },
  outings:  { name:'Outings', one:'Outing', color:'--pink', shape:'ticket', stages:['Wishlist','Done'], rate:['🩷','How much did you enjoy it?'],
              fields:[f('caption','Short caption'), f('type','Type','select',['Hangout','Concert','Travel','Other']), f('place','Place'), f('who','Who with')] },
};
const VIBES = ['🥰','🥹','😂','😌','🤩','😭','😴','🤯','😎','🫠','✨','🌧️','☀️','🌙','🌸','🍂','🔥','💪','🎉','🫶','🍵','🧶','👻','💔'];
const isEmoji = c => /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u.test(c);
const emojisIn = text => [...new Intl.Segmenter().segment(String(text))].map(x => x.segment).filter(isEmoji);
const DONE = ['Finished','Watched','Cooked','Done','Listened'];
const DOING = ['Reading','Watching','Playing','Making'];

/* ---------- Helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
const monday = d => addDays(d, -((d.getDay()+6)%7));
const nice = (d, o = { day:'numeric', month:'short' }) => d.toLocaleDateString('en-GB', o);
const shortDate = s => { const d = parse(s); return nice(d, d.getFullYear() === new Date().getFullYear() ? { day:'numeric', month:'short' } : { day:'numeric', month:'short', year:'numeric' }); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2200); }

const FACES = {
  smile: '<circle cx="40" cy="52" r="4.5"/><circle cx="60" cy="52" r="4.5"/><path d="M43 62q7 8 14 0" fill="none" stroke="#2A2140" stroke-width="3.5" stroke-linecap="round"/>',
  joy:   '<path d="M34 54q6-9 12 0M54 54q6-9 12 0" fill="none" stroke="#2A2140" stroke-width="4" stroke-linecap="round"/><path d="M41 61q9 15 18 0z"/>',
  wink:  '<circle cx="40" cy="52" r="4.5"/><path d="M54 52q6-6 12 0" fill="none" stroke="#2A2140" stroke-width="4" stroke-linecap="round"/><path d="M43 62q7 9 14 0" fill="none" stroke="#2A2140" stroke-width="3.5" stroke-linecap="round"/>',
  wow:   '<circle cx="39" cy="50" r="6"/><circle cx="61" cy="50" r="6"/><circle cx="50" cy="66" r="6"/>',
};
// One little object per category. Body uses the gradient, details are white or ink.
const BODIES = {
  book:    g => `<rect x="16" y="14" width="68" height="76" rx="14" fill="${g}"/><rect x="24" y="14" width="6" height="76" fill="#fff" opacity=".55"/><path d="M62 14h12v24l-6-6-6 6z" fill="#FF7FA8"/>`,
  popcorn: g => `<g fill="#FFF3C4"><circle cx="30" cy="30" r="13"/><circle cx="50" cy="23" r="15"/><circle cx="70" cy="30" r="13"/></g><path d="M18 34h64l-9 56H27z" fill="${g}" stroke="${g}" stroke-width="6" stroke-linejoin="round"/><path d="M28 36l4 52M72 36l-4 52" stroke="#fff" stroke-width="6" opacity=".6"/>`,
  tv:      g => `<path d="M34 8l16 18L66 8" fill="none" stroke="#8C7BB0" stroke-width="4" stroke-linecap="round"/><rect x="10" y="26" width="80" height="62" rx="20" fill="${g}"/><rect x="19" y="35" width="62" height="44" rx="14" fill="#fff" opacity=".65"/>`,
  pad:     g => `<path d="M30 28h40c18 0 26 22 26 40s-16 24-26 6H30c-10 18-26 12-26-6s8-40 26-40z" fill="${g}"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M20 46v12M14 52h12"/></g><circle cx="79" cy="47" r="4" fill="#fff"/><circle cx="84" cy="58" r="4" fill="#fff"/>`,
  yarn:    g => `<path d="M76 76q10 18 20 6" fill="none" stroke="#FF9F80" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="52" r="40" fill="${g}"/><g fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"><path d="M20 32q28-8 52 4M14 48q12-6 20-4M66 78q14-8 20-22M24 76q18 12 36 8"/></g>`,
  pot:     g => `<path d="M38 20q-6-8 2-14M58 20q-6-8 2-14" fill="none" stroke="#B9A8D8" stroke-width="4" stroke-linecap="round"/><rect x="4" y="44" width="92" height="12" rx="6" fill="#8C7BB0"/><path d="M16 36h68v36q0 18-18 18H34q-18 0-18-18z" fill="${g}"/><rect x="12" y="28" width="76" height="12" rx="6" fill="#8C7BB0"/>`,
  bell:    g => `<path d="M34 34q0-26 16-26t16 26" fill="none" stroke="#8C7BB0" stroke-width="9"/><circle cx="50" cy="59" r="35" fill="${g}"/><rect x="28" y="86" width="44" height="8" rx="4" fill="#8C7BB0"/>`,
  note:    g => `<path d="M72 62V14q4 14 20 18" fill="none" stroke="#8C7BB0" stroke-width="8" stroke-linecap="round"/><ellipse cx="48" cy="62" rx="33" ry="30" fill="${g}"/>`,
  ticket:  g => `<path d="M10 24h80v20a12 12 0 0 0 0 24v18H10V68a12 12 0 0 0 0-24z" fill="${g}" stroke="${g}" stroke-width="6" stroke-linejoin="round"/><path d="M22 30v52M78 30v52" stroke="#fff" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`,
  flame:   g => `<path d="M52 6c4 20 32 30 32 56 0 20-15 32-34 32S16 82 16 62c0-14 8-24 16-30 0 10 4 15 10 16-4-18 2-32 10-42z" fill="${g}" stroke="${g}" stroke-width="4" stroke-linejoin="round"/>`,
  star:    g => `<path d="M50 6l13 24 27 5-19 20 4 28-25-12-25 12 4-28-19-20 27-5z" fill="${g}" stroke="${g}" stroke-width="10" stroke-linejoin="round"/>`,
};
/* Characters with 3D pictures (the rest are still drawn). The lilac star is used on empty screens. */
const ART3D = ['star', 'book', 'pad', 'bell', 'note', 'popcorn', 'tv', 'pot', 'ticket', 'yarn', 'flame'];
const artFile = (shape, tone, face) => `${shape}-${tone}${face}.webp`;
/* recoloured pictures, used when a character sits on a box of another colour (star on empty screens, yarn and ticket on Stats) */
const TONES = [['star', '--lilac', 'lilac-'], ['yarn', '--sky', 'blue-'], ['ticket', '--lilac', 'lilac-']];
for (const face of Object.keys(FACES)) for (const [shape, tone] of [...ART3D.map(x => [x, '']), ...TONES.map(([x,, t]) => [x, t])]) new Image().src = artFile(shape, tone, face);
function setFace(el, face) {
  if (el.tagName === 'IMG') el.src = artFile(el.dataset.shape, el.dataset.tone, face);
  else $('.face', el).innerHTML = FACES[face];
}
let gid = 0;
function blob(shape, color, face = 'smile') {
  if (ART3D.includes(shape)) { const tone = TONES.find(([x, c]) => x === shape && deeper[c] === color)?.[2] || ''; return `<img class="buddy" src="${artFile(shape, tone, face)}" data-shape="${shape}" data-tone="${tone}" alt="">`; }
  const id = 'g' + (++gid);
  return `<svg class="buddy" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>${BODIES[shape](`url(#${id})`)}<g fill="#FF6FA5" opacity=".45"><circle cx="31" cy="62" r="5"/><circle cx="69" cy="62" r="5"/></g><g class="face" fill="#2A2140">${FACES[face]}</g></svg>`;
}
let lastFace = 'smile';
function react(svg, face) {
  if (!svg) return;
  const faces = ['joy','wink','wow'];
  /* a tap always shows a different face from the one before */
  const choices = faces.filter(f => f !== lastFace);
  setFace(svg, lastFace = face || choices[Math.floor(Math.random()*choices.length)]);
  svg.classList.remove('boing'); void svg.getBoundingClientRect(); svg.classList.add('boing');
  clearTimeout(svg.reset); svg.reset = setTimeout(() => setFace(svg, 'smile'), 1400);
}
function celebrate(message, shape = 'star') {
  $('.party')?.remove();
  const box = document.createElement('div'); box.className = 'party';
  const bits = ['✨','💖','⭐','🌸','🎉','💫'];
  box.innerHTML = [...Array(36)].map((_,i) => {
    const a = Math.random()*Math.PI*2, r = 90 + Math.random()*220;
    return `<i style="--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;--d:${Math.random()*.15}s;--s:${14+Math.random()*18}px">${bits[i%bits.length]}</i>`;
  }).join('') + `<div class="cheer">${blob(shape, deeper['--butter'], 'joy')}<b>${esc(message)}</b></div>`;
  document.body.append(box);
  setTimeout(() => box.remove(), 2200);
}
/* calendar dots: the box colour, nudged where two categories share one, so each can be told apart */
const DOT = { outings:'#C97FDB', cooking:'#F9746A', workouts:'#4FBF95' };
const dot = k => DOT[k] || deeper[CATS[k].color];
const deeper = { '--butter':'#F6BE2C','--pink':'#EE8FC0','--sky':'#7FB8EC','--sage':'#9CCB62','--peach':'#FF9F66','--lilac':'#A58BEA' };

const warm = { '#F6BE2C':'#FF9E7D', '#EE8FC0':'#B99BF5', '#7FB8EC':'#B69CF2', '#9CCB62':'#5CCBC0', '#FF9F66':'#F77FB0', '#A58BEA':'#F49AC8' };
const barFill = c => `linear-gradient(90deg,${warm[c]},${c})`;

const TEXT = { books:'#8A5A00', movies:'#B8327A', tv:'#2668B8', games:'#4A7A12', crafts:'#B85412', cooking:'#C23B3B', workouts:'#0F7F72', music:'#6B45C6', outings:'#8E35A8' };

/* ---------- Appearance ---------- */
const THEMES = { light:'Light', dark:'Dark', auto:'Match phone' };
const phoneDark = matchMedia('(prefers-color-scheme: dark)');
let theme = 'light';
try { theme = THEMES[localStorage.getItem('seeker-theme')] ? localStorage.getItem('seeker-theme') : 'light'; } catch {}
const isDark = () => theme === 'dark' || (theme === 'auto' && phoneDark.matches);
function applyTheme() {
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = isDark() ? '#171324' : '#FFF8EC';
}
phoneDark.addEventListener('change', applyTheme);
applyTheme();
const TEXT_DARK = { books:'#FFD675', movies:'#FF9DCB', tv:'#8EC5FF', games:'#B6E57A', crafts:'#FFB07A', cooking:'#FF9C9C', workouts:'#6FE0CF', music:'#C4A8FF', outings:'#E5A0F5' };
const textFor = k => (isDark() ? TEXT_DARK : TEXT)[k];

/* ---------- Storage: everything stays on this device ---------- */
let db;
const openDB = () => new Promise((ok, no) => {
  const r = indexedDB.open('seeker', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('entries', { keyPath:'id' }); r.result.createObjectStore('meta'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const tx = (store, mode, fn) => new Promise((ok, no) => {
  const t = db.transaction(store, mode); const req = fn(t.objectStore(store));
  t.oncomplete = () => ok(req && req.result); t.onerror = t.onabort = () => no(t.error);
});
let entries = [], goals = [], userName = '', lastBackup = 0;
async function reload() {
  entries = (await tx('entries','readonly', s => s.getAll())).sort((a,b) => b.date.localeCompare(a.date) || b.created - a.created);
  for (const e of entries) if (e.notes) {
    const key = CATS[e.cat].fields.some(x => x.key === 'review') ? 'review' : 'caption';
    e[key] = [e[key], e.notes].filter(Boolean).join('\n'); delete e.notes;
  }
  goals = (await tx('meta','readonly', s => s.get('goals'))) || [];
  userName = (await tx('meta','readonly', s => s.get('name'))) || '';
  lastBackup = (await tx('meta','readonly', s => s.get('lastBackup'))) || 0;
}

/* ---------- Shared bits ---------- */
const cover = e => e.photos?.[0]?.data;
const thumb = e => cover(e) ? `<img class="thumb" src="${esc(cover(e))}" alt="">`
  : `<span class="thumb" style="background:var(${CATS[e.cat].color})">${blob(CATS[e.cat].shape, deeper[CATS[e.cat].color])}</span>`;
const title = e => e.cat === 'tv' && e.season ? `${e.title} · S${e.season}` : e.title;
const marks = e => e.rating ? CATS[e.cat].rate[0].repeat(e.rating) : '';
const card = e => `<button class="card" data-entry="${esc(e.id)}">${thumb(e)}<div><div class="t">${e.fav ? '💝 ' : ''}${esc(title(e))}</div><div class="m">${esc(CATS[e.cat].one)} · ${esc(e.stage)} · ${shortDate(e.date)}</div><div class="m">${marks(e)} ${esc((e.vibes||[]).join(''))}</div></div></button>`;
function entryBody(e) {
  const photos = (e.photos||[]).map(p => `<img class="big" src="${esc(p.data)}" alt="">${p.caption ? `<div class="sub">${esc(p.caption)}</div>` : ''}`).join('');
  const rows = [...CATS[e.cat].fields.filter(x => x.key !== 'season')].filter(x => e[x.key])
    .map(x => `<div class="kv"><small>${x.label}</small>${esc(e[x.key])}</div>`).join('');
  return photos + rows;
}
const doneStage = cat => CATS[cat].stages.find(s => DONE.includes(s));
const favLabel = e => e.fav ? '💝 Favourite' : '🤍 Favourite';
const expandable = e => `<div class="entry ${state.open === e.id ? 'open' : ''}">${card(e)}
  <div class="details">${entryBody(e)}
    <div class="actions">${DONE.includes(e.stage) ? '' : `<button class="chip on" data-done="${esc(e.id)}">✅ Mark as ${doneStage(e.cat).toLowerCase()}</button>`}<button class="chip ${e.fav?'on':''}" data-fav="${esc(e.id)}">${favLabel(e)}</button><button class="chip" data-edit="${esc(e.id)}">✏️ Edit</button><button class="chip" data-del="${esc(e.id)}">🗑️ Delete</button></div>
  </div></div>`;
function markDone(e, from) {
  const d = structuredClone(e); d.stage = doneStage(d.cat); d.date = iso(new Date());
  go('form', { draft: d, from });
  toast('Add a rating if you like, then Save');
}
/* Re-draw the home page without losing your place. */
function refreshList() { const y = scrollY; SCREENS[state.screen](); scrollTo(0, y); }
function wireExpand() {
  click('.entry > .card', el => {
    const box = el.parentElement, opening = !box.classList.contains('open');
    $$('.entry.open', view).forEach(x => { x.classList.remove('open'); $('.card', x).setAttribute('aria-expanded', 'false'); });
    box.classList.toggle('open', opening);
    el.setAttribute('aria-expanded', opening);
    state.open = opening ? el.dataset.entry : null;
    if (opening) react($('.buddy', el));
  });
  const find = id => entries.find(x => x.id === id);
  click('[data-edit]', el => go('form', { draft: structuredClone(find(el.dataset.edit)), from: state.screen }));
  click('[data-done]', el => markDone(find(el.dataset.done), state.screen));
  click('[data-fav]', async el => {
    const e = find(el.dataset.fav); e.fav = !e.fav;
    await tx('entries','readwrite', s => s.put(e)); refreshList();
    if (e.fav) celebrate('A new favourite!');
  });
  click('[data-del]', async el => {
    const e = find(el.dataset.del);
    if (!confirm(`Delete "${e.title}"? This can't be undone.`)) return;
    await tx('entries','readwrite', s => s.delete(e.id)); await reload(); state.open = null; refreshList();
  });
}
function backHome(id) { const e = entries.find(x => x.id === id); if (e && DONE.includes(e.stage)) state.day = e.date; state.open = id; go('home'); $('.entry.open', view)?.scrollIntoView({ block:'center', behavior:'instant' }); }
const empty = msg => `<div class="empty">${blob('star', deeper['--lilac'])}${msg}</div>`;

/* ---------- Periods ---------- */
function period(kind, offset = 0) {
  const now = new Date(); let start, end, label;
  if (kind === 'week') { start = addDays(monday(now), offset*7); end = addDays(start, 6); label = `${nice(start)} – ${nice(end)} ${end.getFullYear()}`; }
  else if (kind === 'month') { start = new Date(now.getFullYear(), now.getMonth()+offset, 1); end = new Date(start.getFullYear(), start.getMonth()+1, 0); label = nice(start, { month:'long', year:'numeric' }); }
  else { start = new Date(now.getFullYear()+offset, 0, 1); end = new Date(start.getFullYear(), 11, 31); label = String(start.getFullYear()); }
  const a = iso(start), b = iso(end);
  return { label, items: entries.filter(e => DONE.includes(e.stage) && e.date >= a && e.date <= b) };
}
const tally = list => Object.entries(list.reduce((m, k) => (k ? (m[k] = (m[k]||0)+1) : 0, m), {})).sort((a,b) => b[1]-a[1]);
const noun = (k, n) => (n === 1 ? (k === 'tv' ? 'TV season' : CATS[k].one) : k === 'tv' ? 'TV seasons' : k === 'music' ? 'songs' : k === 'cooking' ? 'dishes' : CATS[k].name).replace(/^(?!TV)./, c => c.toLowerCase());
const topVibes = items => tally(items.flatMap(e => e.vibes || [])).slice(0,3).map(v => v[0]);
const best = items => [...items].filter(e => e.fav || (e.rating && e.cat !== 'workouts')).sort((a,b) => !!b.fav - !!a.fav || b.rating - a.rating)[0];
const goalProgress = g => ({ ...g, done: period(g.period).items.filter(e => e.cat === g.cat).length });

/* The recap picture has a 940 x 640 area for photos: pick the column count that makes them biggest. */
function collage(items) {
  const sorted = [...items].sort((a,b) => !!cover(b) - !!cover(a) || !!b.fav - !!a.fav);
  const shots = sorted.length > 48 ? sorted.slice(0,47) : sorted, more = sorted.length - shots.length;
  const n = shots.length + (more ? 1 : 0), gap = 14;
  let cols = 1, size = 0;
  for (let c = 1; c <= 8; c++) {
    const rows = Math.ceil(n/c), fit = Math.min((940 - gap*(c-1))/c, (640 - gap*(rows-1))/rows);
    if (fit > size) { size = fit; cols = c; }
  }
  return { shots, more, cols, gap, size };
}

/* ---------- Recap wording and per-category numbers ---------- */
const recapName = cat => `${userName ? userName + '’s' : 'My'} ${cat === 'all' ? 'Seeker' : { books:'book', movies:'movie', tv:'TV', games:'game', crafts:'craft', cooking:'cooking', workouts:'workout', music:'music', outings:'outing' }[cat]} recap`;
function catStats(cat, items) {
  const out = [], rated = items.filter(e => e.rating), total = key => items.reduce((n,e) => n + (Number(e[key]) || 0), 0);
  const top = key => tally(items.map(e => e[key])).slice(0,3).map(([k,n]) => `${k} (${n})`).join(', ');
  const add = (label, value) => { if (value) out.push([label, String(value)]); };
  if (rated.length) add(cat === 'workouts' ? 'Average difficulty' : 'Average rating', `${(rated.reduce((n,e) => n + e.rating, 0) / rated.length).toFixed(1)} ${CATS[cat].rate[0]}`);
  add('Top genres', top('genre'));
  if (cat === 'books') add('Pages read', total('pages'));
  if (cat === 'movies') { add('Cinema trips', items.filter(e => e.where === 'Cinema').length); add('Rewatches', items.filter(e => e.rewatch === 'Yes').length); }
  if (cat === 'tv') add('Rewatches', items.filter(e => e.rewatch === 'Yes').length);
  if (cat === 'games') add('Platforms', top('platform'));
  if (cat === 'cooking') add('Would cook again', items.filter(e => e.again === 'Yes').length);
  if (cat === 'workouts') { add('Minutes', total('minutes')); add('Kilometres', +total('km').toFixed(1)); add('Sports', top('sport')); }
  if (cat === 'music') add('Top artists', top('artist'));
  if (cat === 'outings') add('Kinds', top('type'));
  return out.slice(0,4);
}

const catSelect = (all, cat) => `<div class="pick"><select id="catpick" aria-label="Category">${[['all',{name:all}], ...Object.entries(CATS)].map(([k,c]) => `<option value="${k}" ${k===cat?'selected':''}>${c.name}</option>`).join('')}</select></div>`;

/* ---------- Screens ---------- */
const view = $('#view');
let state = { screen:'home', lib:{ cat:'all', wish:false, fav:false }, recap:{ kind:'month', offset:0, cat:'all', style:'summary' }, stats:{ kind:'year' } };
let formStart = '';
const unsaved = () => state.screen === 'form' && JSON.stringify(state.draft) !== formStart;
const mayLeave = () => !unsaved() || confirm('Leave without saving? What you typed will be lost.');
function go(screen, extra = {}) {
  if (screen === 'form') formStart = JSON.stringify(extra.draft);
  if (screen !== 'home' && !history.state) history.pushState({ seeker:1 }, '');
  Object.assign(state, { screen }, extra);
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.go === screen));
  SCREENS[screen](); scrollTo(0,0);
}
const click = (sel, fn) => $$(sel, view).forEach(el => el.onclick = () => fn(el));
/* headings are filled with a gradient, which would turn emoji into flat shapes */
const emo = html => html.replace(/(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)/gu, '<span class="emo">$&</span>');
const periodChips = cur => `<div class="chips" style="margin-top:14px">${['week','month','year'].map(k => `<button class="chip ${k===cur?'on':''}" data-kind="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div>`;

const MONTH = 30 * 864e5;
let goalsShut = false;
try { goalsShut = localStorage.getItem('seeker-goals-shut') === '1'; } catch {}
let doingShut = false;
try { doingShut = localStorage.getItem('seeker-doing-shut') === '1'; } catch {}
const backupDue = () => { const real = entries.filter(e => !e.sample); return real.length > 0 && Date.now() - (lastBackup || Math.min(...real.map(e => e.created || Date.now()))) > MONTH; };
async function removeSamples() { await tx('entries','readwrite', s => entries.filter(e => e.sample).forEach(e => s.delete(e.id))); await reload(); toast('Samples removed'); go('home'); }

const SCREENS = {
  home() {
    const today = new Date(), start = monday(today);
    const week = [...Array(7)].map((_,i) => addDays(start,i));
    const logged = new Set(entries.filter(e => DONE.includes(e.stage)).map(e => e.date));
    const doing = entries.filter(e => DOING.includes(e.stage));
    const todayKey = iso(today), picked = state.day && state.day <= todayKey ? state.day : todayKey;
    const finds = entries.filter(e => DONE.includes(e.stage) && e.date === picked);
    const dayName = nice(parse(picked), { weekday:'long' });
    const count = period('week').items.length;
    view.innerHTML = `
      <div class="head"><div><h1>Hi, ${emo(esc(userName || 'Seeker'))}!</h1><div class="sub">${nice(today, { weekday:'long', day:'numeric', month:'long' })}</div></div>
        <button class="round" id="settings" aria-label="Settings">⚙️</button></div>
      ${entries.some(e => e.sample) ? '<button class="notice" id="nosamples">Sample entries are showing. Tap to remove them.</button>' : ''}
      ${backupDue() ? '<button class="notice" id="backupnow">It has been a while. Tap to save a backup.</button>' : ''}
      <div class="week">${week.map(d => `<button class="day ${iso(d)===todayKey?'today':''} ${iso(d)===picked?'sel':''} ${logged.has(iso(d))?'has':''}" data-day="${iso(d)}" aria-pressed="${iso(d)===picked}" aria-label="${nice(d,{weekday:'long',day:'numeric',month:'long'})}" ${iso(d)>todayKey?'disabled':''}>${nice(d,{weekday:'narrow'})}<b>${d.getDate()}</b><i></i></button>`).join('')}</div>
      <div class="hero"><div><b>${count ? `${count} thing${count>1?'s':''} this week` : 'A fresh week!'}</b><div style="font-size:14px;margin-top:4px">${esc(topVibes(period('week').items).join(' ')) || 'What will you find?'}</div></div>${blob('star', deeper['--butter'])}</div>
      ${doing.length ? `<h2><button id="doingtoggle" class="fold" aria-expanded="${!doingShut}">In progress ${doingShut ? '⌄' : '⌃'}</button></h2>${doingShut ? '' : doing.map(expandable).join('')}` : ''}
      <div class="head"><h2><button id="goaltoggle" class="fold" aria-expanded="${!goalsShut}">Goals ${goalsShut ? '⌄' : '⌃'}</button></h2><button class="chip" id="goals">${goals.length ? 'Edit' : '＋ Add a goal'}</button></div>
      ${goalsShut ? '' : goals.length ? goals.map(goalProgress).map(g => `<div class="bar"><span>${CATS[g.cat].name}</span><span><i style="width:${Math.min(100, g.done/g.target*100)}%;background:${barFill(deeper[CATS[g.cat].color])}"></i></span><span>${g.done}/${g.target}</span></div><div class="sub" style="margin:-4px 0 10px">this ${g.period}</div>`).join('') : '<div class="sub">No goals yet.</div>'}
      <h2>${picked === todayKey ? "Today's" : dayName + "'s"} finds</h2>${finds.length ? finds.map(expandable).join('') : empty(picked === todayKey ? 'Nothing logged today yet.<br>Tap ＋ to add a memory.' : `Nothing logged on ${dayName}.<br>Tap ＋ to add a memory.`)}`;
    click('[data-day]', el => { state.day = el.dataset.day; state.open = null; refreshList(); });
    if ($('#doingtoggle')) $('#doingtoggle').onclick = () => { doingShut = !doingShut; try { localStorage.setItem('seeker-doing-shut', doingShut ? '1' : ''); } catch {} refreshList(); };
    $('#goaltoggle').onclick = () => { goalsShut = !goalsShut; try { localStorage.setItem('seeker-goals-shut', goalsShut ? '1' : ''); } catch {} refreshList(); };
    $('#settings').onclick = () => go('settings');
    if ($('#nosamples')) $('#nosamples').onclick = removeSamples;
    if ($('#backupnow')) $('#backupnow').onclick = async () => { await exportBackup(); refreshList(); };
    $('#goals').onclick = () => go('goals');
    wireExpand();
  },

  add() {
    view.innerHTML = `<h1>What did you do?</h1><div class="sub">${pickedDay() === iso(new Date()) ? 'Pick a category' : `Logging for ${nice(parse(pickedDay()), { weekday:'long', day:'numeric', month:'long' })}`}</div><div class="grid" style="margin-top:16px">${Object.entries(CATS).map(([k,c]) =>
      `<button class="tile" data-cat="${k}" style="background:var(${c.color})">${blob(c.shape, deeper[c.color])}<span>${c.name}</span></button>`).join('')}</div>`;
    click('[data-cat]', el => setTimeout(() => { if (state.screen === 'add') go('form', { draft: newDraft(el.dataset.cat), from:'add' }); }, 280));
  },

  form() { renderForm(); },

  detail() {
    const e = entries.find(x => x.id === state.id); if (!e) return go('home');
    const c = CATS[e.cat];
    view.innerHTML = `
      <div class="head"><button class="round" id="back" aria-label="Back">←</button><div><button class="chip ${e.fav?'on':''}" id="fav">${e.fav ? '💝 Favourite' : '🤍 Favourite'}</button> <button class="chip" id="edit">Edit</button></div></div>
      <h1 style="margin-top:14px">${emo(esc(title(e)))}</h1><div class="sub">${c.one} · ${e.stage} · ${nice(parse(e.date), { day:'numeric', month:'long', year:'numeric' })}</div>
      <div style="font-size:26px;margin-top:8px">${marks(e)}</div><div style="font-size:30px">${esc((e.vibes||[]).join(' '))}</div>
      ${entryBody(e)}
      ${DONE.includes(e.stage) ? '' : `<button class="btn" id="mark">✅ Mark as ${doneStage(e.cat).toLowerCase()}</button>`}
      <button class="btn light" id="del">Delete entry</button>`;
    $('#fav').onclick = async () => { e.fav = !e.fav; await tx('entries','readwrite', s => s.put(e)); SCREENS.detail(); if (e.fav) celebrate('A new favourite!'); };
    $('#back').onclick = () => go('home');
    if ($('#mark')) $('#mark').onclick = () => markDone(e, 'detail');
    $('#edit').onclick = () => go('form', { draft: structuredClone(e), from:'detail' });
    $('#del').onclick = async () => { if (!confirm(`Delete "${e.title}"? This can't be undone.`)) return; await tx('entries','readwrite', s => s.delete(e.id)); await reload(); go('library'); };
  },

  library() {
    const { cat, wish, fav } = state.lib;
    const scrolled = $$('.chips', view).map(el => el.scrollLeft);
    const list = entries.filter(e => (cat === 'all' || e.cat === cat) && (fav ? e.fav : (e.stage === 'Wishlist') === wish));
    view.innerHTML = `<h1>${fav ? 'Favourites' : wish ? 'Wishlist' : 'Library'}</h1>
      <div class="chips" style="margin-top:14px"><button class="chip ${!wish&&!fav?'on':''}" data-wish="0">My log</button><button class="chip ${wish?'on':''}" data-wish="1">Wishlist</button><button class="chip ${fav?'on':''}" data-wish="f">💝 Favourites</button></div>
      ${catSelect('All categories', cat)}
      ${list.length ? list.map(expandable).join('') : empty(fav ? 'Tap 🤍 Favourite on an entry to keep it here.' : wish ? 'Nothing on your wishlist yet.' : 'Nothing here yet.')}`;
    $$('.chips', view).forEach((el,i) => el.scrollLeft = scrolled[i]);
    click('[data-wish]', el => { state.lib.wish = el.dataset.wish === '1'; state.lib.fav = el.dataset.wish === 'f'; SCREENS.library(); });
    $('#catpick').onchange = e => { state.lib.cat = e.target.value; SCREENS.library(); };
    wireExpand();
  },

  recap() {
    const { kind, offset, cat, style } = state.recap, whole = period(kind, offset);
    const p = cat === 'all' ? whole : { label: whole.label, items: whole.items.filter(e => e.cat === cat) };
    const top = best(p.items), vibes = topVibes(p.items), numbers = cat === 'all' ? [] : catStats(cat, p.items);
    const scrolled = $$('.chips', view).map(el => el.scrollLeft);
    const counts = tally(p.items.map(e => e.cat));
    const { shots, more, cols } = collage(p.items);
    const calendar = style === 'calendar';
    view.innerHTML = `<h1>Recap</h1>${periodChips(kind)}
      ${catSelect('Everything', cat)}
      <div class="chips">${[['summary','Summary'],['calendar','Calendar']].map(([k,n]) => `<button class="chip ${k===style?'on':''}" data-style="${k}">${n}</button>`).join('')}</div>
      <div class="arrows"><button class="round" id="prev" aria-label="Previous">‹</button><span>${p.label}</span><button class="round" id="next" aria-label="Next" ${offset >= 0 ? 'disabled' : ''}>›</button></div>
      ${!p.items.length ? empty(cat === 'all' ? `No memories ${offset ? 'logged then' : 'in this one yet'}.` : `No ${noun(cat, 2)} ${offset ? 'logged then' : 'in this one yet'}.`) : calendar ? '<div id="out"></div>' : `
      <div class="snap"><b>${esc(recapName(cat))}</b><h1>${p.label}</h1>
        <div class="collage" style="--cols:${cols}">${shots.map(e => cover(e) ? `<img src="${esc(cover(e))}" alt="">` : `<span style="background:var(${CATS[e.cat].color})">${blob(CATS[e.cat].shape, deeper[CATS[e.cat].color])}</span>`).join('')}${more ? `<span class="more">+${more}</span>` : ''}</div>
        <h2 style="margin-top:0">${p.items.length} ${cat === 'all' ? `thing${p.items.length>1?'s':''}` : noun(cat, p.items.length)} logged</h2>
        ${cat === 'all' ? counts.map(([k,n]) => `<span class="pill" style="color:${textFor(k)}">${n} ${noun(k,n)}</span>`).join('')
          : `<div class="numbers">${numbers.map(([label, value]) => `<div class="kv"><small>${label}</small>${esc(value)}</div>`).join('')}</div>`}
        ${top ? `<div class="kv"><small>Favourite</small>${esc(title(top))} ${marks(top)}</div>` : ''}
        ${vibes.length ? `<div class="kv"><small>Top vibes</small><span style="font-size:28px">${esc(vibes.join(' '))}</span></div>` : ''}
      </div>
      <button class="btn" id="make">Make shareable image</button><div id="out"></div>`}`;
    $$('.chips', view).forEach((el,i) => el.scrollLeft = scrolled[i]);
    $('#catpick').onchange = e => { state.recap.cat = e.target.value; SCREENS.recap(); };
    click('[data-kind]', el => { state.recap = { ...state.recap, kind: el.dataset.kind, offset:0 }; SCREENS.recap(); });
    $('#prev').onclick = () => { state.recap.offset--; SCREENS.recap(); };
    $('#next').onclick = () => { state.recap.offset++; SCREENS.recap(); };
    if ($('#make')) $('#make').onclick = () => shareImage(p, counts, top, vibes, cat, numbers);
    click('[data-style]', el => { state.recap.style = el.dataset.style; SCREENS.recap(); });
    if (calendar && p.items.length) calendarImage(p, counts, cat, kind, offset);
  },

  stats() {
    const { kind, offset = 0 } = state.stats, p = period(kind, offset), items = p.items;
    const sum = (cat, key) => items.filter(e => e.cat === cat).reduce((n,e) => n + (Number(e[key]) || 0), 0);
    const n = cat => items.filter(e => e.cat === cat).length;
    const bars = (rows, color) => rows.map(([label, v]) => `<div class="bar"><span>${esc(label)}</span><span><i style="width:${v/rows[0][1]*100}%;background:${barFill(color)}"></i></span><span>${v}</span></div>`).join('');
    const tile = (big, small, color, shape) => `<div class="stat" style="background:var(${color})">${blob(shape, deeper[color])}<b>${big}</b><small>${small}</small></div>`;
    const fire = items.filter(e => e.cat === 'workouts' && e.rating);
    const genres = ['books','movies','tv','games','music'].map(k => [k, tally(items.filter(e => e.cat === k).map(e => e.genre))]).filter(g => g[1].length);
    view.innerHTML = `<h1>Stats</h1>${periodChips(kind)}
      <div class="arrows"><button class="round" id="prev" aria-label="Previous">‹</button><span>${p.label}</span><button class="round" id="next" aria-label="Next" ${offset >= 0 ? 'disabled' : ''}>›</button></div>
      ${!items.length ? empty('Log something to see your stats.') : `
      <h2>Everything</h2>${bars(tally(items.map(e => CATS[e.cat].name)), deeper['--lilac'])}
      <div class="kv"><small>Most used vibes</small><span style="font-size:28px">${esc(topVibes(items).join(' ')) || '—'}</span></div>
      <h2>Highlights</h2><div class="grid">
        ${tile(n('books'), `${noun('books', n('books'))} · ${sum('books','pages')} pages`, '--butter', 'book')}
        ${tile(n('workouts'), `${noun('workouts', n('workouts'))} · ${sum('workouts','minutes')} min · ${+sum('workouts','km').toFixed(1)} km`, '--sage', 'bell')}
        ${tile(fire.length ? (fire.reduce((a,e) => a+e.rating, 0)/fire.length).toFixed(1) : '—', 'average workout difficulty 🔥', '--peach', 'flame')}
        ${tile(n('cooking'), `${noun('cooking', n('cooking'))} · ${items.filter(e => e.again === 'Yes').length} to cook again`, '--pink', 'pot')}
        ${tile(n('crafts'), `${noun('crafts', n('crafts'))} finished`, '--sky', 'yarn')}
        ${tile(n('outings'), noun('outings', n('outings')), '--lilac', 'ticket')}
      </div>
      ${genres.map(([k,rows]) => `<h2>${{ books:'Book', movies:'Movie', tv:'TV', games:'Game', music:'Music' }[k]} genres</h2>${bars(rows, deeper[CATS[k].color])}`).join('')}`}`;
    click('[data-kind]', el => { state.stats = { kind: el.dataset.kind, offset:0 }; SCREENS.stats(); });
    $('#prev').onclick = () => { state.stats.offset = offset - 1; SCREENS.stats(); };
    $('#next').onclick = () => { state.stats.offset = offset + 1; SCREENS.stats(); };
  },

  goals() {
    view.innerHTML = `<div class="head"><button class="round" id="back" aria-label="Back">←</button></div><h1 style="margin-top:14px">Goals</h1>
      ${goals.map((g,i) => `<div class="card" style="margin-top:10px"><div style="flex:1;padding-left:6px"><div class="t">${g.target} ${CATS[g.cat].name.toLowerCase()}</div><div class="m">every ${g.period}</div></div><button class="round" data-rm="${i}" aria-label="Remove goal">✕</button></div>`).join('')}
      <label>Category</label><select id="gc">${Object.entries(CATS).map(([k,c]) => `<option value="${k}">${c.name}</option>`).join('')}</select>
      <div class="row"><div><label>How many</label><input id="gn" type="number" inputmode="numeric" min="1" value="20"></div><div><label>Every</label><select id="gp"><option value="week">week</option><option value="month">month</option><option value="year" selected>year</option></select></div></div>
      <button class="btn" id="addgoal">Add goal</button>`;
    const save = async () => { await tx('meta','readwrite', s => s.put(goals,'goals')); SCREENS.goals(); };
    $('#back').onclick = () => go('home');
    click('[data-rm]', el => { if (!confirm('Remove this goal?')) return; goals.splice(+el.dataset.rm, 1); save(); });
    $('#addgoal').onclick = () => { const target = Math.floor(+$('#gn').value); if (target < 1) return toast('Enter a number above 0'); const g = { cat:$('#gc').value, target, period:$('#gp').value }, i = goals.findIndex(x => x.cat === g.cat && x.period === g.period);
      if (i >= 0) { goals[i] = g; toast('Goal updated'); } else goals.push(g);
      save(); };
  },

  settings() {
    const samples = entries.filter(e => e.sample).length;
    view.innerHTML = `<div class="head"><button class="round" id="back" aria-label="Back">←</button></div><h1 style="margin-top:14px">Settings</h1>
      <h2>Your name</h2><div class="sub" style="margin-bottom:8px">What should Seeker call you?</div>
      <input id="name" value="${esc(userName)}" placeholder="Seeker" maxlength="30" autocomplete="off">
      <button class="btn light" id="savename">Save name</button>
      <h2>Appearance</h2><div class="chips wrap">${Object.entries(THEMES).map(([k,v]) => `<button class="chip ${k===theme?'on':''}" data-theme-pick="${k}">${v}</button>`).join('')}</div>
      <h2>Backup</h2><div class="sub">Your entries live only on this device. Save a backup to iCloud Drive or Google Drive now and then.</div>
      <button class="btn" id="export">Export backup</button>
      <label class="btn light">Import backup<input id="import" type="file" accept=".json,application/json" hidden></label>
      <h2>Try it out</h2><div class="sub">Sample entries are made up, so you can see how recaps and stats look.</div>
      <button class="btn light" id="sample">${samples ? 'Remove sample entries' : 'Add sample entries'}</button>
      <h2>Your privacy</h2><div class="kv">Your entries, photos and goals are stored in this browser on this phone. Seeker has no accounts, ads or tracking.
Some things do go online: the app is downloaded from its web host, fonts come from Google, and "Fill in details" sends the title you type to Open Library, TVmaze, Apple or Wikipedia and fetches their pictures. Those services can see your phone's internet address.
A backup file is not locked with a password, so keep it somewhere private. Before sharing a recap, check you're happy for people to see your name, titles and photos in it.</div>
      <button class="btn light" id="wipe">Delete all my data</button>
      <h2>Credits</h2><div class="sub">Books from <a href="https://openlibrary.org" target="_blank" rel="noopener">Open Library</a>. TV from <a href="https://www.tvmaze.com" target="_blank" rel="noopener">TVmaze</a>, licensed <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA</a>. Songs from the iTunes Search API. Films from <a href="https://en.wikipedia.org" target="_blank" rel="noopener">Wikipedia</a>. Covers and artwork belong to their owners.</div>`;
    $('#wipe').onclick = async () => {
      if (!confirm('Delete every entry, photo, goal and your name from this phone? This cannot be undone. Export a backup first if you want to keep them.')) return;
      await tx('entries','readwrite', s => s.clear()); await tx('meta','readwrite', s => s.clear());
      await reload(); toast('Everything deleted'); go('home');
    };
    $('#back').onclick = () => go('home');
    $('#savename').onclick = async () => { await tx('meta','readwrite', s => s.put($('#name').value.trim(),'name')); await reload(); go('home'); };
    click('[data-theme-pick]', el => { theme = el.dataset.themePick; try { localStorage.setItem('seeker-theme', theme); } catch {} applyTheme(); $$('[data-theme-pick]', view).forEach(b => b.classList.toggle('on', b === el)); });
    $('#export').onclick = exportBackup;
    $('#import').onchange = e => importBackup(e.target.files[0]);
    $('#sample').onclick = async () => {
      if (samples) await tx('entries','readwrite', s => entries.filter(e => e.sample).forEach(e => s.delete(e.id)));
      else await addSamples();
      await reload(); toast(samples ? 'Samples removed' : 'Samples added'); go('home');
    };
  },
};

/* ---------- Entry form ---------- */
/* The day chosen on Home, if it is an earlier one; otherwise today. */
const pickedDay = () => state.day && state.day < iso(new Date()) ? state.day : iso(new Date());
function newDraft(cat) {
  const c = CATS[cat];
  return { id: uid(), cat, title:'', stage: c.stages.find(s => DONE.includes(s)), date: pickedDay(), rating:0, vibes:[], photos:[], created: Date.now() };
}
const PROVIDER = { movies:'Wikipedia', books:'Open Library', tv:'TVmaze', music:'Apple' };
const SEARCH = {
  movies: async q => Object.values((await getJSON(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&prop=pageimages|description&piprop=thumbnail&pithumbsize=500&pilicense=any&gsrsearch=${q}%20film`)).query?.pages || {})
    .filter(x => /\bfilm\b/i.test(x.description || '') && !/soundtrack|score|franchise|series/i.test(`${x.title} ${x.description}`))
    .sort((a,b) => a.index - b.index).slice(0,5)
    .map(x => ({ title: x.title.replace(/ \((\d{4} )?([\w-]+ )?film\)$/i, ''), note: x.description, image: x.thumbnail?.source })),
  books: async q => (await getJSON(`https://openlibrary.org/search.json?limit=5&fields=title,author_name,cover_i,number_of_pages_median&q=${q}`)).docs
    .map(d => ({ title:d.title, author:d.author_name?.[0], pages:d.number_of_pages_median, image: d.cover_i && `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` })),
  tv: async q => (await getJSON(`https://api.tvmaze.com/search/shows?q=${q}`)).slice(0,5)
    .map(({ show:s }) => ({ title:s.name, genre: s.genres?.find(g => SCREEN_G.includes(g)), platform: s.webChannel?.name || s.network?.name, image: s.image?.medium })),
  music: async q => (await getJSON(`https://itunes.apple.com/search?entity=song&limit=5&term=${q}`)).results
    .map(r => ({ title:r.trackName, artist:r.artistName, album:r.collectionName, image: r.artworkUrl100?.replace('100x100','600x600') })),
};
async function getJSON(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }

function renderForm() {
  const d = state.draft, c = CATS[d.cat], existing = entries.some(e => e.id === d.id);
  const dateLabel = d.stage === 'Wishlist' ? 'Added on' : DOING.includes(d.stage) ? 'Started on' : 'Date';
  const field = x => {
    const v = esc(d[x.key]);
    if (x.type === 'area') return `<label>${x.label} <em>optional</em></label><textarea data-k="${x.key}">${v}</textarea>`;
    if (x.type === 'select') return `<label>${x.label} <em>optional</em></label><select data-k="${x.key}"><option value="">Choose…</option>${x.opts.map(o => `<option ${d[x.key]===o?'selected':''}>${o}</option>`).join('')}</select>`;
    if (x.type === 'yn') return `<label>${x.label}</label><div class="chips">${['Yes','No'].map(o => `<button type="button" class="chip ${d[x.key]===o?'on':''}" data-yn="${x.key}" data-v="${o}">${o}</button>`).join('')}</div>`;
    return `<label>${x.label} <em>optional</em></label><input data-k="${x.key}" value="${v}" ${x.type==='number'?'type="number" inputmode="decimal" min="0" step="any"':''}>`;
  };
  view.innerHTML = `
    <div class="head"><button class="round" id="back" aria-label="Back">←</button><span class="pill" style="background:var(${c.color})">${c.one}</span></div>
    <div class="formbuddy">${blob(c.shape, deeper[c.color])}</div>
    <label>Title</label><input data-k="title" value="${esc(d.title)}" placeholder="What was it?">
    ${SEARCH[d.cat] ? `<button type="button" class="chip" id="find" style="margin-top:8px">🔎 Fill in details</button><div class="sub">Sends the title you typed to ${PROVIDER[d.cat]}.</div><div class="results" id="results"></div>` : d.cat === 'games' ? '<div class="sub">No auto-fill for this one yet. Add your own picture below.</div>' : ''}
    <label>Photos <em>optional</em></label>
    <div class="photos">${d.photos.map((p,i) => `<div class="photo"><img src="${esc(p.data)}" alt="">${c.captions ? `<input data-cap="${i}" value="${esc(p.caption)}" placeholder="Caption">` : ''}<button type="button" data-rmp="${i}">Remove</button></div>`).join('')}
      <label class="addphoto" aria-label="Add photo">📷<input id="file" type="file" accept="image/*" multiple hidden></label></div>
    ${c.stages.length > 1 ? `<label>Stage</label><div class="chips wrap">${c.stages.map(s => `<button type="button" class="chip ${s===d.stage?'on':''}" data-stage="${s}">${s}</button>`).join('')}</div>` : ''}
    <label>${dateLabel}</label><input type="date" data-k="date" value="${d.date}" max="${iso(new Date())}">
    ${d.stage !== 'Wishlist' ? `<label>${c.rate[1]}</label><div class="rate">${[1,2,3,4,5].map(n => `<button type="button" class="${n<=d.rating?'on':''}" data-rate="${n}" aria-label="${n} of 5">${c.rate[0]}</button>`).join('')}</div>` : ''}
    <label>Vibe <em>up to three</em></label>
    <div class="vibes">${[...new Set([...d.vibes, ...VIBES.slice(0,11)])].map(v => `<button type="button" class="${d.vibes.includes(v)?'on':''}" data-vibe="${esc(v)}">${esc(v)}</button>`).join('')}</div>
    <input id="anyvibe" placeholder="Or type any emoji from your keyboard 😊" autocomplete="off" style="margin-top:10px">
    ${c.fields.map(field).join('')}
    <button class="btn" id="save">Save</button>`;

  const redraw = () => {
    const y = scrollY, was = [...(document.activeElement?.attributes || [])].filter(a => /^data-(rate|stage|yn|v|vibe)$/.test(a.name)).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
    renderForm(); scrollTo(0,y); if (was) $(was, view)?.focus({ preventScroll:true });
  };
  $$('[data-k]', view).forEach(el => el.oninput = () => d[el.dataset.k] = el.value);
  $$('[data-cap]', view).forEach(el => el.oninput = () => d.photos[el.dataset.cap].caption = el.value);
  click('[data-stage]', el => { if (DONE.includes(el.dataset.stage) && !DONE.includes(d.stage)) d.date = iso(new Date()); d.stage = el.dataset.stage; redraw(); });
  click('[data-rate]', el => { d.rating = d.rating === +el.dataset.rate ? 0 : +el.dataset.rate; redraw(); react($('.formbuddy .buddy', view), d.rating >= 4 ? 'joy' : d.rating ? 'wink' : 'smile'); $$('.rate .on', view).pop()?.classList.add('boing'); });
  click('[data-yn]', el => { d[el.dataset.yn] = d[el.dataset.yn] === el.dataset.v ? '' : el.dataset.v; redraw(); });
  click('[data-vibe]', el => {
    const v = el.dataset.vibe, i = d.vibes.indexOf(v);
    if (i >= 0) d.vibes.splice(i,1); else if (d.vibes.length < 3) d.vibes.push(v); else return toast('Three vibes max');
    el.classList.toggle('on'); react($('.formbuddy .buddy', view));
  });
  $('#anyvibe').oninput = ev => {
    if (ev.isComposing) return;
    const typed = emojisIn(ev.target.value);
    if (!typed.length) return;
    let full = false;
    for (const v of typed) { if (d.vibes.includes(v)) continue; if (d.vibes.length < 3) d.vibes.push(v); else full = true; }
    if (full) toast('Three vibes max. Tap one to remove it.');
    redraw();
  };
  click('[data-rmp]', el => { d.photos.splice(+el.dataset.rmp, 1); redraw(); });
  $('#file').onchange = async ev => {
    for (const file of ev.target.files) { try { d.photos.push({ data: await shrink(file), caption:'' }); } catch { toast("Couldn't read that photo"); } }
    if (state.draft === d && state.screen === 'form') redraw();
  };
  $('#back').onclick = () => { if (!mayLeave()) return; if (!existing) go('add'); else if (state.from === 'home') backHome(d.id); else if (state.from === 'library') go('library'); else go('detail', { id:d.id }); };
  if ($('#find')) $('#find').onclick = async () => {
    if (!d.title.trim()) return toast('Type a title first');
    const box = $('#results'); box.textContent = 'Searching…';
    try {
      const found = await SEARCH[d.cat](encodeURIComponent(d.title.trim()));
      box.innerHTML = found.length ? found.map((r,i) => `<button type="button" data-i="${i}">${r.image ? `<img src="${esc(r.image)}" alt="">` : ''}<span><b>${esc(r.title)}</b><br>${esc(r.author || r.artist || r.platform || r.note || '')}</span></button>`).join('') : 'No matches. You can fill it in yourself.';
      $$('[data-i]', box).forEach(el => el.onclick = async () => {
        const { image, note, ...info } = found[el.dataset.i];
        box.textContent = 'Adding details…';
        for (const [k,v] of Object.entries(info)) if (v) d[k] = String(v);
        if (image && !d.photos.length) { try { const r = await fetch(image); if (!r.ok) throw 0; d.photos.push({ data: await shrink(await r.blob()), caption:'' }); } catch { toast("Couldn't get the cover. Add your own."); } }
        redraw();
      });
    } catch { box.textContent = "Search isn't available right now. You can fill it in yourself."; }
  };
  $('#save').onclick = async () => {
    if (!d.title.trim()) { const t = $('[data-k=title]', view); t.scrollIntoView({ block:'center' }); t.focus(); return toast('Give it a title first'); }
    if (!d.date) return toast('Pick a date');
    if (d.date > iso(new Date())) return toast("That date hasn't happened yet");
    const negative = CATS[d.cat].fields.find(x => x.type === 'number' && d[x.key] && !(Number(d[x.key]) >= 0));
    if (negative) return toast(`${negative.label} can't be less than 0`);
    d.title = d.title.trim(); delete d.sample;
    try { await tx('entries','readwrite', s => s.put(d)); } catch { return toast("Couldn't save. Storage may be full."); }
    await reload(); formStart = JSON.stringify(d);
    if (state.from === 'home') backHome(d.id); else if (state.from === 'library') { go('library'); state.open = null; } else go('detail', { id:d.id });
    celebrate(d.stage === 'Wishlist' ? 'Added to your wishlist!' : 'Saved!', c.shape);
  };
}

/* ---------- Photos ---------- */
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url), k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = img.width*k; c.height = img.height*k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- Recap image (1080 x 1920, story sized) ---------- */
async function storyCanvas() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const g = c.getContext('2d'), font = (s,w=500) => g.font = `${w} ${s}px Outfit, -apple-system, sans-serif`;
  const box = (x,y,w,h,r,fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x,y,w,h,r); g.fill(); };
  const fit = (text, max) => { let t = text; while (g.measureText(t).width > max && t.length > 1) t = t.slice(0,-2) + '…'; return t; };
  await document.fonts.load('500 40px Outfit').catch(() => {});
  const sky = g.createLinearGradient(0,0,1080,1920); const stops = isDark() ? ['#2B2150','#42224A','#4A2C33'] : ['#D9CBFF','#FFD3E8','#FFE3BC'];
  stops.forEach((c,i) => sky.addColorStop([0,.55,1][i], c));
  const panelFill = isDark() ? '#2A2340' : '#fff';
  g.fillStyle = sky; g.fillRect(0,0,1080,1920);
  /* an entry's photo, or its category character, cropped into a rounded tile */
  const tile = async (e, x, y, w, h, r) => {
    const shape = CATS[e.cat].shape;
    const im = await loadImg(cover(e) || (ART3D.includes(shape) ? artFile(shape, '', 'smile') : 'data:image/svg+xml,' + encodeURIComponent(blob(shape, deeper[CATS[e.cat].color]).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"'))));
    g.save(); g.beginPath(); g.roundRect(x,y,w,h,r); g.clip();
    if (cover(e)) { const k = Math.max(w/im.width, h/im.height), sw = w/k, sh = h/k; g.drawImage(im, (im.width-sw)/2, (im.height-sh)/2, sw, sh, x, y, w, h); }
    else { g.fillStyle = panelFill; g.fillRect(x,y,w,h); const m = Math.min(w,h)*2/3; g.drawImage(im, x+(w-m)/2, y+(h-m)/2, m, m); }
    g.restore();
  };
  return { c, g, font, box, fit, panelFill, tile };
}
async function showImage(c, out, alt = 'Recap image') {
  const png = await new Promise(ok => c.toBlob(ok, 'image/png'));
  if (!out.isConnected) return false;
  out.innerHTML = `<img class="big" style="max-height:none" src="${c.toDataURL('image/png')}" alt=""><button class="btn" id="send">Share to story or chat</button>`;
  $('img', out).alt = alt;
  $('#send').onclick = async () => { if (await saveFile(new File([png], 'seeker-recap.png', { type:'image/png' }))) celebrate('Memories shared!'); };
  return true;
}
async function calendarImage(p, counts, cat, kind, offset) {
  const out = $('#out');
  out.innerHTML = '<div class="sub">Making your calendar…</div>';
  const { c, g, font, box, fit, panelFill, tile } = await storyCanvas();
  const now = new Date(), todayKey = iso(now), days = {};
  // photos first, then favourites, so the best picture represents each day
  for (const e of [...p.items].sort((a,b) => !!cover(b) - !!cover(a) || !!b.fav - !!a.fav)) (days[e.date] ||= []).push(e);
  const faint = isDark() ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)';
  const text = (t, x, y, size, color = css('--ink'), align = 'left') => { g.fillStyle = color; font(size); g.textAlign = align; g.fillText(t, x, y); g.textAlign = 'left'; };
  text(recapName(cat), 70, 250, 40); text(p.label, 70, 335, 82);
  let y;

  if (kind === 'week') {
    const start = addDays(monday(now), offset*7);
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, i), list = days[iso(d)] || [], top = 385 + i*160;
      box(70, top, 940, 148, 36, list.length ? panelFill : faint);
      text(nice(d, { weekday:'short' }).toUpperCase(), 135, top+52, 28, css('--mute'), 'center');
      text(String(d.getDate()), 135, top+112, 58, css('--ink'), 'center');
      const shown = list.slice(0, list.length > 5 ? 4 : 5);
      for (let j = 0; j < shown.length; j++) await tile(shown[j], 210 + j*(list.length === 1 ? 0 : 144), top+9, 130, 130, 26);
      if (list.length === 1) { font(38); text(fit(title(list[0]), 620), 362, top+87, 38); }
      if (list.length > 5) text(`+${list.length-4}`, 850, top+89, 44);
    }
    y = 385 + 7*160 + 55;
  } else if (kind === 'month') {
    const first = new Date(now.getFullYear(), now.getMonth()+offset, 1), count = new Date(first.getFullYear(), first.getMonth()+1, 0).getDate();
    const lead = (first.getDay()+6) % 7, w = 126, gap = 9.66, h = 166;
    ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach((n,i) => text(n, 70 + i*(w+gap) + w/2, 420, 30, css('--mute'), 'center'));
    for (let n = 1; n <= count; n++) {
      const slot = lead + n - 1, x = 70 + (slot%7)*(w+gap), top = 445 + Math.floor(slot/7)*(h+gap);
      const key = iso(new Date(first.getFullYear(), first.getMonth(), n)), list = days[key];
      if (list) await tile(list[0], x, top, w, h, 24); else box(x, top, w, h, 24, faint);
      if (list) box(x+8, top+8, 46, 38, 19, panelFill);
      text(String(n), x+31, top+36, 26, key > todayKey ? css('--mute') : css('--ink'), 'center');
      if (list?.length > 1) { box(x+w-60, top+h-46, 52, 38, 19, panelFill); text(`+${list.length-1}`, x+w-34, top+h-18, 24, css('--ink'), 'center'); }
    }
    y = 445 + Math.ceil((lead+count)/7)*(h+gap) + 66;
  } else {
    const year = now.getFullYear() + offset;
    for (let m = 0; m < 12; m++) {
      const left = 70 + (m%3)*322, top = 385 + Math.floor(m/3)*284, cell = 296/7;
      box(left-6, top, 308, 272, 30, panelFill);
      text(nice(new Date(year, m, 1), { month:'long' }), left+14, top+44, 32);
      const lead = (new Date(year, m, 1).getDay()+6) % 7, count = new Date(year, m+1, 0).getDate();
      for (let n = 1; n <= count; n++) {
        const slot = lead + n - 1, cx = left + (slot%7)*cell + cell/2, cy = top + 76 + Math.floor(slot/7)*35;
        const key = iso(new Date(year, m, n)), list = days[key];
        if (list) { const colours = [...new Set(list.map(e => dot(e.cat)))], slice = Math.PI*2/colours.length;
          colours.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 17, i*slice - Math.PI/2, (i+1)*slice - Math.PI/2); g.fill(); }); }
        text(String(n), cx, cy+7, 19, list ? '#1F1B24' : css('--mute'), 'center');
      }
    }
    y = 385 + 4*284 + 40;
  }

  const logged = Object.keys(days).length;
  text(`${p.items.length} ${cat === 'all' ? `thing${p.items.length>1?'s':''}` : noun(cat, p.items.length)} on ${logged} day${logged>1?'s':''}`, 70, y, 48);
  let px = 70; y += 26;
  for (const [k,n] of cat === 'all' ? counts : []) {
    font(30);
    const part = `${n} ${noun(k,n)}`, w = g.measureText(part).width + 66;
    if (px + w > 1010) { px = 70; y += 68; }
    if (y + 58 > 1800) break;
    box(px, y, w, 58, 29, panelFill);
    g.fillStyle = dot(k); g.beginPath(); g.arc(px+26, y+29, 9, 0, 7); g.fill();
    text(part, px+46, y+40, 30, textFor(k)); px += w + 12;
  }
  const described = Object.keys(days).sort().map(k => `${nice(parse(k))}: ${days[k].map(title).join(', ')}`).join('. ');
  await showImage(c, out, `${recapName(cat)} calendar, ${p.label}. ${described}`);
}
async function shareImage(p, counts, top, vibes, cat, numbers) {
  const out = $('#out');
  out.innerHTML = '<div class="sub">Making your image…</div>';
  const { shots, more, cols, gap, size } = collage(p.items);
  const used = Math.min(cols, shots.length + (more ? 1 : 0)), left = (1080 - used*size - (used-1)*gap) / 2;
  const { c, g, font, box, fit, panelFill, tile } = await storyCanvas();
  g.fillStyle = css('--ink'); font(40); g.fillText(recapName(cat), 70, 250); font(82); g.fillText(p.label, 70, 335);
  for (let i = 0; i < shots.length; i++) await tile(shots[i], left + (i%cols)*(size+gap), 370 + Math.floor(i/cols)*(size+gap), size, size, size*.15);
  if (more) {
    const i = shots.length, x = left + (i%cols)*(size+gap), y = 370 + Math.floor(i/cols)*(size+gap);
    box(x,y,size,size,size*.15,panelFill); g.fillStyle = css('--ink'); font(size*.3); g.textAlign = 'center'; g.fillText(`+${more}`, x+size/2, y+size*.6); g.textAlign = 'left';
  }
  let y = 370 + Math.ceil((shots.length + (more ? 1 : 0))/cols)*(size+gap) + 50;
  g.fillStyle = css('--ink'); font(64); g.fillText(`${p.items.length} ${cat === 'all' ? `thing${p.items.length>1?'s':''}` : noun(cat, p.items.length)} logged`, 70, y);
  font(34); let px = 70; y += 30;
  for (const [k,n] of cat === 'all' ? counts : []) {
    const part = `${n} ${noun(k,n)}`, w = g.measureText(part).width + 56;
    if (px + w > 1010) { px = 70; y += 82; }
    box(px,y,w,68,34,panelFill); g.fillStyle = textFor(k); g.fillText(part, px+28, y+46); px += w + 14;
  }
  if (cat === 'all') y += 88;
  else {
    numbers.forEach(([label, value], i) => {
      const x = 70 + (i%2)*478, top2 = y + Math.floor(i/2)*146;
      box(x, top2, 462, 130, 40, panelFill);
      g.fillStyle = css('--mute'); font(28); g.fillText(label.toUpperCase(), x+32, top2+46);
      g.fillStyle = css('--ink'); font(40); g.fillText(fit(value, 398), x+32, top2+102);
    });
    y += Math.ceil(numbers.length/2)*146 + 8;
  }
  const panel = (label, text) => { if (y + 150 > 1780) return; box(70,y,940,150,44,panelFill); g.fillStyle = css('--mute'); font(30); g.fillText(label, 110, y+52); g.fillStyle = css('--ink'); font(48); g.fillText(fit(text, 860), 110, y+116); y += 170; };
  if (top) panel('FAVOURITE', `${title(top)}  ${top.rating}/5`);
  if (vibes.length) panel('TOP VIBES', vibes.join('  '));
  if (await showImage(c, out)) out.scrollIntoView({ behavior:'smooth' });
}
async function saveFile(file) {
  if (navigator.canShare?.({ files:[file] })) { try { await navigator.share({ files:[file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}

/* ---------- Backup ---------- */
async function exportBackup() {
  const data = JSON.stringify({ app:'seeker', version:1, entries: entries.filter(e => !e.sample), goals, name:userName });
  if (!await saveFile(new File([data], `seeker-backup-${iso(new Date())}.json`, { type:'application/json' }))) return;
  lastBackup = Date.now(); await tx('meta','readwrite', s => s.put(lastBackup,'lastBackup'));
  toast('Backup ready. Keep it somewhere safe.');
}
const okPhoto = p => p && typeof p.data === 'string' && p.data.startsWith('data:image/');
const okEntry = e => e && CATS[e.cat] && typeof e.id === 'string' && typeof e.title === 'string' && CATS[e.cat].stages.includes(e.stage) && /^\d{4}-\d{2}-\d{2}$/.test(e.date);
async function importBackup(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'seeker' || !Array.isArray(data.entries)) throw 0;
    if (data.version > 1) return toast('That backup is from a newer Seeker');
    const good = data.entries.filter(okEntry).map(e => ({ ...e, rating: Math.min(5, Math.max(0, Math.floor(e.rating) || 0)), fav: e.fav === true, vibes: emojisIn((e.vibes||[]).join('')).slice(0,3), photos: (e.photos||[]).filter(okPhoto) }));
    const skipped = data.entries.length - good.length;
    if (skipped && !good.length) return toast("Couldn't read any entries in that file");
    const clashes = good.filter(x => entries.some(e => e.id === x.id)).length;
    if (!confirm(`Add ${good.length} entries from this backup?${clashes ? ` ${clashes} already here will be replaced by the backup's version.` : ''}${skipped ? ` ${skipped} can't be read and will be left out.` : ''} Goals and name in the backup replace yours.`)) return;
    await tx('entries','readwrite', s => good.forEach(e => s.put(e)));
    const g = (data.goals||[]).filter(x => CATS[x.cat] && x.target >= 1 && ['week','month','year'].includes(x.period)).map(x => ({ cat:x.cat, target:Math.floor(x.target), period:x.period }));
    if (g.length) await tx('meta','readwrite', s => s.put(g,'goals'));
    if (typeof data.name === 'string' && data.name) await tx('meta','readwrite', s => s.put(data.name.slice(0,30),'name'));
    await reload(); toast(`Imported ${good.length} entries`); go('home');
  } catch { toast("That isn't a Seeker backup"); }
}

/* ---------- Sample data ---------- */
async function addSamples() {
  const rows = [
    ['books','The Hobbit','Finished',0,5,['🥹','✨','🍵'],{ genre:'Fantasy', author:'J.R.R. Tolkien', pages:'310' }],
    ['books','Pride and Prejudice','Reading',1,0,['🌸'],{ genre:'Romance', author:'Jane Austen' }],
    ['movies','Paddington 2','Watched',1,5,['🥰','🫶'],{ genre:'Comedy', where:'Home' }],
    ['cooking','Miso butter noodles','Cooked',0,4,['😌','🍵'],{ again:'Yes', difficulty:'Easy' }],
    ['workouts','Morning run','Done',1,3,['💪','☀️'],{ sport:'Running', minutes:'32', km:'5' }],
    ['crafts','Strawberry coaster','Finished',0,5,['🧶','🥰'],{ taken:'2 evenings' }],
    ['outings','Night market','Done',2,4,['🎉','🌙'],{ type:'Hangout' }],
    ['music','Clair de Lune','Listened',2,5,['🌙','😌'],{ artist:'Debussy', genre:'Classical' }],
    ['games','Stardew Valley','Playing',3,0,['😌'],{ genre:'Cozy' }],
  ];
  const list = rows.map(([cat,t,stage,ago,rating,vibes,extra], i) => ({ ...newDraft(cat), id:'sample-'+i, sample:true, title:t, stage, date: iso(addDays(new Date(), -ago)), rating, vibes, ...extra }));
  await tx('entries','readwrite', s => list.forEach(e => s.put(e)));
}

/* ---------- Start ---------- */
new MutationObserver(() => {
  $$('label', view).forEach((label, i) => {
    const field = label.nextElementSibling;
    if (field?.matches('input,select,textarea') && !label.htmlFor) { field.id ||= 'field' + i; label.htmlFor = field.id; }
  });
  $('#name', view)?.setAttribute('aria-label', 'Your name');
  $('#anyvibe', view)?.setAttribute('aria-label', 'Type any emoji');
  $$('[data-yn],[data-stage],[data-kind],[data-style],[data-f],[data-wish],[data-theme-pick],[data-vibe],[data-rate]', view)
    .forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
}).observe(view, { childList:true, subtree:true, attributes:true, attributeFilter:['class'] });
document.addEventListener('click', e => react(e.target.closest('.hero, .tile, .stat, .empty, .formbuddy')?.querySelector('.buddy')));
/* The phone's own back button or swipe goes back inside the app. */
addEventListener('popstate', () => {
  if (state.screen === 'home') return;
  if (!mayLeave()) return history.pushState({ seeker:1 }, '');
  state.open = null; go('home');
});
$$('#nav button').forEach(b => b.onclick = () => {
  if (!mayLeave()) return;
  if (b.dataset.go === 'recap') state.recap.offset = 0;
  state.open = null; if (b.dataset.go !== 'add') state.day = null;
  go(b.dataset.go);
});
(async () => {
  try { db = await openDB(); await reload(); }
  catch { view.innerHTML = empty("Seeker can't open its storage here. Try turning off Private Browsing."); return; }
  go('home');
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
