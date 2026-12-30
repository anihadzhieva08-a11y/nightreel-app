{
const $ = id => document.getElementById(id), audio = $('audio'), S = Lib.store;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DEMO = [['night-bus', 'Night Bus'], ['paper-boats', 'Paper Boats'], ['cherry-soda', 'Cherry Soda'], ['slow-weather', 'Slow Weather'], ['last-arcade', 'Last Arcade']]
  .map(([f, t]) => ({ id: 'demo:' + f, t, a: 'Nightreel demo', al: 'First Tape', src: `music/${f}.mp3` }));
const SAMPLE = { songs: [['Blinding Lights', 'The Weeknd', 'After Hours'], ['Dreams', 'Fleetwood Mac', 'Rumours'], ['Bad Guy', 'Billie Eilish', 'When We All Fall Asleep, Where Do We Go?'], ['Levitating', 'Dua Lipa', 'Future Nostalgia'], ['Take On Me', 'a-ha', 'Hunting High and Low'], ['Mr. Brightside', 'The Killers', 'Hot Fuss'], ['Redbone', 'Childish Gambino', '"Awaken, My Love!"'], ['Heat Waves', 'Glass Animals', 'Dreamland']]
  .map(([t, a, al]) => ({ t, a, al, liked: 1 })), albums: [{ n: 'Rumours', a: 'Fleetwood Mac' }, { n: 'Future Nostalgia', a: 'Dua Lipa' }], artists: ['The Weeknd', 'Fleetwood Mac', 'Dua Lipa'], playlists: [] };
SAMPLE.playlists = [{ n: 'Sample road trip', items: SAMPLE.songs.slice(3, 8) }];

const I = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', library: '<path d="M4 4v16M9 4v16M14 4.5l5.5 15"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>', add: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>', next: '<path d="M5 5l10 7-10 7zM19 5v14"/>', prev: '<path d="M19 5L9 12l10 7zM5 5v14"/>',
  shuffle: '<path d="M3 6h4l10 12h4M3 18h4l3-3.6M14 9.400L17 6h4M18 3l3 3-3 3M18 15l3 3-3 3"/>', repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>',
  heart: '<path d="M12 20S3 14.500 3 8.500A4.700 4.700 0 0 1 12 6.500 4.700 4.700 0 0 1 21 8.500C21 14.500 12 20 12 20z"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', down: '<path d="M6 9l6 6 6-6"/>', fwd: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', saved: '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5-6"/>', get: '<circle cx="12" cy="12" r="9"/><path d="M12 7v9M8.500 12.500L12 16l3.500-3.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>', hide: '<path d="M6 6l12 12M18 6L6 18"/>', undo: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3" transform="translate(0 -2)"/>', tiles: '<rect x="3" y="3" width="11" height="8" rx="2"/><rect x="17" y="3" width="4" height="8" rx="1.500"/><rect x="3" y="14" width="5" height="7" rx="1.500"/><rect x="11" y="14" width="10" height="7" rx="2"/>', words: '<path d="M4 6h16M4 12h10M4 18h13"/>', yt: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', vol: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6"/>' };
const ic = (n, f) => `<svg class="ic${f ? ' f' : ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const ib = (act, n, label, o = {}) => `<button class="ib ${o.c || ''}" data-do="${act}"${o.id != null ? ` data-id="${esc(o.id)}"` : ''} aria-label="${esc(label)}"${o.p != null ? ` aria-pressed="${!!o.p}"` : ''}>${ic(n, o.f)}</button>`;

// ---- paper-cut covers drawn from the name ----
// The app's four colours: midnight, rose, cameo and lace. Every cover is cut from them.
const [K, R, T, L] = ['#160d06', '#2f110f', '#a18a78', '#b1aaa0'];
const PAL = [[R, L, T, K], [T, K, L, R], [L, R, T, K], [K, T, R, L], [T, R, L, K], [L, K, T, R], [R, T, L, K], [K, L, T, R]];
function cover(s) {
  let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  const r = n => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return (h >>> 3) % n; }, [a, b, c, d] = PAL[r(PAL.length)], x = 25 + r(50), y = 25 + r(30), k = r(5);
  const art = [
    `<circle cx="${x}" cy="${y}" r="24" fill="${b}"/><path d="M0 70Q25 ${50 + r(20)} 50 68T100 62V100H0z" fill="${c}"/><path d="M0 84Q30 70 60 84T100 80V100H0z" fill="${d}"/>`,
    [0, 1, 2, 3].map(i => `<circle cx="${x}" cy="100" r="${84 - i * 20}" fill="${[b, c, d, a][i]}"/>`).join(''),
    `<path d="M0 0H50V50H0z" fill="${b}"/><path d="M50 50H100V100H50z" fill="${c}"/><circle cx="75" cy="25" r="25" fill="${d}"/><path d="M0 100A50 50 0 0 1 50 50V100z" fill="${b}"/>`,
    `<path d="M${x} 8C${x + 40} 30 ${x + 30} 80 ${x} 96C${x - 30} 80 ${x - 40} 30 ${x} 8z" fill="${b}"/><path d="M${x} 28C${x + 20} 45 ${x + 15} 75 ${x} 96C${x - 15} 75 ${x - 20} 45 ${x} 28z" fill="${c}"/><circle cx="${100 - x}" cy="20" r="9" fill="${d}"/>`,
    `<path d="M-10 60L60-10H90L-10 90z" fill="${b}"/><path d="M10 110L110 10V40L40 110z" fill="${c}"/><circle cx="${x}" cy="${y + 20}" r="14" fill="${d}"/>`][k];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><path fill="${a}" d="M0 0H100V100H0z"/>${art}</svg>`;
}
// A dark blend of a cover's main colour, for headers and the player, so lace text stays easy to read.
const DEEP = { [R]: '#2f110f', [K]: '#3b1f19', [T]: '#4a3229', [L]: '#43352d' };
const deep = s => DEEP[/<path fill="(#\w+)" d="M0 0H100/.exec(cover(s))[1]];
const TILE = [[T, K], [R, L], [L, R], [R, T], [L, K], [T, R]], tileStyle = i => `background:${TILE[i % 6][0]};color:${TILE[i % 6][1]}`;
// The logo: a crescent moon holding a cassette reel.
const TEETH = [0, 60, 120, 180, 240, 300].map(d => `<rect x="36.600" y="18.500" width="4.800" height="6.500" rx="1" transform="rotate(${d} 39 32)"/>`).join('');
const LOGO = `<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><path fill="#b1aaa0" d="M39 4.600A29 29 0 1 0 39 59.400A27.500 27.500 0 0 1 39 4.600z" transform="rotate(-18 32 32)"/><circle cx="39" cy="32" r="17.500" fill="#a18a78"/><circle cx="39" cy="32" r="9" fill="#160d06"/><g fill="#b1aaa0">${TEETH}</g></svg>`;
const HEART = `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#b1aaa0" d="M0 0H100V100H0z"/><path fill="#a18a78" d="M0 100L100 0V100z"/><path fill="#2f110f" d="M50 78S22 60 22 42A14.500 14.500 0 0 1 50 36 14.500 14.500 0 0 1 78 42C78 60 50 78 50 78z"/></svg>`;
const tape = (t, a) => `<svg class="tape" viewBox="0 0 400 256" role="img" aria-label="Cassette tape"><rect y="6" width="400" height="250" rx="20" fill="#00000040"/><rect width="400" height="248" rx="20" fill="#a18a78"/><rect x="4" y="3" width="392" height="6" rx="3" fill="#b1aaa0"/>
<rect x="24" y="22" width="352" height="160" rx="10" fill="#b1aaa0"/><path d="M24 74H376V128H24z" fill="#2f110f"/><path d="M24 128H376V146H24z" fill="#a18a78"/><path d="M24 146H376V160H24z" fill="#2f110f"/>
<text x="42" y="47" class="hand" font-size="${Math.min(21, Math.max(14, 430 / Math.min(t.length, 29))).toFixed(1)}" fill="#160d06">${esc(t.length > 30 ? t.slice(0, 29) + '…' : t)}</text><text x="42" y="66" font-size="14" fill="#160d06">${esc(a.length > 44 ? a.slice(0, 43) + '…' : a)}</text>
<rect x="92" y="82" width="216" height="70" rx="35" fill="#160d06"/><rect x="164" y="94" width="72" height="46" rx="5" fill="#2f110f"/><path d="M164 94H190Q202 117 190 140H164z" fill="#a18a78"/>
${[127, 273].map(x => `<g class="reel"><circle cx="${x}" cy="117" r="25" fill="#b1aaa0"/><circle cx="${x}" cy="117" r="13" fill="#160d06"/>${[0, 60, 120, 180, 240, 300].map(d => `<path d="M${x - 2.5} 103h5v8h-5z" fill="#b1aaa0" transform="rotate(${d} ${x} 117)"/>`).join('')}</g>`).join('')}
<path d="M84 248L98 196H302L316 248z" fill="#7f6959"/>${[126, 164, 236, 274].map(x => `<circle cx="${x}" cy="226" r="7" fill="#160d06"/>`).join('')}</svg>`;

// ---- state ----
let lib = Lib.empty(), have = new Map(), prefs = { shuffle: false, repeat: 'off', vol: 1, demo: {}, recent: [], groups: [], plays: {}, last: {}, resume: null, only: false, home: null, words: true, ytKey: '', yt: { day: '', n: 0 }, seen: {}, miss: {}, bad: {} };
let view = { n: 'home' }, hist = [], tab = 'all', filter = 'all', q = '', shown = 150, paste = '';
let queue = [], order = [], at = -1, cur = null, url = null, sync = 'local', busy = '', canStore = true;
// ext holds free songs found online that are not in the library.
const ext = new Map(), demo = id => DEMO.find(d => d.id === id), song = id => demo(id) || lib.songs[id] || ext.get(id);
const playable = s => !!s && (!!s.src || have.has(s.id) || (!!s.au && Online.on)), liked = s => s.src ? !!prefs.demo[s.id] : !!s.liked;
// Plays here and on Spotify count together.
const plays = s => (prefs.plays[s.id] || 0) + (s.hp || 0), last = s => Math.max(prefs.last[s.id] || 0, s.hl || 0);
// A song without a file can still play as a video, once there is a video for it or a key to look for one.
const ready = s => playable(s) || !!s && Online.on && !s.src && (!!s.yt || !!prefs.ytKey && !prefs.miss[s.id]);
const cmp = (a, b) => a.t.localeCompare(b.t), mine = () => Object.values(lib.songs), plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;
const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
const artOf = s => have.get(s.id)?.art ? `<img alt="" src="${have.get(s.id).art}">` : cover(s.al || s.a || s.t);
let toastT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 4500); };

// ---- saving and syncing ----
const saveLib = () => S.set('kv', 'lib', lib).catch(() => {}), savePrefs = () => S.set('kv', 'prefs', prefs).catch(() => {});
let col = null, meta, dirtyT, pushing = false, again = false;
function changed() { lib.dirty = 1; saveLib(); draw(); clearTimeout(dirtyT); dirtyT = setTimeout(push, 800); }
async function push() {
  if (!col || meta === undefined || !lib.dirty) return;
  if (pushing) { again = true; return; }
  pushing = true;
  const rev = Math.max(Date.now(), lib.rev + 1, (meta?.rev || 0) + 1), old = meta;
  try { lib.dirty = 0; lib.rev = rev; const w = await col.write(lib, rev, old); if (!meta || meta.rev < w.rev) meta = w; sync = 'on'; }
  catch { lib.dirty = 1; sync = 'error'; }
  pushing = false; saveLib(); drawSync();
  if (again) { again = false; push(); }
}
async function pull(m) {
  meta = m;
  if (!m) { sync = 'on'; drawSync(); return push(); }
  if (m.rev <= lib.rev) { sync = 'on'; drawSync(); return push(); }
  try {
    const l = await col.read(m); if (!l || meta !== m) return;
    const sample = mine().filter(s => s.sample), was = lib;
    if (was.dirty) { Lib.merge(l, { ...was, songs: Object.fromEntries(mine().filter(s => !s.sample).map(s => [s.id, s])), albums: was.albums.filter(x => !x.sample), artists: was.artists.filter(x => !x.sample), playlists: was.playlists.filter(x => !x.sample) }); }
    for (const s of sample) l.songs[s.id] ||= s;
    for (const k of ['albums', 'artists', 'playlists']) l[k].push(...was[k].filter(x => x.sample));
    l.dirty = was.dirty; lib = l; sync = 'on'; saveLib(); draw(); push();
  } catch { sync = 'error'; drawSync(); }
}
async function connect() {
  const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]).catch(() => []);
  const id = await user?.id?.().catch(() => null); if (!db || !id) return;
  col = Lib.cloud(db.collection('data/users/' + id)); col.watch(pull, () => { sync = 'error'; drawSync(); });
}

// ---- adding audio ----
const readTags = f => new Promise(res => { try { jsmediatags.read(f, { onSuccess: r => res(r.tags || {}), onError: () => res({}) }); } catch { res({}); } });
async function remember(id, blob, art) {
  const rec = { blob, art: art || null, size: blob.size };
  try { await S.set('audio', id, rec); } catch { canStore = false; }
  const old = have.get(id); if (old?.art) URL.revokeObjectURL(old.art);
  have.set(id, { size: blob.size, art: art ? URL.createObjectURL(art) : null, ...(!canStore && { mem: blob }) });
}
async function addAudio(files, target) {
  const lrc = [...files].filter(f => /\.lrc$/i.test(f.name)); if (lrc.length) { files = [...files].filter(f => !lrc.includes(f)); if (files.length) await addAudio(files, target); return addLrc(lrc); }
  files = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|flac|wav|ogg|opus)$/i.test(f.name));
  if (!files.length) return toast('Those were not audio files. MP3, M4A, FLAC, WAV and OGG work.');
  navigator.storage?.persist?.().catch(() => {});
  let hit = 0, n = 0;
  for (const f of files) {
    busy = `Adding ${++n} of ${files.length}`; drawSync();
    const g = await readTags(f), base = f.name.replace(/\.[^.]+$/, '').replace(/^\d{1,3}[\s._-]+(?=\D)/, ''), m = base.match(/^(.+?)\s+[-–]\s+(.+)$/);
    const t = (g.title || '').trim() || (m ? m[2] : base), a = (g.artist || '').trim() || (m ? m[1] : '');
    let id = target && files.length === 1 ? target : Lib.match(lib, t, a);
    if (id) hit++; else id = Lib.put(lib, { t, a, al: (g.album || '').trim() }, { own: 1 });
    delete lib.songs[id].sample;
    const inside = typeof g.lyrics === 'string' ? g.lyrics : g.lyrics?.lyrics; if (inside?.trim() && !(await S.get('kv', 'ly:' + id).catch(() => null))) await saveWords(id, inside);
    const art = g.picture?.data ? new Blob([new Uint8Array(g.picture.data)], { type: /^image\/(png|jpeg|gif|webp)$/.test(g.picture.format) ? g.picture.format : 'image/jpeg' }) : null;
    await remember(id, f, art);
  }
  busy = ''; changed();
  toast(canStore ? `${plural(files.length, 'song')} saved on this device${hit ? `, ${hit} matched to your list` : ''}.` : 'Added, but this browser would not store the files, so they last until you close the page.');
}
// ---- lyrics: kept on this device, from files the person has, or typed in ----
let words1 = { id: null, l: null }, timing = null, held = 0, lit = -2;
async function saveWords(id, text) { await S.set('kv', 'ly:' + id, text).catch(() => {}); if (cur === id) { words1 = { id, l: Lyrics.parse(text) }; drawWords(); } }
async function loadWords(id) { const t = await S.get('kv', 'ly:' + id).catch(() => null); if (cur !== id) return; words1 = { id, l: t ? Lyrics.parse(t) : Lyrics.DEMO[id] || null }; timing = null; drawWords(); }
async function addLrc(files) {
  let n = 0, miss = 0;
  for (const f of files) {
    const text = await f.text(), g = Lyrics.parse(text).tags, m = f.name.replace(/\.lrc$/i, '').replace(/^\d{1,3}[\s._-]+(?=\D)/, '').match(/^(?:(.+?)\s+[-–]\s+)?(.+)$/), id = Lib.match(lib, g.ti || m[2], g.ti ? g.ar : m[1]);
    if (id) { await saveWords(id, text); n++; } else miss++;
  }
  toast(n ? `Lyrics added to ${plural(n, 'song')}${miss ? `, ${miss} had no matching song` : ''}.` : 'No song in your library matches those lyrics. Open the song and add them there.');
}
function drawWords() {
  const e = $('words'); if (!e) return; const l = words1.id === cur ? words1.l : null; lit = -2; held = 0;
  if (timing) e.innerHTML = `<div class="wbar"><p>Play the song and tap as each line begins.</p></div><div class="lines2">${timing.lines.map((x, i) => `<p data-l="${i}" class="${i < timing.i ? 'past' : i === timing.i ? 'lit' : ''}">${esc(x.x) || '&nbsp;'}</p>`).join('')}</div><div class="wbar"><button class="btn" data-do="ly-tap">${timing.i < timing.lines.length ? 'This line starts now' : 'Save'}</button><button class="btn alt" data-do="ly-redo">Back one</button><button class="btn alt" data-do="ly-stop">Cancel</button></div>`;
  else if (!l) e.innerHTML = `<div class="nowords"><h3>No lyrics yet</h3><p>Add an .lrc lyrics file, or type in words you have. You can then tap along to time them.</p><button class="btn" data-do="ly-edit">Add lyrics</button></div>`;
  else e.innerHTML = `<div class="lines2${l.sync ? ' sync' : ''}">${l.lines.map((x, i) => l.sync ? `<button data-l="${i}" data-do="ly-go" data-id="${x.s}">${esc(x.x) || '♪'}</button>` : `<p>${esc(x.x) || '&nbsp;'}</p>`).join('')}</div><div class="wbar">${l.demo ? '<small>Made-up lines for this demo song.</small>' : l.sync ? `<button class="find" data-do="ly-shift" data-id="-0.5">Earlier</button><button class="find" data-do="ly-shift" data-id="0.5">Later</button>` : '<button class="btn" data-do="ly-time">Tap along to time them</button>'}${l.demo ? '' : '<button class="find" data-do="ly-edit">Edit</button>'}</div>`;
  if (timing) e.querySelector('.lit')?.scrollIntoView({ block: 'center' }); else follow(true);
}
// Light up the current line and keep it in the middle, unless the person has just scrolled.
function follow(jump) {
  const l = words1.id === cur && words1.l, box = $('words')?.querySelector('.lines2.sync'); if (!l?.sync || !box || !box.clientHeight || timing) return;
  const i = Lyrics.at(l, audio.currentTime); if (i === lit) return; lit = i;
  [...box.children].forEach((e, n) => { e.classList.toggle('lit', n === i); e.classList.toggle('past', n < i); if (n === i) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
  if (Date.now() < held) return;
  const e = box.children[Math.max(0, i)]; box.scrollTo({ top: e.offsetTop - box.clientHeight / 2 + e.offsetHeight / 2, behavior: jump === true || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
(function beat() { if (!audio.paused && !$('now').hidden) follow(); requestAnimationFrame(beat); })();
for (const k of ['wheel', 'touchmove']) document.addEventListener(k, e => { if (e.target.closest?.('.lines2')) held = Date.now() + 4000; }, { passive: true });

async function keepDemo(id) {
  try { const r = await fetch(demo(id).src); if (!r.ok) throw 0; await remember(id, await r.blob()); toast(canStore ? 'Saved on this device.' : 'This browser would not store the file.'); }
  catch { toast('Could not save that one. Check your connection and try again.'); }
  draw();
}
async function importList(files) {
  busy = 'Reading your library'; draw();
  let r; try { r = await Lib.parse([...files]); } catch { r = null; }
  busy = ''; take(r, 'No songs found in that file. Choose the zip from Spotify, or a CSV with track and artist columns.');
}
function take(r, none) {
  if (!r || !(r.songs.length + r.albums.length + r.artists.length + r.playlists.length)) { draw(); return toast(none); }
  setTimeout(hunt, 1500); clearSample(); const n = Lib.add(lib, r); tab = 'all'; filter = 'all'; q = ''; go('library'); changed();
  if (r.plays && !r.albums.length && !r.artists.length) return toast(`${plural(n, 'new song')} brought in from ${plural(r.plays, 'play')} on Spotify. Your most played are in a playlist.`);
  toast(`${plural(n, 'new song')}, ${plural(r.albums.length, 'album')}, ${plural(r.artists.length, 'artist')} and ${plural(r.playlists.length, 'playlist')} brought in.`);
}
function clearSample() {
  for (const s of mine()) if (s.sample) delete lib.songs[s.id];
  for (const k of ['albums', 'artists', 'playlists']) lib[k] = lib[k].filter(x => !x.sample);
}

// ---- playing ----
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
function playList(ids, start, shuffle) {
  const can = ids.filter(id => ready(song(id))), films = can.filter(id => !song(id).src && !song(id).au);
  if (start ? !playable(song(start)) : can.filter(id => !playable(song(id))).length * 2 >= can.length && can.length) {
    if (shuffle) prefs.shuffle = true;
    const l = !prefs.shuffle ? films : start ? [start, ...mix(films.filter(x => x !== start))] : [...mix(films.filter(id => song(id).yt)), ...mix(films.filter(id => !song(id).yt))];
    return watch(l.map(song), Math.max(0, l.indexOf(start)));
  }
  ids = can.filter(id => playable(song(id)));
  if (!ids.length) return toast(Online.on && !prefs.ytKey ? 'First let Nightreel find the videos, under Add music.' : 'Nothing here has audio yet. Add your own files to play these.');
  if (shuffle) prefs.shuffle = true;
  order = ids; start = start || (prefs.shuffle ? ids[Math.floor(Math.random() * ids.length)] : ids[0]);
  queue = prefs.shuffle ? [start, ...mix(ids.filter(x => x !== start))] : [...ids];
  load(queue.indexOf(start));
}
let loading = 0;
async function load(i, start = true) {
  at = i; cur = queue[i]; const s = song(cur), n = ++loading; if (!s) return;
  let src = s.src;
  if (have.has(cur)) { const b = have.get(cur).mem || (await S.get('audio', cur).catch(() => null))?.blob; if (n !== loading) return; if (b) src = URL.createObjectURL(b); }
  if (url) URL.revokeObjectURL(url); url = src?.startsWith('blob:') ? src : null;
  if (!src && s.au && Online.on) src = Online.stream(s.au);
  loadWords(cur);
  if (!src) return toast('That file is missing from this device. Add it again to play it.');
  audio.src = src; if (start) audio.play().catch(e => { if (e.name === 'NotSupportedError') toast('This browser cannot play that file type.'); });
  if (start) { prefs.recent = [cur, ...prefs.recent.filter(x => x !== cur)].slice(0, 30); savePrefs(); }
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.t, artist: s.a, album: s.al });
  draw();
}
function next(auto) {
  if (at < 0) return;
  if (auto && prefs.repeat === 'one') { audio.currentTime = 0; return audio.play(); }
  if (at + 1 < queue.length) return load(at + 1);
  if (auto && prefs.repeat === 'off') return drawPlay();
  load(0);
}
const prev = () => audio.currentTime > 3 || at <= 0 ? audio.currentTime = 0 : load(at - 1);
const toggle = () => cur ? (audio.paused ? audio.play().catch(() => {}) : audio.pause()) : playList(DEMO.map(d => d.id));
audio.onended = () => next(true); audio.onpause = () => drawPlay(); audio.onplay = () => { tube?.pauseVideo?.(); drawPlay(); };
audio.onerror = () => { if (cur && audio.src) toast('This browser cannot play that file.'); };
// A song counts as played after 10 seconds, or a third of a short one. The place in it is saved as it plays.
let counted = 0, noted = 0;
function note() { if (!cur || !song(cur)) return; const from = Math.max(0, at - 20); prefs.resume = { id: cur, t: audio.currentTime, d: audio.duration || 0, queue: queue.slice(from, at + 180), order: order.slice(0, 400) }; noted = Date.now(); savePrefs(); }
addEventListener('pagehide', note); audio.addEventListener('pause', note);
audio.addEventListener('timeupdate', () => {
  if (counted !== loading && audio.currentTime > Math.min(10, (audio.duration || 30) / 3)) { counted = loading; prefs.plays[cur] = (prefs.plays[cur] || 0) + 1; prefs.last[cur] = Date.now(); note(); }
  else if (!audio.paused && Date.now() - noted > 5000) note();
});
async function resume() {
  const r = prefs.resume; if (cur) return toggle(); if (!r || !playable(song(r.id))) return;
  queue = r.queue.filter(id => playable(song(id))); order = r.order.filter(id => playable(song(id)));
  const go = () => { audio.removeEventListener('loadedmetadata', go); if (cur === r.id && r.t < (audio.duration || 0) - 3) audio.currentTime = r.t; };
  audio.addEventListener('loadedmetadata', go); await load(queue.indexOf(r.id));
}
audio.ontimeupdate = audio.onloadedmetadata = () => {
  const d = audio.duration || 0, p = d ? audio.currentTime / d * 100 : 0;
  for (const e of document.querySelectorAll('.seek')) { if (e.dataset.hold) continue; e.value = p; e.style.setProperty('--p', p + '%'); e.setAttribute('aria-valuetext', fmt(audio.currentTime)); }
  for (const e of document.querySelectorAll('.el')) e.textContent = fmt(audio.currentTime);
  for (const e of document.querySelectorAll('.du')) e.textContent = fmt(d);
  for (const e of document.querySelectorAll('.prog')) e.style.width = p + '%';
};
if ('mediaSession' in navigator) for (const [k, f] of [['play', toggle], ['pause', toggle], ['nexttrack', () => next()], ['previoustrack', prev], ['seekto', e => audio.currentTime = e.seekTime]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}

// ---- views ----
const row = s => `<li class="row${ready(s) ? '' : ' off'}${s.id === cur ? ' cur' : ''}"><button class="go" data-do="${ready(s) ? 'play' : 'find'}" data-id="${esc(s.id)}">${artOf(s)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(s.a || 'Unknown artist')}</small></span></button>
${have.has(s.id) ? `<span class="ib" role="img" aria-label="Saved on this device">${ic('saved')}</span>` : s.src ? ib('keep', 'get', `Save ${s.t} on this device`, { id: s.id }) : ready(s) ? '' : `<button class="find" data-do="find" data-id="${esc(s.id)}">Get it</button>`}${ib('menu', 'more', `More for ${s.t}`, { id: s.id })}</li>`;
let listed = [];
const list = a => { listed = a.map(s => s.id); return `<ul>${a.slice(0, shown).map(row).join('')}</ul>${a.length > shown ? `<div class="acts"><button class="btn alt" data-do="more">Show more of ${a.length.toLocaleString()}</button></div>` : ''}`; };
const card = (kind, id, name, sub, round) => `<div class="card${round ? ' round' : ''}"><button data-do="${kind}" data-id="${esc(id)}">${groupArt(kind, id)}<span class="two"><b>${esc(name)}</b><small class="soft">${esc(sub)}</small></span></button><button class="ib play mini" data-do="start" data-kind="${kind}" data-id="${esc(id)}" aria-label="Play ${esc(name)}">${ic('play', 1)}</button></div>`;
const songCard = s => `<div class="card${ready(s) ? '' : ' off'}"><button data-do="${ready(s) ? 'play-from' : 'find'}" data-id="${esc(s.id)}">${artOf(s)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(ready(s) ? s.a : 'Get it, ' + s.a)}</small></span></button></div>`;
const uniq = (extra, field) => { const m = new Map(); for (const s of [...mine(), ...DEMO]) { const n = field === 'a' ? Lib.first(s.a).trim() : s.al; if (n) { const k = Lib.norm(n) || n; const o = m.get(k) || { n, a: Lib.first(s.a).trim(), c: 0 }; o.c++; m.set(k, o); } } for (const x of extra) { const k = Lib.norm(x.n) || x.n; if (!m.has(k)) m.set(k, { n: x.n, a: x.a || '', c: 0 }); } return [...m.values()].sort((a, b) => a.n.localeCompare(b.n)); };
const albums = () => uniq(lib.albums, 'al'), artists = () => uniq(lib.artists, 'a');
const hit = (s, w) => w.every(x => (s.t + ' ' + s.a + ' ' + s.al).toLowerCase().includes(x));
const words = () => q.toLowerCase().split(/\s+/).filter(Boolean);
const count = c => c ? plural(c, 'song') : 'Saved in your list';
const syncText = () => busy || { on: 'Song list synced to your devices', local: 'Song list saved on this device', error: 'Sync paused, saved on this device' }[sync];
// Collections: liked songs, playlists, albums and artists, all opened and drawn the same way.
const LIKED = 'Liked songs', same = (x, k) => (Lib.norm(x) || x) === k;
const groupArt = (kind, id) => kind === 'liked' ? HEART : kind === 'tape' ? tapeArt(id) : cover(id);
// Tapes are mixes made on this device from the person's own library. They change each day.
const TAPES = { today: ["Today's tape", 'A new mix every day'], worn: ['Worn-out tape', 'What you play most'], dusty: ['Dusty tape', 'Not played lately'], fresh: ['Fresh tape', 'Just added'] };
const tapeName = id => TAPES[id]?.[0] || `${id.slice(7)} tape`;
const seeded = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const today = () => new Date().toDateString();
const pool = () => { const m = mine(); return m.filter(ready).length < 5 ? [...m, ...DEMO] : m; };
function related(seed, all) {
  const near = new Map(); for (const p of lib.playlists) if (p.ids.includes(seed.id)) for (const id of p.ids) near.set(id, (near.get(id) || 0) + 3);
  const a = Lib.norm(Lib.first(seed.a)), al = Lib.norm(seed.al);
  return all.filter(s => s.id !== seed.id).map(s => [(near.get(s.id) || 0) + (a && Lib.norm(Lib.first(s.a)) === a ? 4 : 0) + (al && Lib.norm(s.al) === al ? 2 : 0), s]).filter(x => x[0]).map(x => [x[0] + (liked(x[1]) ? 1 : 0) + (ready(x[1]) ? .5 : 0), x[1]]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
}
function tapeSongs(id) {
  const all = pool(), r = seeded(id + today()), dawn = new Date().setHours(0, 0, 0, 0), rank = f => all.map(s => [f(s), s]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  let a;
  if (id === 'today') a = rank(s => r() + (liked(s) ? .3 : 0) + (prefs.plays[s.id] || s.hp > 9 ? .2 : 0) + .01);
  else if (id === 'worn') a = rank(plays);
  else if (id === 'dusty') a = rank(s => !(last(s) >= dawn - 14 * 864e5) || last(s) >= dawn && plays(s) === 1 ? r() + .01 : 0);
  else if (id === 'fresh') a = rank(s => s.ad || 0);
  else { const n = id.slice(7), k = Lib.norm(n) || n, own = all.filter(s => same(Lib.first(s.a), k)), ids = new Set(own.map(s => s.id)); a = [...own, ...(own[0] ? own.slice(0, 5).flatMap(s => related(s, all)).filter(s => !ids.has(s.id) && ids.add(s.id)) : [])]; a = a.map(s => [r(), s]).sort((x, y) => x[0] - y[0]).map(x => x[1]); }
  return [...a.filter(ready), ...a.filter(s => !ready(s))].slice(0, 30);
}
function tapes() {
  const by = new Map(); for (const s of mine()) { const n = Lib.first(s.a).trim(); if (n) by.set(n, (by.get(n) || 0) + 1 + 3 * plays(s)); }
  const names = [...by].filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => 'artist:' + x[0]);
  return ['today', 'worn', ...names, 'dusty', 'fresh'].map(id => ({ id, songs: tapeSongs(id) })).filter(t => t.songs.length >= 3);
}
function tapeArt(id) {
  const c = PAL[Math.floor(seeded(id)() * PAL.length)];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="${c[0]}" d="M0 0H100V100H0z"/><path fill="${c[3]}" d="M0 100L100 30V100z"/><g transform="rotate(-9 50 50)"><rect x="13" y="27" width="74" height="48" rx="5" fill="${c[2]}"/><path fill="${c[1]}" d="M19 32H81V60H19z"/><rect x="30" y="39" width="40" height="15" rx="7.500" fill="${c[3]}"/><circle cx="38" cy="46.500" r="5" fill="${c[2]}"/><circle cx="62" cy="46.500" r="5" fill="${c[2]}"/><path fill="${c[3]}" d="M32 75L35 65H65L68 75z"/></g></svg>`;
}
function groupSongs(kind, id) {
  if (kind === 'tape') return tapeSongs(id);
  if (kind === 'liked') return [...mine(), ...DEMO].filter(liked).sort(cmp);
  if (kind === 'playlist') return (lib.playlists.find(p => p.n === id)?.ids || []).map(song).filter(Boolean);
  const k = Lib.norm(id) || id; return [...mine(), ...DEMO].filter(s => same(kind === 'album' ? s.al : Lib.first(s.a), k)).sort(cmp);
}
const everything = () => [{ k: 'liked', n: LIKED, sub: plural([...mine(), ...DEMO].filter(liked).length, 'song') }, ...lib.playlists.map(p => ({ k: 'playlist', n: p.n, sub: `Playlist, ${plural(p.ids.length, 'song')}` })),
  ...albums().map(x => ({ k: 'album', n: x.n, sub: x.a ? `Album by ${x.a}` : 'Album' })), ...artists().map(x => ({ k: 'artist', n: x.n, sub: 'Artist' }))];
// What was opened last comes first, then the rest in order.
function ranked(all = everything()) {
  const at = new Map(prefs.groups.map((g, i) => [g, i])), w = x => at.get(x.k + ' ' + x.n) ?? 99;
  return all.map((x, i) => [w(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
const isNow = x => view.n === 'group' && view.kind === x.k && view.id === x.n;
const line = x => `<li><button class="line${x.k === 'artist' ? ' round' : ''}" data-do="${x.k}" data-id="${esc(x.n)}"${isNow(x) ? ' aria-current="page"' : ''}>${groupArt(x.k, x.n)}<span class="two"><b>${esc(x.n)}</b><small class="soft">${esc(x.sub)}</small></span></button></li>`;
// ---- Home is a grid of widgets. The layout is a list of { id, w, off }, where w is how many of six columns it takes. ----
const small = matchMedia('(max-width:859px)');
const SIZES = { 2: 'Small', 3: 'Half', 4: 'Wide', 6: 'Full' }, sizes = () => small.matches ? [2, 6] : [2, 3, 4, 6], width = w => small.matches && w > 2 ? 6 : w;
const standard = () => [['carry', 3], ['quick', 3], ['tapes', 6], ['dip', 2], ['top', 2], ['queue', small.matches ? 6 : 2], ['recent', 3], ['because', 3], ['playlists', 3], ['artists', 3], ['albums', 6], ['ready', 6]].map(([id, w]) => ({ id, w }));
function layout() {
  const std = standard(); if (!Array.isArray(prefs.home)) return std;
  const known = prefs.home.filter((x, i, a) => std.some(y => y.id === x.id) && SIZES[x.w] && a.findIndex(y => y.id === x.id) === i);
  return [...known, ...std.filter(x => !known.some(y => y.id === x.id)).map(x => ({ ...x, off: 1 }))];
}
let editing = false, undo = [], drag = null, stale = false;
const say = t => { $('live').textContent = t; };
function arrange(next, msg) { undo.push(prefs.home); prefs.home = next; savePrefs(); draw(); if (msg) say(msg); }
const slider = (name, inner, none) => inner ? `<div class="shelf one" data-set data-shelf="${esc(name)}">${inner}</div>` : `<p class="soft none">${none}</p>`;
const mini = a => `<ul class="lines" data-set>${a.map(s => `<li><button class="line" data-do="${ready(s) ? 'play-from' : 'find'}" data-id="${esc(s.id)}">${artOf(s)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(s.a)}</small></span></button></li>`).join('')}</ul>`;
const DIP = `<svg class="gum" viewBox="0 0 120 120" aria-hidden="true"><path fill="#a18a78" d="M30 78H90L98 112H22z"/><path fill="#7f6959" d="M66 78H90L98 112H74z"/><circle cx="60" cy="46" r="40" fill="#b1aaa0"/>${[[42, 62, 0], [58, 68, 1], [75, 62, 2], [34, 46, 3], [50, 50, 4], [67, 50, 0], [84, 46, 1], [44, 34, 2], [60, 34, 3], [75, 33, 4]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8.500" fill="${[R, T, K, '#7f6959', '#5a2a24'][c]}"/>`).join('')}<rect x="44" y="2" width="32" height="9" rx="4" fill="#a18a78"/><circle cx="60" cy="92" r="8" fill="#2f110f"/><path fill="#b1aaa0" d="M54 90.500h12v3H54z"/></svg>`;
function widgets() {
  const all = mine(), only = prefs.only, ok = a => a.some(ready), fit = x => !only || ok(groupSongs(x.k, x.n)), names = t => [...new Set(t.songs.map(s => Lib.first(s.a)).filter(Boolean))].slice(0, 3).join(', ');
  let ts; const mixes = () => ts ||= tapes().filter(t => !only || ok(t.songs)), rec = prefs.recent.map(song).filter(ready);
  return {
    carry: { n: 'Carry on', bare: 1, body() {
      const r = prefs.resume, left = song(cur) || (r && playable(song(r.id)) ? song(r.id) : null), first = left ? null : mixes()[0];
      if (left) return `<div class="hero" style="--tint:${deep(left.al || left.a || left.t)}">${tape(left.t, left.a)}<div><p>Pick up where you left off</p><h2>${esc(left.t)}</h2><p>${esc(left.a)}${!cur && r.d - r.t > 3 ? `, ${fmt(r.d - r.t)} left` : ''}</p><div class="acts"><button class="btn" id="hero-go" data-do="resume">${ic('play', 1)}Carry on</button></div></div></div>`;
      return first ? `<div class="hero" style="--tint:#2f110f">${tape(tapeName(first.id), names(first))}<div><p>${TAPES[first.id]?.[1] || 'Made from your library'}</p><h2>${esc(tapeName(first.id))}</h2><p>${esc(names(first))}</p><div class="acts"><button class="btn" data-do="start" data-kind="tape" data-id="${esc(first.id)}">${ic('play', 1)}Play</button></div></div></div>` : '<p class="soft none">The last song you played waits here.</p>'; } },
    quick: { n: 'Shortcuts', bare: 1, body() {
      const q = ranked().filter(x => x.k !== 'liked' || groupSongs('liked').length).filter(fit).slice(0, 8);
      return q.length ? `<div class="quick">${q.map(x => `<div><button data-do="${x.k}" data-id="${esc(x.n)}">${groupArt(x.k, x.n)}<b>${esc(x.n)}</b></button><button class="ib play mini" data-do="start" data-kind="${x.k}" data-id="${esc(x.n)}" aria-label="Play ${esc(x.n)}">${ic('play', 1)}</button></div>`).join('')}</div>` : '<p class="soft none">Playlists and albums you open show up here.</p>'; } },
    tapes: { n: 'Your tapes', sub: 'Mixed from your library, fresh each day', slide: 1, body: () => slider('Your tapes', mixes().map(t => card('tape', t.id, tapeName(t.id), TAPES[t.id]?.[1] || names(t))).join(''), 'Add a few songs and your mixes appear here.') },
    dip: { n: 'Lucky dip', body: () => `<button class="dip" data-do="dip" aria-label="Lucky dip, play a surprise song">${DIP}<span>Play a surprise from your music</span></button>` },
    top: { n: 'Most played', body() { const a = [...all, ...DEMO, ...ext.values()].filter(s => plays(s) && (ready(s) || !only && s.hp)).sort((x, y) => plays(y) - plays(x)).slice(0, 4); return a.length ? mini(a) : '<p class="soft none">Your favourites line up here as you listen.</p>'; } },
    queue: { n: 'Up next', body: () => cur && at < queue.length - 1 ? `<ul class="lines">${queue.slice(at + 1, at + 5).map((id, i) => [song(id), at + 1 + i]).filter(x => x[0]).map(([s, i]) => `<li><button class="line" data-do="jump" data-id="${i}">${artOf(s)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(s.a)}</small></span></button></li>`).join('')}</ul>` : '<p class="soft none">Play something and the next songs show here.</p>' },
    recent: { n: 'Recently played', slide: 1, body: () => slider('Recently played', rec.slice(0, 14).map(songCard).join(''), 'Songs you play show up here.') },
    because: (() => { let hit; for (const s of rec) { const a = related(s, pool()).filter(x => !only || ready(x)).slice(0, 14); if (a.length >= 3) { hit = [s, a]; break; } }
      return { n: 'Suggestions', h: hit && `Because you played ${hit[0].t}`, slide: 1, body: () => slider('Suggestions', hit?.[1].map(songCard).join(''), 'Play a few songs and suggestions from your library appear here.') }; })(),
    playlists: { n: 'Your playlists', tab: 'playlists', slide: 1, body: () => slider('Your playlists', lib.playlists.map(p => ({ k: 'playlist', n: p.n, c: p.ids.length })).filter(fit).slice(0, 14).map(p => card('playlist', p.n, p.n, plural(p.c, 'song'))).join(''), 'No playlists yet. Make one in Library.') },
    artists: { n: 'Your artists', tab: 'artists', slide: 1, body: () => slider('Your artists', artists().map(x => ({ ...x, k: 'artist' })).filter(fit).sort((a, b) => b.c - a.c).slice(0, 14).map(x => card('artist', x.n, x.n, count(x.c), 1)).join(''), 'Your artists show up here.') },
    albums: { n: 'Your albums', tab: 'albums', slide: 1, body: () => slider('Your albums', ranked(albums().map(x => ({ ...x, k: 'album' })).filter(fit)).slice(0, 14).map(x => card('album', x.n, x.n, x.a || count(x.c))).join(''), 'Your albums show up here.') },
    ready: { n: 'Ready to play', body: () => list([...all.filter(x => have.has(x.id)).sort(cmp).slice(0, 20), ...DEMO]) + '<p class="soft"><small>The five demo songs were generated for this prototype.</small></p>' }
  };
}
function drawWidget(x, W, i, n) {
  const w = W[x.id], k = width(x.w), t = w.h || w.n;
  const head = editing ? `<div class="grip"><span class="hold">${ic('move')}<b>${esc(w.n)}</b></span><span class="tools">${ib('w-back', 'back', `Move ${w.n} earlier`, { id: x.id })}${ib('w-fwd', 'fwd', `Move ${w.n} later`, { id: x.id })}<button class="size" data-do="w-size" data-id="${x.id}" aria-label="Size of ${esc(w.n)}: ${SIZES[k]}. Change size">${SIZES[k]}</button>${ib('w-hide', 'hide', `Hide ${w.n}`, { id: x.id })}</span></div>`
    : w.bare ? '' : `<div class="head"><div><h2>${esc(t)}</h2>${w.sub ? `<p class="soft">${esc(w.sub)}</p>` : ''}</div><span>${w.tab ? `<button class="find" data-do="show" data-id="${w.tab}">Show all</button>` : ''}${x.id === 'ready' ? '<button class="find" data-do="pick-audio">Add audio files</button>' : ''}${w.slide ? `<span class="arrows">${ib('slide', 'back', `Earlier in ${t}`, { id: -1 })}${ib('slide', 'fwd', `More in ${t}`, { id: 1 })}</span>` : ''}</span></div>`;
  return `<section class="blk w w${k}${w.bare ? ' bare' : ''}" data-w="${x.id}" aria-label="${esc(t)}" style="order:${i}">${head}<div class="wb"${editing ? ' inert' : ''}>${w.body()}</div>${editing ? '<i class="edge" aria-hidden="true"></i>' : ''}</section>`;
}
// Dragging only changes the CSS order, so the element under a finger is never replaced. The list is saved on release.
function dragStart(e) {
  if (!editing || e.button || e.target.closest('button')) return;
  const el = e.target.closest('.w'); if (!el || (e.pointerType !== 'mouse' && !e.target.closest('.hold,.edge'))) return;
  e.preventDefault();
  drag = { el, id: el.dataset.w, pid: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, edge: !!e.target.closest('.edge'), order: layout().filter(x => !x.off).map(x => x.id), last: null, w: null };
  requestAnimationFrame(dragTick);
}
function dragTick() {
  if (!drag) return; const m = $('main'), r = m.getBoundingClientRect();
  if (drag.ghost) { const v = drag.py < r.top + 60 ? -10 : drag.py > r.bottom - 60 ? 10 : 0; if (v) { m.scrollTop += v; dragOver(); } }
  requestAnimationFrame(dragTick);
}
function flip(fn) {
  const els = [...document.querySelectorAll('.grid .w')], was = els.map(e => e.getBoundingClientRect()); fn();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) els.forEach((e, i) => { const n = e.getBoundingClientRect(), dx = was[i].left - n.left, dy = was[i].top - n.top; if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 160, easing: 'ease-out' }); });
}
function dragOver() {
  const els = [...document.querySelectorAll('.grid .w')], t = els.find(e => { const l = e.offsetLeft, p = e.offsetParent.getBoundingClientRect(), x = drag.px - p.left, y = drag.py - p.top; return x >= l && x <= l + e.offsetWidth && y >= e.offsetTop && y <= e.offsetTop + e.offsetHeight; }), id = t?.dataset.w;
  if (!id || id === drag.id) { if (id) drag.last = null; return; }
  if (id === drag.last) return; drag.last = id;
  const o = drag.order, to = o.indexOf(id); o.splice(o.indexOf(drag.id), 1); o.splice(to, 0, drag.id);
  flip(() => els.forEach(e => e.style.order = o.indexOf(e.dataset.w)));
}
function dragMove(e) {
  if (!drag || e.pointerId !== drag.pid) return; drag.px = e.clientX; drag.py = e.clientY;
  if (drag.edge) {
    const g = drag.el.parentElement, want = (e.clientX - drag.el.getBoundingClientRect().left) / g.clientWidth * 6, w = sizes().reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a);
    drag.el.classList.add('held'); if (w !== (drag.w || 0)) { drag.w = w; flip(() => { drag.el.className = drag.el.className.replace(/\bw\d\b/, 'w' + w); }); drag.el.querySelector('.size').textContent = SIZES[w]; } return;
  }
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const c = document.createElement('div'); c.className = 'ghost'; c.append(drag.el.querySelector('.hold').cloneNode(true)); document.body.append(c); drag.ghost = c; drag.el.classList.add('held');
  }
  drag.ghost.style.transform = `translate(${e.clientX - 30}px,${e.clientY - 24}px)`; dragOver();
}
function dragEnd(e, drop = true) {
  if (!drag || (e && e.pointerId !== drag.pid)) return; const d = drag; drag = null; d.ghost?.remove();
  const now = layout(), y = $('main').scrollTop;
  if (drop && d.w && d.w !== width(now.find(x => x.id === d.id).w)) arrange(now.map(x => x.id === d.id ? { ...x, w: d.w } : x), `${SIZES[d.w]} size`);
  else if (drop && d.ghost && d.order.some((id, i) => id !== now.filter(x => !x.off)[i].id)) arrange([...d.order.map(id => now.find(x => x.id === id)), ...now.filter(x => x.off)], `Moved to place ${d.order.indexOf(d.id) + 1} of ${d.order.length}`);
  else if (d.ghost || d.w || stale) draw();
  stale = false; $('main').scrollTop = y;
}
document.addEventListener('pointerdown', dragStart); document.addEventListener('pointermove', dragMove);
document.addEventListener('pointerup', dragEnd); document.addEventListener('pointercancel', e => dragEnd(e, false));
small.addEventListener('change', () => draw());
function results() {
  const w = words();
  if (!w.length) {
    const big = artists().sort((a, b) => b.c - a.c).slice(0, 8);
    return `<h2>Browse your music</h2><div class="browse">${[['show', 'songs', 'Songs'], ['show', 'albums', 'Albums'], ['show', 'artists', 'Artists'], ['show', 'playlists', 'Playlists'], ['show-filter', 'here', 'Ready to play'], ['show-filter', 'need', 'Needs audio']].map(([d, i, n], x) => `<button data-do="${d}" data-id="${i}" style="${tileStyle(x)}"><b>${n}</b>${cover(n)}</button>`).join('')}</div>
<h2>Artists you have most of</h2><div class="browse">${big.map((x, i) => `<button data-do="artist" data-id="${esc(x.n)}" style="${tileStyle(i + 1)}"><b>${esc(x.n)}</b>${cover(x.n)}</button>`).join('')}</div>`;
  }
  const all = [...mine(), ...DEMO].filter(s => hit(s, w)).sort((a, b) => ready(b) - ready(a) || cmp(a, b)), g = everything().filter(x => w.every(y => x.n.toLowerCase().includes(y))).slice(0, 12);
  return all.length + g.length ? `${all.length ? `<h2>Songs</h2>${list(all)}` : ''}${g.length ? `<h2>Albums, artists and playlists</h2><ul class="lines">${g.map(line).join('')}</ul>` : ''}` : `<p class="soft">Nothing in your library matches “${esc(q)}”. <button class="find" data-do="go" data-id="add">Add music</button></p>`;
}
// ---- any artist, online ----
let web = { q: '', state: '' }, webT, page = {};
function webBlock() {
  const k = encodeURIComponent(q), out = (h, t) => `<a class="btn alt" target="_blank" rel="noopener" href="${h}">${t}</a>`;
  if (!Online.on) return `<section class="panel beyond"><h2>Beyond your library</h2><p>Looking up every artist needs Nightreel to have its own web address, because this page may not contact music services. Until then, look for “${esc(q)}” here:</p><div class="acts">${out('https://www.youtube.com/results?search_query=' + k, 'YouTube')}${out('https://open.spotify.com/search/' + k, 'Free Spotify')}</div></section>`;
  if (web.q !== q.trim() || web.state === 'wait') return '<h2>Everywhere</h2><p class="soft">Looking up artists…</p>';
  if (web.state === 'fail') return '<h2>Everywhere</h2><p class="soft">The music database did not answer. <button class="find" data-do="web-again">Try again</button></p>';
  return `${web.artists?.length ? `<h2>Artists</h2><ul class="lines">${web.artists.map(x => `<li><button class="line round" data-do="o-artist" data-id="${esc(x.id)}" data-n="${esc(x.n)}">${cover(x.n)}<span class="two"><b>${esc(x.n)}</b><small class="soft">${esc(x.sub)}</small></span></button></li>`).join('')}</ul>` : ''}${web.free?.length ? `<h2>Free to play in full</h2><ul data-set>${web.free.map(freeRow).join('')}</ul>` : ''}${web.artists?.length || web.free?.length ? '' : '<p class="soft">No artist found with that name.</p>'}`;
}
const freeRow = s => `<li class="row${s.id === cur ? ' cur' : ''}"><button class="go" data-do="play-from" data-id="${esc(s.id)}">${cover(s.a)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(s.a)}, on Audius</small></span></button>${ib('menu', 'more', `More for ${s.t}`, { id: s.id })}</li>`;
const hold = a => { for (const s of a) if (!lib.songs[s.id]) ext.set(s.id, s); return a; };
function lookUp() {
  clearTimeout(webT); if (!Online.on || !q.trim()) return;
  webT = setTimeout(async () => {
    const k = q.trim(); web = { q: k, state: 'wait' }; const [a, f] = await Promise.allSettled([Online.artists(k), Online.freeSongs(k)]); if (q.trim() !== k) return;
    web = { q: k, state: a.status === 'rejected' && f.status === 'rejected' ? 'fail' : 'done', artists: a.value, free: hold((f.value || []).slice(0, 10)) }; if ($('web')) $('web').innerHTML = webBlock();
  }, 500);
}
async function openPage(kind, id, n, a) {
  page = { kind, id, n, a, state: 'wait' }; const p = page; go('online');
  try {
    if (kind === 'artist') { p.albums = await Online.albums(id); if (page === p) { p.state = 'done'; if (view.n === 'online') draw(); } const w = Lib.norm(n); p.free = hold((await Online.freeSongs(n).catch(() => [])).filter(s => Lib.norm(s.a) === w)); }
    else p.tracks = (await Online.tracks(id)).map(t => ({ ...t, id: Lib.keyOf(t.t, a), a, al: n }));
    p.state = 'done';
  } catch { p.state = 'fail'; }
  if (page === p && view.n === 'online') draw();
}
// YouTube: one visible player on its own page. Leaving the page stops it, as YouTube requires.
let tube = null, tubeList = [], tubeAt = 0;
async function watch(list, i, auto) {
  const s = list[i]; if (!s) return; tubeList = list; tubeAt = i; const mineNow = () => view.n === 'watch' && tubeList === list && tubeAt === i;
  audio.pause(); $('main').dataset.at = ''; if (tube) { tube.destroy?.(); tube = null; } if (view.n !== 'watch') go('watch'); else draw();
  let v = lib.songs[s.id]?.yt || s.yt || null, why = '';
  if (!v && prefs.ytKey) {
    $('tube').innerHTML = '<p class="nowords">Finding the lyric video…</p>';
    try { v = await findFor(s); if (!v) why = 'No video found for this song.'; } catch (e) { why = trouble(e); }
    if (!mineNow()) return;
    if (!v && auto) { const n = list.findIndex((x, k) => k > i && (lib.songs[x.id]?.yt || x.yt)); if (n > 0) return watch(list, n, true); }
  }
  const box = $('tube'); if (!box) return;
  if (!v) { box.innerHTML = `<div class="nowords"><h3>Which video?</h3>${why ? `<p>${esc(why)}</p>` : ''}<p>Paste a YouTube link for this song. Nightreel remembers it.</p><input type="text" id="yt-link" aria-label="YouTube link" placeholder="https://www.youtube.com/watch?v=…"><div class="acts"><button class="btn" data-do="yt-use">Play</button><a class="btn alt" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(s.a + ' ' + s.t + ' lyrics')}">Find it</a>${prefs.ytKey ? '' : '<button class="btn alt" data-do="go" data-id="add">Find videos by themselves</button>'}</div></div>`; return; }
  try {
    const YT = await Online.player(); if (!mineNow()) return; box.innerHTML = '<div id="yt"></div>'; let begun = false;
    tube = new YT.Player('yt', { videoId: v, width: '100%', height: '100%', playerVars: { autoplay: 1, playsinline: 1, origin: location.origin }, events: {
      onStateChange(e) {
        if (!mineNow()) return;
        if (e.data === 1 && !begun) { begun = true; fails = 0; if (song(s.id)) { prefs.recent = [s.id, ...prefs.recent.filter(x => x !== s.id)].slice(0, 30); prefs.last[s.id] = Date.now(); savePrefs(); } }
        if (e.data === 0) { if (song(s.id)) { prefs.plays[s.id] = (prefs.plays[s.id] || 0) + 1; savePrefs(); } watch(tubeList, tubeAt + 1, true); }
      },
      // Some videos may not play on other sites. Forget it, look once more, then move on.
      onError() {
        if (!mineNow()) return; prefs.bad[v] = 1; savePrefs(); delete s.yt; if (lib.songs[s.id]) { delete lib.songs[s.id].yt; keepLib(); }
        if (++fails > 4) return toast('Several videos in a row would not play here. Try again later.');
        if (prefs.ytKey && !retried.has(s.id)) { retried.add(s.id); return watch(list, i, auto); }
        if (list[i + 1]) { toast(`${s.t} cannot play here, so the next song is on.`); return watch(list, i + 1, true); } toast('That video cannot play here. Paste another link.');
      } } });
  } catch { box.innerHTML = '<p class="nowords">YouTube did not load. Check your connection.</p>'; }
}
// ---- finding a lyric video for every song ----
// The most played songs go first. One search covers an artist with several songs; a song left over gets its own.
// Searches a day are few, so some are held back for songs the person taps.
const DAILY = 100, SPARE = 20, retried = new Set(); let fails = 0, hunting = false, huntNote = '';
const keepLib = () => { lib.dirty = 1; saveLib(); clearTimeout(dirtyT); dirtyT = setTimeout(push, 800); };
const today2 = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }); // YouTube counts its days there
const used = () => prefs.yt.day === today2() ? prefs.yt.n : 0, spend = n => { prefs.yt = { day: today2(), n }; savePrefs(); };
function trouble(e) {
  if (e.why === 'quota') { spend(DAILY); return 'Today’s free YouTube searches are used up. Nightreel carries on tomorrow.'; }
  return e.why === 'key' ? 'YouTube did not accept the key. Check that step 2 is done and the key is copied in full, under Add music.' : 'YouTube did not answer. Try again in a moment.';
}
const best = (s, vids, least) => vids.filter(v => !prefs.bad[v.id]).map(v => [Online.score(s, v), v]).filter(x => x[0] >= least).sort((a, b) => b[0] - a[0])[0]?.[1];
const link = (s, id) => { s.yt = id; s.ya = Date.now(); };
const byArtist = a => { const k = Lib.norm(Lib.first(a)); return mine().filter(s => !s.yt && !s.sample && !playable(s) && Lib.norm(Lib.first(s.a)) === k); };
async function findFor(s, least = 1) {
  if (used() >= DAILY) throw { why: 'quota' };
  spend(used() + 1); const vids = await Online.findSong(s, prefs.ytKey), v = best(s, vids, least), own = lib.songs[s.id] || s;
  for (const x of byArtist(s.a)) if (x !== own) { const y = best(x, vids, 15); if (y) link(x, y.id); }
  if (v) { link(own, v.id); s.yt = v.id; delete prefs.miss[s.id]; } else if (lib.songs[s.id]) prefs.miss[s.id] = 1;
  savePrefs(); keepLib(); return v?.id || null;
}
async function findArtist(name) {
  spend(used() + 1); const all = byArtist(name), vids = await Online.findArtist(name, prefs.ytKey), near = vids.filter(v => !prefs.bad[v.id] && all.some(s => Online.score(s, v) >= 13));
  const ok = near.length ? await Online.usable(near.map(v => v.id), prefs.ytKey) : new Set(), good = near.filter(v => ok.has(v.id));
  for (const s of all) { const v = best(s, good, 13); if (v) link(s, v.id); }
  prefs.seen[Lib.norm(name)] = 1; savePrefs(); keepLib();
}
// Saved videos are checked about once a month, and dropped when they are gone.
async function recheck() {
  const old = mine().filter(s => s.yt && !(s.ya > Date.now() - 25 * 864e5)); if (!old.length) return;
  const ok = await Online.usable([...new Set(old.map(s => s.yt))], prefs.ytKey); for (const s of old) if (ok.has(s.yt)) s.ya = Date.now(); else { delete s.yt; delete s.ya; } keepLib();
}
async function hunt() {
  if (hunting || !Online.on || !prefs.ytKey) return; hunting = true; huntNote = '';
  try {
    await recheck();
    while (prefs.ytKey && used() < DAILY - SPARE) {
      const s = mine().filter(s => !s.yt && !s.sample && !prefs.miss[s.id] && !playable(s)).sort((a, b) => plays(b) - plays(a))[0]; if (!s) break;
      const a = Lib.first(s.a).trim(); if (a && !prefs.seen[Lib.norm(a)] && byArtist(a).length > 1) await findArtist(a); else await findFor(s, 7);
      drawHunt(); await new Promise(r => setTimeout(r, 1200));
    }
  } catch (e) { huntNote = trouble(e); if (e.why !== 'quota' && e.why !== 'key') setTimeout(hunt, 3e5); }
  hunting = false; drawHunt(); if (!/watch|online/.test(view.n) && !editing && $('sheet').hidden && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) draw();
}
function huntText() {
  const all = mine().filter(s => !s.sample && !playable(s)), n = all.filter(s => s.yt).length; if (!all.length) return 'Your songs get a video once you bring your list in.';
  if (n === all.length) return `All ${plural(n, 'song')} have a video.`;
  return `${n.toLocaleString()} of ${plural(all.length, 'song')} have a video. ${huntNote || (hunting ? 'Finding more now, most played first. Keep Nightreel open.' : used() >= DAILY - SPARE ? 'That is all for today. It carries on tomorrow when Nightreel is open, and a song you tap is still looked up.' : 'The rest had no clear match. Tap one to paste a link.')}`;
}
const drawHunt = () => { if ($('yt-state')) $('yt-state').textContent = huntText(); };
setInterval(hunt, 18e5); // picks up again after midnight when left open
const V = {
  online() {
    const p = page, top = (kind, sub, round) => `<div class="top" style="--tint:${deep(p.n)}">${ib('back', 'back', 'Back')}<div class="id${round ? ' round' : ''}">${cover(p.n)}<div><p>${kind}</p><h1>${esc(p.n)}</h1><p>${esc(sub)}</p></div></div></div>`;
    const wait = p.state === 'wait' ? '<p class="soft">Loading…</p>' : p.state === 'fail' ? '<p class="soft">The music database did not answer. Go back and try again in a moment.</p>' : '';
    if (p.kind === 'artist') { const of = k => (p.albums || []).filter(x => k === 'Album' ? x.kind === k : x.kind !== 'Album'), sh = (t, a) => a.length ? `<section class="blk"><h2>${t}</h2><div class="shelf">${a.map(x => `<div class="card"><button data-do="o-album" data-id="${esc(x.id)}" data-n="${esc(x.n)}">${cover(x.n)}<span class="two"><b>${esc(x.n)}</b><small class="soft">${esc([x.y, x.kind].filter(Boolean).join(', '))}</small></span></button></div>`).join('')}</div></section>` : '';
      return `${top('Artist', p.albums ? plural(p.albums.length, 'release') : '', 1)}<div class="run"><button class="btn alt" data-do="o-keep-artist">Add to library</button></div>${wait}${p.free?.length ? `<section class="blk"><h2>Free to play in full</h2><ul data-set>${p.free.map(freeRow).join('')}</ul></section>` : ''}${sh('Albums', of('Album'))}${sh('Singles and EPs', of(''))}<p class="soft"><small>Artist and album details from MusicBrainz.</small></p>`; }
    return `${top('Album', p.a)}<div class="run"><button class="ib play" data-do="o-play" data-id="0" aria-label="Play">${ic('play', 1)}</button><button class="btn alt" data-do="o-keep-album">Add to library</button></div>${wait}<ul>${(p.tracks || []).map((s, i) => `<li class="row"><button class="go" data-do="o-play" data-id="${i}">${cover(p.n)}<span class="two"><b>${esc(s.t)}</b><small class="soft">${esc(s.a)}${playable(lib.songs[s.id]) ? ', your own file' : ', with YouTube'}</small></span></button><span class="soft">${s.d ? fmt(s.d) : ''}</span></li>`).join('')}</ul>`;
  },
  watch() {
    const s = tubeList[tubeAt] || {}; return `<div class="tv"><div>${ib('back', 'back', 'Back')}<div id="tube"></div><h1>${esc(s.t)}</h1><p class="soft">${esc(s.a)}</p><div class="run">${ib('w-prev', 'prev', 'Previous', { f: 1 })}${ib('w-next', 'next', 'Next', { f: 1 })}<button class="find" data-do="yt-change">Use another video</button></div></div><ul class="lines">${tubeList.map((x, i) => [x, i]).slice(Math.max(0, tubeAt - 2), tubeAt + 48).map(([x, i]) => `<li><button class="line" data-do="watch-at" data-id="${i}"${i === tubeAt ? ' aria-current="true"' : ''}>${cover(x.al || x.a)}<span class="two"><b>${esc(x.t)}</b><small class="soft">${esc(x.a)}</small></span></button></li>`).join('')}</ul></div>`;
  },
  home() {
    const h = new Date().getHours(), hi = h < 5 ? 'Up late?' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening', only = prefs.only, all = layout(), on = all.filter(x => !x.off), off = all.filter(x => x.off), W = widgets();
    const top = editing ? `<div class="head bar2"><div><h1>Arrange Home</h1><p class="soft">${small.matches ? 'Drag a widget by its name.' : 'Drag widgets to move them. Pull the right edge to resize.'}</p></div><div class="acts">${undo.length ? `<button class="btn alt" data-do="w-undo">${ic('undo')}Undo</button>` : ''}<button class="btn alt" data-do="w-reset">Reset</button><button class="btn" data-do="w-done">Done</button></div></div>
${off.length ? `<section class="tray" aria-label="Hidden widgets"><h2>Add back</h2><div>${off.map(x => `<button data-do="w-show" data-id="${x.id}">${ic('plus')}${esc(W[x.id].n)}</button>`).join('')}</div></section>` : ''}`
      : `<div class="head"><div class="hey">${LOGO}<h1>${hi}</h1></div><div class="opts"><div class="tabs" role="group" aria-label="Show on Home"><button data-do="only" data-id="" aria-pressed="${!only}">Everything</button><button data-do="only" data-id="1" aria-pressed="${only}">Plays now</button></div><button class="arr" data-do="w-edit">${ic('tiles')}Arrange</button></div></div>
${moving ? '<section class="bring"><div><h2>Nightreel has a new address</h2><p>Take your songs, videos, key, lyrics and Home with you in one go.</p></div><div class="acts"><button class="btn" data-do="move">Move everything</button></div></section>' : ''}${mine().length ? '' : `<section class="bring"><div><h2>Bring your Spotify library</h2><p>Your mixes and suggestions get made from your own songs, artists and playlists.</p></div><div class="acts"><button class="btn" data-do="go" data-id="add">Import from Spotify</button><button class="btn alt" data-do="sample">Try a sample library</button></div></section>`}${Online.on && !prefs.ytKey && mine().some(s => !s.sample && !s.yt && !playable(s)) ? `<section class="bring"><div><h2>Let your songs play</h2><p>One step left: a free YouTube key lets Nightreel find a lyric video for every song in your list.</p></div><div class="acts"><button class="btn" data-do="yt-setup">Set it up</button></div></section>` : ''}`;
    return `${top}<div class="grid${editing ? ' edit' : ''}">${on.map((x, i) => drawWidget(x, W, i)).join('')}</div>${on.length ? '' : '<p class="soft">Home is empty. Add a widget back, or reset it.</p>'}`;
  },
  search: () => `<div class="head"><h1>Search</h1></div><p class="stick"><input type="search" id="q" aria-label="Search your library" placeholder="${Online.on ? 'Any artist, or your own songs' : 'Songs, artists, albums or playlists'}" value="${esc(q)}" autocomplete="off"></p><div id="results">${results()}</div><div id="web">${q.trim() ? webBlock() : ''}</div>`,
  library() {
    let body;
    if (tab === 'songs') { const a = mine().concat(DEMO).filter(s => filter === 'all' || (filter === 'liked' ? liked(s) : filter === 'here' ? ready(s) : !ready(s))).sort(cmp);
      body = `<div class="tabs" role="group" aria-label="Show">${[['all', 'All'], ['liked', 'Liked'], ['here', 'Ready to play'], ['need', 'Needs audio']].map(([k, n]) => `<button data-do="filter" data-id="${k}" aria-pressed="${filter === k}">${n}</button>`).join('')}</div>${a.length ? list(a) : '<p class="soft">No songs here yet.</p>'}`;
    } else { const kind = { playlists: 'playlist', albums: 'album', artists: 'artist' }[tab], a = ranked(everything().filter(x => !kind || x.k === kind));
      body = `${a.length ? `<ul class="lines">${a.slice(0, shown).map(line).join('')}</ul>` : '<p class="soft">No playlists yet. Tap the plus to make one.</p>'}${a.length > shown ? `<div class="acts"><button class="btn alt" data-do="more">Show more of ${a.length.toLocaleString()}</button></div>` : ''}`; }
    return `<div class="head"><h1>Your library</h1><span>${ib('new-playlist', 'plus', 'New playlist')}<button class="ib play" data-do="shuffle-list" aria-label="Shuffle">${ic('shuffle')}</button></span></div>
<div class="tabs" role="group" aria-label="Library section">${['all', 'songs', 'playlists', 'artists', 'albums'].map(t => `<button data-do="tab" data-id="${t}" aria-pressed="${tab === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div id="results">${body}</div>`;
  },
  add() {
    const n = mine().filter(s => !s.sample).length, sm = mine().some(s => s.sample);
    return `<div class="head"><h1>Add music</h1></div><div class="cols"><div>
<div class="panel"><h2>Bring your list from Spotify</h2><p>This carries over your songs, albums, artists and playlists. A free Spotify account is enough. Spotify's Extended streaming history works too: it brings every song you listened to for 30 seconds or more, and how often.</p>
<ol class="steps" style="list-style:none;padding:0"><li><span>Open <a href="https://www.spotify.com/account/privacy/" target="_blank" rel="noopener">Spotify's privacy page</a> and request your Account data or Extended streaming history.</span></li><li><span>Spotify emails you a link when it is ready, which can take a few days, or up to 30 for the history. Download the zip.</span></li><li><span>Choose that zip here. You don't need to unpack it.</span></li></ol>
<button class="btn" data-do="pick-list">Choose Spotify file</button></div>
<div class="panel"><h2>Don't want to wait?</h2><p><label for="paste">Type or paste songs, one per line, as Artist - Song.</label></p><textarea id="paste" placeholder="Fleetwood Mac - Dreams">${esc(paste)}</textarea><div class="acts"><button class="btn alt" data-do="paste">Add these songs</button></div></div></div><div>
<div class="panel"><h2>Add the audio</h2><p>Spotify gives you the list and keeps the sound. Songs play here once you add a file you own, such as a purchase, a CD copy or a free download from the artist. Files are matched to your list by title and artist.</p><div class="acts"><button class="btn" data-do="pick-audio">Choose audio files</button></div><p class="soft" id="space"></p></div>
${Online.on ? `<div class="panel" id="yt-panel"><h2>Play your songs as lyric videos</h2><p>Nightreel finds a lyric video for every song in your list and remembers it. YouTube asks for a free key to allow that. You set it up once.</p>
<ol class="steps" style="list-style:none;padding:0"><li><span>Open <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">Google Cloud</a>, sign in, and create a project named Nightreel. Skip any free trial offer: no payment card is needed.</span></li><li><span>Open <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">YouTube Data API v3</a> and press Enable.</span></li><li><span>Open <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Credentials</a>, press Create credentials, then API key. Under API restrictions choose YouTube Data API v3, and press Create.</span></li><li><span>Copy the key and paste it here.</span></li></ol><p><label for="yt-key">Your YouTube key</label></p><input type="text" id="yt-key" autocomplete="off" value="${esc(prefs.ytKey)}"><div class="acts"><button class="btn alt" data-do="yt-key">Save key</button></div><p id="yt-state" role="status">${prefs.ytKey ? esc(huntText()) : ''}</p><p class="soft">The key stays on this device. Videos play in YouTube's own player, under <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube's terms</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google's privacy policy</a>.</p></div>` : ''}
<div class="panel"><h2>Your library</h2><p id="sync">${esc(syncText())}</p><p class="soft">Audio files stay on the device you add them to. To move your list somewhere else, copy it here and paste it into the box where you type songs.</p><div class="acts">${sm ? '<button class="btn alt" data-do="unsample">Remove sample library</button>' : n ? '' : '<button class="btn alt" data-do="sample">Try a sample library</button>'}${n ? '<button class="btn alt" data-do="copy-lib">Copy my library</button><button class="btn alt" data-do="wipe">Clear my library</button>' : ''}</div></div></div></div>`;
  },
  group() {
    const { kind, id } = view, a = groupSongs(kind, id), n = a.filter(playable).length;
    return `<div class="top" style="--tint:${kind === 'liked' || kind === 'tape' ? '#43352d' : deep(id)}">${ib('back', 'back', 'Back')}<div class="id${kind === 'artist' ? ' round' : ''}">${groupArt(kind, id)}<div><p>${{ liked: 'Your likes', playlist: 'Playlist', album: 'Album', artist: 'Artist', tape: TAPES[id]?.[1] || 'Mixed from your library' }[kind]}</p><h1>${esc(kind === 'tape' ? tapeName(id) : id)}</h1><p>${plural(a.length, 'song')}, ${n} ready to play</p></div></div></div>
<div class="run"><button class="ib play" data-do="play-list" aria-label="Play">${ic('play', 1)}</button>${ib('shuffle-group', 'shuffle', 'Shuffle play')}${kind === 'tape' ? '<button class="find" data-do="save-tape">Save as playlist</button>' : ''}${kind === 'playlist' ? ib('drop-playlist', 'bin', 'Delete playlist') : ''}</div>${a.length ? list(a) : `<p class="soft">${kind === 'playlist' ? 'Empty for now. Use the three dots beside any song to add it here.' : kind === 'liked' ? 'Tap the heart on a song and it shows up here.' : 'Saved in your list. None of its songs are here yet.'}</p>`}`;
  }
};
function draw() {
  if (drag) { stale = true; return; }
  if (view.n === 'watch' && $('yt') && $('main').dataset.at === String(tubeAt)) return drawPlay();
  if (tube) { tube.destroy?.(); tube = null; } $('main').dataset.at = view.n === 'watch' ? tubeAt : '';
  const m = $('main'), top = m.scrollTop, f = document.activeElement?.id, sel = f && document.activeElement.selectionStart;
  const side = $('side')?.scrollTop || 0;
  $('nav').innerHTML = `<b>${LOGO}Nightreel</b>${[['home', 'Home'], ['search', 'Search'], ['library', 'Library'], ['add', 'Add music']].map(([k, n]) => `<button data-do="go" data-id="${k}"${view.n === k || (k === 'library' && view.n === 'group') ? ' aria-current="page"' : ''}>${ic(k)}<span>${n}</span></button>`).join('')}<ul id="side" class="lines" aria-label="Your library">${ranked().slice(0, 60).map(line).join('')}</ul><p id="sync-nav"></p>`; $('side').scrollTop = side;
  const slid = [...m.querySelectorAll('[data-shelf]')].map(e => [e.dataset.shelf, e.scrollLeft]);
  m.className = view.n; m.innerHTML = V[view.n](); m.scrollTop = top;
  for (const [k, x] of slid) if (x) { const e = [...m.querySelectorAll('[data-shelf]')].find(e => e.dataset.shelf === k); if (e) e.scrollLeft = x; }
  if (f === 'q' || f === 'paste') { const e = $(f); if (e) { e.focus(); e.setSelectionRange?.(sel, sel); } }
  drawSync(); drawPlay();
  if (view.n === 'add') { const b = [...have.values()].reduce((n, x) => n + x.size, 0); $('space').textContent = have.size ? `${plural(have.size, 'song')} saved here, ${(b / 1048576).toFixed(1)} MB.` : ''; }
}
function drawSync() { for (const i of ['sync', 'sync-nav']) if ($(i)) $(i).textContent = syncText(); }
function drawPlay() {
  const s = song(cur), on = !!s && !audio.paused; if (s) document.body.style.setProperty('--tint', deep(s.al || s.a || s.t)); document.body.classList.toggle('playing', on); if ($('hero-go') && s) $('hero-go').innerHTML = on ? `${ic('pause', 1)}Pause` : `${ic('play', 1)}Carry on`;
  $('bar').hidden = !s; if (!s) { $('now').hidden = true; $('app').inert = !$('sheet').hidden; return; }
  const p = o => ib('toggle', on ? 'pause' : 'play', on ? 'Pause' : 'Play', { f: 1, c: o }), rl = { off: 'Repeat off', all: 'Repeat all', one: 'Repeat this song' }[prefs.repeat];
  const sh = ib('shuffle', 'shuffle', 'Shuffle', { p: prefs.shuffle, c: 'dk ' + (prefs.shuffle ? 'on' : '') }), rp = ib('repeat', 'repeat', rl, { c: 'dk ' + (prefs.repeat !== 'off' ? 'on' : '') });
  const seek = '<input type="range" class="seek" min="0" max="100" step="0.1" value="0" aria-label="Position in song">', lk = ib('like', 'heart', liked(s) ? 'Unlike' : 'Like', { id: s.id, f: liked(s) });
  const keep = document.activeElement?.dataset?.do, inBar = $('bar').contains(document.activeElement), inNow = $('now').contains(document.activeElement);
  $('bar').innerHTML = `<i class="prog"></i><button class="open" data-do="open" aria-label="Open player, ${esc(s.t)}">${artOf(s)}<span class="two"><b>${esc(s.t)}</b><small>${esc(s.a)}</small></span></button><div class="ctl">${sh}${ib('prev', 'prev', 'Previous', { f: 1, c: 'dk' })}${p('')}${ib('next', 'next', 'Next', { f: 1 })}${rp}</div><div class="wide"><span class="el">0:00</span>${seek}<span class="du">0:00</span>${ib('sing', 'words', 'Lyrics')}<input type="range" class="vol" min="0" max="100" value="${prefs.vol * 100}" style="--p:${prefs.vol * 100}%" aria-label="Volume"></div>`;
  const y = $('now').scrollTop, wb = $('words')?.querySelector('.lines2')?.scrollTop;
  $('now').innerHTML = `<div class="${prefs.words ? 'sing' : ''}"><div class="deck"><div class="top">${ib('close', 'down', 'Close player')}<span>Song ${at + 1} of ${queue.length}</span><span>${ib('ly-show', 'words', 'Lyrics', { p: prefs.words, c: prefs.words ? 'on' : '' })}${ib('menu', 'more', 'More', { id: s.id })}</span></div>${have.get(s.id)?.art ? `<img class="tape" alt="" src="${have.get(s.id).art}">` : tape(s.t, s.a)}<div class="ttl"><div class="two"><h2>${esc(s.t)}</h2><span>${esc(s.a || 'Unknown artist')}</span></div>${lk}</div>${seek}<div class="time"><span class="el">0:00</span><span class="du">0:00</span></div>
<div class="btns">${sh.replace('dk ', '')}${ib('prev', 'prev', 'Previous', { f: 1 })}${p('big')}${ib('next', 'next', 'Next', { f: 1 })}${rp.replace('dk ', '')}</div>${at < queue.length - 1 ? `<div class="q"><h3>Up next</h3>${queue.slice(at + 1, at + 21).map((id, i) => `<button data-do="jump" data-id="${at + 1 + i}" class="two"><b>${esc(song(id)?.t)}</b><small>${esc(song(id)?.a)}</small></button>`).join('')}</div>` : ''}</div><section id="words" aria-label="Lyrics"></section></div>`; drawWords(); if (wb && Date.now() < held) $('words').querySelector('.lines2').scrollTop = wb;
  $('now').scrollTop = y;
  if (keep && (inBar || inNow)) (inBar ? $('bar') : $('now')).querySelector(`[data-do="${keep}"]`)?.focus();
  audio.ontimeupdate();
}
function go(n, more) { editing = false; undo = []; if (view.n !== n || more) hist.push({ ...view, q, y: $('main').scrollTop }); view = { n, ...more }; shown = 150; draw(); $('main').scrollTop = 0; }

// ---- sheets ----
let from = null;
function sheet(title, html) { $('toast').hidden = true; from ||= document.activeElement; $('sheet').firstElementChild.innerHTML = `<h2 id="sheet-h" tabindex="-1">${esc(title)}</h2>${html}<button class="btn alt" data-do="shut">Close</button>`; $('sheet').hidden = false; $('app').inert = $('now').inert = true; $('sheet-h').focus(); }
function shut() { $('sheet').hidden = true; $('now').inert = false; $('app').inert = !$('now').hidden; if (from?.isConnected) from.focus(); from = null; }
const b = (act, id, t, alt = 1) => `<button class="btn${alt ? ' alt' : ''}" data-do="${act}" data-id="${esc(id)}">${esc(t)}</button>`;
function findSheet(id) {
  const s = song(id), k = encodeURIComponent(`${s.a} ${s.t}`), sp = /^spotify:track:(\w+)$/.exec(s.u || '');
  const l = (h, t) => `<a class="btn alt" target="_blank" rel="noopener" href="${h}">${t}</a>`;
  sheet(s.t, `<p>${esc(s.a)}</p><p>${s.own ? 'You added this file on another device. Add it here too and it plays offline.' : 'This song is in your list, but Spotify does not hand over its audio. Add a file you own and it plays here, offline.'}</p>${Online.on ? `${prefs.ytKey ? '' : b('yt-setup', id, 'Find lyric videos for all my songs', 0)}${b('watch-one', id, 'Paste a YouTube link', prefs.ytKey ? 0 : 1)}` : ''}${b('attach', id, 'Add my file', Online.on ? 1 : 0)}<p class="soft">Or listen free somewhere else, with ads:</p>${l('https://www.youtube.com/results?search_query=' + k, 'Find on YouTube')}${l(sp ? 'https://open.spotify.com/track/' + sp[1] : 'https://open.spotify.com/search/' + k, 'Open in free Spotify')}<p class="soft">Some artists give music away or sell it directly:</p>${l('https://bandcamp.com/search?q=' + k, 'Look on Bandcamp')}`);
}
function menu(id) { const s = song(id); sheet(s.t, `<p>${esc(s.a)}</p>${b('like', id, liked(s) ? 'Unlike' : 'Like')}${playable(s) ? b('queue', id, 'Play next') : b('find', id, 'Get the audio')}${b('ly-edit', id, 'Lyrics')}${ext.has(id) ? b('save-ext', id, 'Add to library') : b('to-playlist', id, 'Add to a playlist')}${view.kind === 'playlist' ? b('from-playlist', id, 'Remove from this playlist') : ''}${have.has(id) ? b('forget', id, 'Remove audio from this device') : ''}${s.src || ext.has(id) ? '' : b('remove', id, 'Remove from library')}`); }
const askPlaylist = id => sheet(id ? 'Add to a playlist' : 'New playlist', `${id ? lib.playlists.map((p, i) => `<button class="btn alt" data-do="put" data-id="${esc(id)}" data-n="${i}">${esc(p.n)}</button>`).join('') : ''}<label for="pl-name">New playlist name</label><input type="text" id="pl-name" maxlength="80" autocomplete="off">${b('make', id || '', 'Create playlist', 0)}`);

const wFocus = (id, act) => { const e = document.querySelector(`[data-w="${id}"] [data-do="${act}"]`); e?.focus({ preventScroll: true }); e?.closest('.w').scrollIntoView({ block: 'nearest' }); };
let attach = null;
const A = {
  go: id => { q = ''; go(id); hist = []; }, back() { const h = hist.pop() || { n: 'library' }; view = h; q = h.q || ''; draw(); $('main').scrollTop = h.y || 0; },
  play: id => id === cur ? toggle() : playList(listed, id), 'play-list': () => playList(listed), 'shuffle-list': () => playList(view.n === 'library' && tab === 'songs' ? listed : [...mine(), ...DEMO].map(s => s.id), null, 1),
  'shuffle-all': () => playList([...mine(), ...DEMO].map(s => s.id), null, 1),
  toggle, next: () => next(), prev, jump: i => load(+i),
  shuffle() { prefs.shuffle = !prefs.shuffle; const i = order.filter(x => playable(song(x))); queue = prefs.shuffle ? [cur, ...mix(i.filter(x => x !== cur))] : i; at = queue.indexOf(cur); savePrefs(); drawPlay(); },
  repeat() { prefs.repeat = { off: 'all', all: 'one', one: 'off' }[prefs.repeat]; savePrefs(); drawPlay(); },
  open() { $('now').hidden = false; $('app').inert = true; $('now').querySelector('button').focus(); }, close() { $('now').hidden = true; $('app').inert = false; $('bar').querySelector('.open')?.focus(); },
  shut, find: findSheet, menu, more() { shown += 300; draw(); }, tab: t => { tab = t; shown = 150; draw(); }, filter: f => { filter = f; shown = 150; draw(); },
  like(id) { if (ext.has(id)) A['save-ext'](id); const s = song(id); if (s.src) { prefs.demo[id] = !prefs.demo[id]; savePrefs(); draw(); } else { s.liked = s.liked ? 0 : 1; changed(); } shut(); },
  queue(id) { shut(); if (at < 0) return playList([id], id); queue.splice(at + 1, 0, id); order.push(id); drawPlay(); toast('Playing next.'); },
  keep: keepDemo, attach: id => { attach = id; $('pick-audio').click(); }, 'pick-audio': () => { attach = null; $('pick-audio').click(); }, 'pick-list': () => $('pick-list').click(),
  async forget(id) { shut(); await S.del('audio', id).catch(() => {}); have.delete(id); draw(); toast('Audio removed from this device.'); },
  remove(id) { shut(); const s = lib.songs[id]; delete lib.songs[id]; for (const p of lib.playlists) p.ids = p.ids.filter(x => x !== id); if (have.has(id)) { S.del('audio', id).catch(() => {}); have.delete(id); } if (cur === id) { audio.pause(); cur = null; at = -1; } queue = queue.filter(x => x !== id); order = order.filter(x => x !== id); if (cur) at = queue.indexOf(cur); changed(); toast(`${s.t} removed.`); },
  'to-playlist': askPlaylist, 'new-playlist': () => askPlaylist(), put(id, e) { const p = lib.playlists[+e.dataset.n]; if (!p.ids.includes(id)) p.ids.push(id); shut(); changed(); toast(`Added to ${p.n}.`); },
  make(id) { const n = $('pl-name').value.trim(); if (!n) return $('pl-name').focus(); let p = lib.playlists.find(p => p.n === n); if (!p) lib.playlists.push(p = { n, ids: [] }); if (id && !p.ids.includes(id)) p.ids.push(id); shut(); changed(); toast(`${n} is ready.`); },
  'from-playlist'(id) { const p = lib.playlists.find(p => p.n === view.id); if (p) p.ids = p.ids.filter(x => x !== id); shut(); changed(); },
  'drop-playlist': () => sheet(`Delete ${view.id}?`, `<p>The songs stay in your library.</p>${b('drop-yes', '', 'Delete playlist', 0)}`), 'drop-yes'() { lib.playlists = lib.playlists.filter(p => p.n !== view.id); shut(); A.back(); changed(); },
  ...Object.fromEntries(['liked', 'album', 'artist', 'playlist'].map(kind => [kind, id => { if (isNow({ k: kind, n: id })) return; const g = kind + ' ' + id; prefs.groups = [g, ...prefs.groups.filter(x => x !== g)].slice(0, 20); savePrefs(); go('group', { kind, id }); }])),
  show(t) { tab = t; filter = 'all'; go('library'); }, 'show-filter'(f) { tab = 'songs'; filter = f; go('library'); }, tape: id => go('group', { kind: 'tape', id }), start: (id, e) => playList(groupSongs(e.dataset.kind, id).map(s => s.id)), resume, only(v) { prefs.only = !!v; savePrefs(); draw(); },
  'play-from': (id, e) => id === cur ? toggle() : playList([...e.closest('[data-set]').querySelectorAll('[data-do=play-from]')].map(x => x.dataset.id), id),
  slide(d, e) { const r = e.closest('.blk').querySelector('.shelf'); r.scrollBy({ left: d * r.clientWidth * .85, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  'ly-show'() { prefs.words = !prefs.words; savePrefs(); drawPlay(); }, sing() { prefs.words = true; savePrefs(); drawPlay(); A.open(); },
  'ly-go': t => { audio.currentTime = +t; held = 0; if (audio.paused) audio.play().catch(() => {}); },
  async 'ly-edit'(id) { id = id || cur; const s = song(id), t = await S.get('kv', 'ly:' + id).catch(() => null); sheet('Lyrics', `<p>${esc(s.t)}, ${esc(s.a)}</p><label for="ly-text">Type or paste words you have, or choose an .lrc file. Timed lines start like [00:12.50].</label><textarea id="ly-text" rows="8">${esc(t || '')}</textarea>${b('ly-save', id, 'Save lyrics', 0)}${b('ly-file', id, 'Choose a lyrics file')}`); },
  async 'ly-save'(id) { const t = $('ly-text').value.trim(); shut(); if (t) { await saveWords(id, t); toast('Lyrics saved on this device.'); } else { await S.del('kv', 'ly:' + id).catch(() => {}); loadWords(cur); } }, 'ly-file': () => $('pick-lrc').click(),
  async 'ly-shift'(d) { const l = words1.l; await saveWords(cur, Lyrics.text({ sync: true, lines: l.lines.map(x => ({ x: x.x, s: Math.max(0, x.s + +d) })) })); say(`Lyrics moved ${d < 0 ? 'earlier' : 'later'}`); $('words').querySelector(`[data-do=ly-shift][data-id="${d}"]`)?.focus(); },
  'ly-time'() { timing = { id: cur, i: 0, lines: words1.l.lines.filter(x => x.x).map(x => ({ x: x.x, s: 0 })) }; audio.currentTime = 0; audio.play().catch(() => {}); drawWords(); $('words').querySelector('.btn').focus(); },
  async 'ly-tap'() { const t = timing; if (t.i < t.lines.length) { t.lines[t.i++].s = audio.currentTime; if (t.i < t.lines.length) { drawWords(); return $('words').querySelector('.btn').focus(); } } timing = null; await saveWords(t.id, Lyrics.text({ sync: true, lines: t.lines })); toast('Timed. Your lyrics now follow the song.'); },
  'ly-redo'() { timing.i = Math.max(0, timing.i - 1); audio.currentTime = timing.i ? timing.lines[timing.i - 1].s : 0; drawWords(); }, 'ly-stop'() { timing = null; drawWords(); },
  'web-again'() { web = { q: '' }; $('web').innerHTML = webBlock(); lookUp(); }, 'o-artist': (id, e) => openPage('artist', id, e.dataset.n), 'o-album': (id, e) => openPage('album', id, e.dataset.n, page.n),
  'o-play'(i) { const t = page.tracks; if (!t?.length) return; const own = lib.songs[t[i].id]; if (playable(own)) return playList(t.map(x => x.id), own.id); watch(t, +i); },
  'o-keep-artist'() { Lib.add(lib, { songs: [], albums: [], artists: [page.n], playlists: [] }); changed(); toast(`${page.n} is in your library.`); },
  'o-keep-album'() { if (!page.tracks?.length) return; Lib.add(lib, { songs: page.tracks, albums: [{ n: page.n, a: page.a }], artists: [], playlists: [] }); changed(); toast(`${page.n} is in your library.`); },
  'save-ext'(id) { const s = ext.get(id); shut(); lib.songs[id] = { id, t: s.t, a: s.a, al: s.al, au: s.au, ad: Date.now() }; ext.delete(id); changed(); toast('Added to your library.'); },
  'watch-one'(id) { shut(); watch([song(id)], 0); }, 'watch-at': i => watch(tubeList, +i), 'w-prev': () => watch(tubeList, Math.max(0, tubeAt - 1)), 'w-next': () => tubeAt + 1 < tubeList.length && watch(tubeList, tubeAt + 1),
  'yt-use'() { const v = Online.videoId($('yt-link').value), s = tubeList[tubeAt]; if (!v) return toast('That does not look like a YouTube link.'); s.yt = v; if (lib.songs[s.id]) { link(lib.songs[s.id], v); delete prefs.miss[s.id]; savePrefs(); keepLib(); } watch(tubeList, tubeAt); },
  'yt-change'() { const s = tubeList[tubeAt], k = prefs.ytKey, v = lib.songs[s.id]?.yt || s.yt; if (v) prefs.bad[v] = 1; delete s.yt; if (lib.songs[s.id]) delete lib.songs[s.id].yt; prefs.ytKey = ''; $('main').dataset.at = ''; watch(tubeList, tubeAt); prefs.ytKey = k; }, 'yt-key'() { prefs.ytKey = $('yt-key').value.trim(); savePrefs(); toast(prefs.ytKey ? 'Key saved. Nightreel is finding your videos.' : 'Key removed.'); hunt(); drawHunt(); }, move: moveOut, 'yt-setup'() { shut(); A.go('add'); $('yt-panel').scrollIntoView({ block: 'start' }); },
  dip() { const a = pool().filter(ready), old = a.filter(s => !prefs.recent.slice(0, Math.floor(a.length / 2)).includes(s.id)), p = old.length ? old : a; if (!p.length) return toast('Add some audio first.'); const s = p[Math.floor(Math.random() * p.length)]; playList([s.id, ...mix(a.filter(x => x !== s).map(x => x.id))], s.id); },
  'w-edit'() { $('toast').hidden = true; editing = true; undo = []; draw(); $('main').scrollTop = 0; $('main').querySelector('[data-do=w-done]').focus(); }, 'w-done'() { editing = false; undo = []; draw(); $('main').scrollTop = 0; $('main').querySelector('[data-do=w-edit]').focus(); toast('Your Home is saved on this device.'); },
  'w-undo'() { prefs.home = undo.pop() ?? null; savePrefs(); draw(); say('Undone'); ($('main').querySelector('[data-do=w-undo]') || $('main').querySelector('[data-do=w-done]')).focus(); }, 'w-reset'() { arrange(null, 'Home is back to the standard layout'); $('main').querySelector('[data-do=w-undo]').focus(); },
  'w-step'(id, d) { const all = layout(), on = all.filter(x => !x.off), i = on.findIndex(x => x.id === id), to = i + d; if (to < 0 || to >= on.length) return say('Already at the end'); on.splice(to, 0, on.splice(i, 1)[0]); arrange([...on, ...all.filter(x => x.off)], `Moved to place ${to + 1} of ${on.length}`); wFocus(id, d < 0 ? 'w-back' : 'w-fwd'); },
  'w-back': id => A['w-step'](id, -1), 'w-fwd': id => A['w-step'](id, 1),
  'w-size'(id) { const z = sizes(); arrange(layout().map(x => x.id === id ? { ...x, w: z[(z.indexOf(width(x.w)) + 1) % z.length] } : x)); say(`${SIZES[width(layout().find(x => x.id === id).w)]} size`); wFocus(id, 'w-size'); },
  'w-hide'(id) { const all = layout(); arrange([...all.filter(x => x.id !== id), { ...all.find(x => x.id === id), off: 1 }], 'Hidden'); $('main').querySelector(`.tray [data-id="${id}"]`).focus({ preventScroll: true }); },
  'w-show'(id) { const all = layout(), x = { ...all.find(x => x.id === id) }; delete x.off; arrange([x, ...all.filter(y => y.id !== id)], 'Added at the start'); wFocus(id, 'w-fwd'); },
  'save-tape'() { const ids = groupSongs('tape', view.id).filter(s => !s.src).map(s => s.id), n = `${tapeName(view.id)}, ${new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })}`; if (!ids.length) return toast('Demo songs cannot be saved in a playlist. Add your own music first.'); if (lib.playlists.some(p => p.n === n)) return toast('You already saved this one today.'); lib.playlists.push({ n, ids }); changed(); toast(`Saved as ${n}.`); }, 'shuffle-group': () => playList(listed, null, 1),
  // The whole list as text, to carry it to another device or address. Audio and lyrics stay behind.
  async 'copy-lib'() { const l = { ...Lib.empty(), songs: Object.fromEntries(mine().filter(s => !s.sample).map(s => [s.id, s])) }; for (const k of ['albums', 'artists', 'playlists']) l[k] = lib[k].filter(x => !x.sample); try { await navigator.clipboard.writeText(JSON.stringify({ nightreel: 1, lib: l, home: prefs.home })); toast('Copied. Paste it into Nightreel on the other side, under Add music.'); } catch { toast('This browser would not copy it.'); } },
  paste() {
    if (/^\s*\{"nightreel"/.test(paste)) {
      try {
        const d = JSON.parse(paste), songs = Object.fromEntries(Object.values(d.lib.songs).filter(s => s?.t && typeof s.id === 'string').map(s => [s.id, s])), arr = k => (Array.isArray(d.lib[k]) ? d.lib[k] : []).filter(x => typeof x?.n === 'string');
        clearSample(); Lib.merge(lib, { songs, albums: arr('albums'), artists: arr('artists'), playlists: arr('playlists').filter(p => Array.isArray(p.ids)).map(p => ({ n: p.n, ids: p.ids.filter(id => songs[id]) })) });
        if (Array.isArray(d.home)) { prefs.home = d.home; savePrefs(); } paste = ''; go('library'); changed(); return toast(`${plural(Object.keys(songs).length, 'song')} moved over. Add your audio files again on this device.`);
      } catch { return toast('That copy is not complete. Copy your library again and paste all of it.'); }
    }
    const r = Lib.fromText(paste); if (r.songs.length) paste = ''; take(r, 'Write each song as Artist - Song, one per line.'); },
  sample() { Lib.add(lib, SAMPLE, { sample: 1 }); saveLib(); go('library'); toast('Sample added. Tap Get it on any song to see how it works.'); }, unsample() { clearSample(); saveLib(); draw(); },
  wipe: () => sheet('Clear your library?', `<p>This removes your song list on every synced device, and the audio saved on this one.</p>${b('wipe-yes', '', 'Clear everything', 0)}`),
  async 'wipe-yes'() { shut(); audio.pause(); cur = null; at = -1; queue = []; for (const id of [...have.keys()]) await S.del('audio', id).catch(() => {}); have.clear(); lib = { ...Lib.empty(), rev: lib.rev }; Object.assign(prefs, { recent: [], groups: [], plays: {}, last: {}, resume: null }); savePrefs(); changed(); toast('Library cleared.'); }
};
document.addEventListener('click', e => { const t = e.target.closest('[data-do]'); if (t) A[t.dataset.do]?.(t.dataset.id, t); else if (e.target === $('sheet')) shut(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (drag) dragEnd(null, false); else if (!$('sheet').hidden) shut(); else if (!$('now').hidden) A.close(); else if (editing) A['w-done'](); }
  if (e.key === 'Enter' && e.target.id === 'yt-link') A['yt-use']();
  if (e.key === 'Enter' && e.target.id === 'pl-name') $('sheet').querySelector('[data-do=make]').click();
  if (/INPUT|TEXTAREA|BUTTON|A/.test(e.target.tagName) || !$('sheet').hidden) return;
  if (e.key === ' ') { e.preventDefault(); toggle(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { q = t.value; shown = 150; $('results').innerHTML = results(); $('web').innerHTML = q.trim() ? webBlock() : ''; lookUp(); }
  if (t.id === 'paste') paste = t.value;
  if (t.matches('.seek')) { t.dataset.hold = 1; t.style.setProperty('--p', t.value + '%'); }
  if (t.matches('.vol')) { prefs.vol = audio.volume = t.value / 100; t.style.setProperty('--p', t.value + '%'); savePrefs(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('.seek')) { delete t.dataset.hold; if (audio.duration) audio.currentTime = t.value / 100 * audio.duration; }
  if (t.id === 'pick-audio' && t.files.length) { const f = [...t.files], id = attach; t.value = ''; attach = null; if (!$('sheet').hidden) shut(); addAudio(f, id); }
  if (t.id === 'pick-lrc' && t.files.length) { const f = t.files[0]; t.value = ''; f.text().then(x => { if ($('ly-text')) $('ly-text').value = x; }); }
  if (t.id === 'pick-list' && t.files.length) { const f = [...t.files]; t.value = ''; importList(f); }
});
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files]; if (!f.length) return; const l = f.filter(x => /\.(zip|json|csv|txt)$/i.test(x.name)); if (l.length) importList(l); else addAudio(f); });

// ---- moving to the new address ----
// A browser keeps each address's data apart. The old address opens the new one and hands everything over in the browser itself.
const NEW = 'https://nightreel-music.pages.dev', OLD = '3e7d9ed2ba641a1f819ef0e2d34614bbf1e4205a383987ad88cfd60706b557a7', moving = Online.on && location.hostname.endsWith('.github.io');
const kvKeys = () => S.keys('kv').catch(() => []);
function moveOut() {
  const w = window.open(NEW + '/#move'); if (!w) return toast('Your browser blocked the new page. Allow pop-ups here, then press Move again.');
  toast('Moving. Keep both pages open.');
  const hear = async e => {
    if (e.source !== w || e.origin !== NEW) return;
    if (e.data?.nightreel === 'ready') {
      const words = {}, files = {}; for (const k of await kvKeys()) if (String(k).startsWith('ly:')) words[k] = await S.get('kv', k);
      for (const k of await S.keys('audio').catch(() => [])) files[k] = await S.get('audio', k);
      w.postMessage({ nightreel: 'move', lib, prefs, words, files }, NEW);
    }
    if (e.data?.nightreel === 'done') { removeEventListener('message', hear); toast(`Moved: ${plural(e.data.n, 'song')} are at the new address now.`); }
  };
  addEventListener('message', hear);
}
function moveIn() {
  if (location.hash !== '#move' || !window.opener || !crypto.subtle) return; const from = window.opener; history.replaceState(null, '', location.pathname);
  addEventListener('message', async e => {
    if (e.source !== from || e.data?.nightreel !== 'move') return;
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e.origin)))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h !== OLD) return;
    try {
      const d = e.data, fresh = !mine().some(s => !s.sample); clearSample(); Lib.merge(lib, d.lib);
      if (fresh) Object.assign(prefs, d.prefs); else { prefs.ytKey ||= d.prefs.ytKey; prefs.home ||= d.prefs.home; for (const k in d.prefs.plays) prefs.plays[k] = Math.max(prefs.plays[k] || 0, d.prefs.plays[k]); }
      for (const k in d.words) await S.set('kv', k, d.words[k]);
      for (const k in d.files) { const f = d.files[k]; await S.set('audio', k, f); have.set(k, { size: f.size, art: f.art ? URL.createObjectURL(f.art) : null }); }
      await S.set('kv', 'prefs', prefs); lib.dirty = 1; await S.set('kv', 'lib', lib); const n = mine().filter(s => !s.sample).length;
      draw(); hunt(); toast(`Welcome to the new address. ${plural(n, 'song')} came along.`); from.postMessage({ nightreel: 'done', n }, e.origin);
    } catch { toast('The move did not finish. Close this page and press Move again on the old one.'); }
  });
  from.postMessage({ nightreel: 'ready' }, '*');
}
async function start(d) {
  if (await S.open()) {
    lib = (await S.get('kv', 'lib').catch(() => null)) || lib; Object.assign(prefs, await S.get('kv', 'prefs').catch(() => null));
    for (const id of await S.keys('audio').catch(() => [])) { const r = await S.get('audio', id).catch(() => null); if (r) have.set(id, { size: r.size, art: r.art ? URL.createObjectURL(r.art) : null }); }
  } else canStore = false;
  if (d?.view && V[d.view.n] && !/online|watch/.test(d.view.n)) ({ view, tab, filter, q, paste } = { view, tab, filter, q, paste, ...d });
  audio.volume = prefs.vol; draw(); connect(); hunt(); moveIn();
}
draw();
if (Online.on && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.claude?.hot?.snapshot?.(() => ({ view, tab, filter, q, paste }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
