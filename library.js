// Library data: reading Spotify exports, matching songs, saving on this device, syncing the list between devices.
const Lib = (() => {
  const strip = s => String(s || '')
    .replace(/\s*[([][^)\]]*\b(feat|ft|with|remaster(ed)?)\b[^)\]]*[)\]]/gi, '')
    .replace(/\s+-\s+[^-]*\bremaster(ed)?\b.*$/i, '')
    .replace(/\s+(feat|ft)\.?\s.*$/i, '');
  const seen = new Map(), norm = s => { let v = seen.get(s); if (v === undefined) { if (seen.size > 30000) seen.clear(); seen.set(s, v = clean(s)); } return v; };
  const clean = s => strip(s).toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]/gu, '');
  const first = a => String(a || '').split(/[,;]|\sfeat|\sft\./i)[0];
  const keyOf = (t, a) => (norm(t) || String(t).trim().toLowerCase()) + '|' + norm(first(a));

  // ---- parsing ----
  const blank = () => ({ songs: [], albums: [], artists: [], playlists: [] });
  function fromJson(j) {
    const r = blank();
    if (!j || typeof j !== 'object') return r;
    if (Array.isArray(j.tracks)) for (const x of j.tracks) if (x?.track) r.songs.push({ t: x.track, a: x.artist || '', al: x.album || '', u: x.uri, liked: 1 });
    if (Array.isArray(j.albums)) for (const x of j.albums) if (x?.album) r.albums.push({ n: x.album, a: x.artist || '' });
    if (Array.isArray(j.artists)) for (const x of j.artists) if (x?.name) r.artists.push(x.name);
    if (Array.isArray(j.playlists)) for (const p of j.playlists) {
      const items = (p.items || []).map(i => i?.track).filter(x => x?.trackName)
        .map(x => ({ t: x.trackName, a: x.artistName || '', al: x.albumName || '', u: x.trackUri }));
      r.playlists.push({ n: p.name || 'Untitled playlist', items });
    }
    return r;
  }
  function csvRows(s) {
    const head = s.slice(0, (s.indexOf('\n') + 1) || undefined);
    const sep = [',', ';', '\t'].sort((a, b) => head.split(b).length - head.split(a).length)[0];
    const rows = []; let row = [], c = '', q = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(c); c = ''; }
      else if (ch === '\n') { row.push(c.replace(/\r$/, '')); rows.push(row); row = []; c = ''; }
      else c += ch;
    }
    if (c || row.length) { row.push(c); rows.push(row); }
    return rows;
  }
  function fromCsv(s, name) {
    const r = blank(), rows = csvRows(s.replace(/^\uFEFF/, '')), h = (rows.shift() || []).map(x => x.trim().toLowerCase());
    const col = re => h.findIndex(x => re.test(x));
    const t = col(/^(track|song|title)( ?(name|title))?$/), a = col(/^(artist|artists)( ?name)?(\(s\)|s)?$/), al = col(/^album( ?(name|title))?$/), u = col(/^(track|spotify)? ?(uri|id)/);
    if (t < 0) return r;
    for (const x of rows) if (x[t]) r.songs.push({ t: x[t], a: a < 0 ? '' : x[a] || '', al: al < 0 ? '' : x[al] || '', u: /^spotify:track:/.test(x[u]) ? x[u] : undefined });
    const n = name.replace(/^.*\//, '').replace(/\.csv$/i, '').replace(/_/g, ' ');
    if (r.songs.length) r.playlists.push({ n, items: r.songs });
    return r;
  }
  function fromText(s) {
    const r = blank();
    for (const l of s.split(/\r?\n/)) {
      const m = l.trim().match(/^(.+?)\s+[-–—]\s+(.+)$/);
      if (m) r.songs.push({ a: m[1], t: m[2], al: '' });
    }
    return r;
  }
  // Spotify's listening history is a list of plays. Only the song, how often it was heard and when are kept; the rest,
  // such as IP address, country and device, is dropped here. A play counts after 30 seconds, as Spotify counts it.
  const HEARD = 30000, TOP = 'Most played on Spotify';
  function tallyPlays(list, tally) {
    for (const x of list) {
      const t = x?.master_metadata_track_name ?? x?.trackName, ms = x?.ms_played ?? x?.msPlayed;
      if (typeof t !== 'string' || !t || !(ms >= HEARD)) continue;
      const a = String(x.master_metadata_album_artist_name ?? x.artistName ?? ''), k = t + '\n' + a;
      let o = tally.get(k); if (!o) tally.set(k, o = { t, a, al: '', hp: 0, hl: 0 });
      o.hp++; o.al ||= String(x.master_metadata_album_album_name || ''); o.u ||= x.spotify_track_uri || undefined;
      o.hl = Math.max(o.hl, Date.parse(x.ts || String(x.endTime || '').replace(' ', 'T') + 'Z') || 0);
    }
  }
  function fromPlays(tally) {
    const r = blank(), by = new Map();
    for (const s of tally.values()) {
      const id = keyOf(s.t, s.a), o = by.get(id);
      if (o) { o.hp += s.hp; o.hl = Math.max(o.hl, s.hl); o.al ||= s.al; o.u ||= s.u; } else by.set(id, s);
    }
    r.songs = [...by.values()].sort((a, b) => b.hp - a.hp || b.hl - a.hl);
    const top = r.songs.filter(s => s.hp > 1).slice(0, 100);
    if (top.length) r.playlists.push({ n: TOP, items: top, fresh: 1 });
    r.plays = r.songs.reduce((n, s) => n + s.hp, 0);
    return r;
  }
  function join(a, b) { for (const k in blank()) for (const x of b[k]) a[k].push(x); return a; }
  async function parseFile(name, read, tally) {
    if (/\.json$/i.test(name)) { try { const j = JSON.parse(await read()); if (!Array.isArray(j)) return fromJson(j); tallyPlays(j, tally); } catch { /* not a list we know */ } return blank(); }
    if (/\.csv$/i.test(name)) return fromCsv(await read(), name);
    if (/\.txt$/i.test(name)) return fromText(await read());
    return blank();
  }
  async function parse(files) {
    const out = blank(), tally = new Map();
    for (const f of files) {
      if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
        const z = await JSZip.loadAsync(f);
        for (const e of Object.values(z.files)) if (!e.dir && !/__MACOSX/.test(e.name) && (/(YourLibrary|Playlist|Streaming_?History|endsong)[^/]*\.json$/i.test(e.name) || /\.csv$/i.test(e.name)))
          join(out, await parseFile(e.name, () => e.async('string'), tally));
      } else join(out, await parseFile(f.name, () => f.text(), tally));
    }
    if (tally.size) { const h = fromPlays(tally); join(out, h); out.plays = h.plays; }
    return out;
  }

  // ---- the library itself: songs by id, plus albums, artists and playlists ----
  const empty = () => ({ rev: 0, songs: {}, albums: [], artists: [], playlists: [] });
  // hp and hl are plays on Spotify and the last of them. The larger wins, so importing the same file twice adds nothing.
  const heard = (o, s) => { if (s.hp) { o.hp = Math.max(o.hp || 0, s.hp); o.hl = Math.max(o.hl || 0, s.hl || 0); } };
  function put(lib, s, extra) {
    const id = keyOf(s.t, s.a), o = lib.songs[id];
    if (o) { if (!o.al && s.al) o.al = s.al; if (!o.u && s.u) o.u = s.u; if (s.liked) o.liked = 1; heard(o, s); if (!extra?.sample) delete o.sample; }
    else lib.songs[id] = { id, t: String(s.t), a: String(s.a || ''), al: String(s.al || ''), ...(s.u && { u: String(s.u) }), ...(s.liked && { liked: 1 }), ...(s.hp && { hp: s.hp, hl: s.hl }), ad: Date.now(), ...extra };
    return id;
  }
  function add(lib, r, extra) {
    const before = Object.keys(lib.songs).length;
    for (const s of r.songs) put(lib, s, extra);
    for (const x of r.albums) if (!lib.albums.some(y => norm(y.n) === norm(x.n) && norm(y.a) === norm(x.a))) lib.albums.push({ n: String(x.n), a: String(x.a), ...extra });
    for (const x of r.artists) if (!lib.artists.some(y => norm(y.n) === norm(x))) lib.artists.push({ n: String(x), ...extra });
    for (const p of r.playlists) {
      const ids = [...new Set(p.items.map(i => i.id || put(lib, i, extra)))], old = lib.playlists.find(y => y.n === p.n);
      if (old) old.ids = p.fresh ? ids : [...new Set([...old.ids, ...ids])]; else lib.playlists.push({ n: String(p.n), ids, ...extra });
    }
    return Object.keys(lib.songs).length - before;
  }
  function merge(a, b) {
    for (const s of Object.values(b.songs)) if (a.songs[s.id]) { if (s.liked) a.songs[s.id].liked = 1; heard(a.songs[s.id], s); if (s.yt && !a.songs[s.id].yt) Object.assign(a.songs[s.id], { yt: s.yt, ya: s.ya }); } else a.songs[s.id] = { ...s };
    return add(a, { songs: [], albums: b.albums, artists: b.artists.map(x => x.n), playlists: b.playlists.map(p => ({ n: p.n, items: p.ids.map(id => ({ id })) })) }), a;
  }
  // A file belongs to a listed song when title and artist match, or the title alone when only one song has it.
  function match(lib, t, a) {
    const id = keyOf(t, a); if (lib.songs[id]) return id;
    if (a) return null;
    const c = Object.keys(lib.songs).filter(k => k.split('|')[0] === norm(t)); return c.length === 1 ? c[0] : null;
  }

  // ---- on this device ----
  let idb = null;
  const open = () => new Promise(res => {
    try {
      const q = indexedDB.open('keeps', 1);
      q.onupgradeneeded = () => { q.result.createObjectStore('audio'); q.result.createObjectStore('kv'); };
      q.onsuccess = () => res(idb = q.result); q.onerror = q.onblocked = () => res(null);
    } catch { res(null); }
  });
  const tx = (store, mode, fn) => new Promise((res, rej) => {
    if (!idb) return rej(new Error('no storage'));
    const t = idb.transaction(store, mode), q = fn(t.objectStore(store));
    t.oncomplete = () => res(q.result); t.onerror = t.onabort = () => rej(t.error || new Error('storage failed'));
  });
  const store = {
    open, get: (s, k) => tx(s, 'readonly', o => o.get(k)), keys: s => tx(s, 'readonly', o => o.getAllKeys()),
    set: (s, k, v) => tx(s, 'readwrite', o => o.put(v, k)), del: (s, k) => tx(s, 'readwrite', o => o.delete(k))
  };

  // ---- between devices: one private "meta" document names the newest set of parts ----
  function cloud(col) {
    const SIZE = 300;
    const pack = lib => {
      const all = [...Object.values(lib.songs).filter(x => !x.sample).map(x => ['s', x]), ...lib.albums.filter(x => !x.sample).map(x => ['b', x]), ...lib.artists.filter(x => !x.sample).map(x => ['r', x])];
      for (const p of lib.playlists) if (!p.sample) for (let i = 0; i < Math.max(1, p.ids.length); i += 100) all.push(['p', { n: p.n, ids: p.ids.slice(i, i + 100) }]);
      const parts = []; let cur = [], w = 0;
      for (const x of all) { const c = x[0] === 'p' ? 30 : 1; if (w + c > SIZE) { parts.push(cur); cur = []; w = 0; } cur.push(x); w += c; }
      if (cur.length) parts.push(cur);
      return parts.map(p => JSON.stringify(p));
    };
    const unpack = (rev, parts) => {
      const l = empty(); l.rev = rev;
      for (const p of parts) for (const [k, x] of JSON.parse(p)) {
        if (k === 's') l.songs[x.id] = x; else if (k === 'b') l.albums.push(x); else if (k === 'r') l.artists.push(x);
        else { const o = l.playlists.find(y => y.n === x.n); if (o) o.ids.push(...x.ids); else l.playlists.push(x); }
      }
      return l;
    };
    return {
      watch: (cb, err) => col.doc('meta').onSnapshot(s => { if (!s.metadata?.fromCache) cb(s.exists ? s.data() : null); }, err),
      async read(meta) {
        const parts = [];
        for (let i = 0; i < meta.n; i++) { const d = await col.doc(`part-${meta.rev}-${i}`).get(); if (!d.exists) return null; parts.push(d.data().json); }
        return unpack(meta.rev, parts);
      },
      async write(lib, rev, old) {
        const parts = pack(lib);
        for (let i = 0; i < parts.length; i++) await col.doc(`part-${rev}-${i}`).set({ json: parts[i] });
        await col.doc('meta').set({ rev, n: parts.length });
        if (old && old.rev !== rev) for (let i = 0; i < old.n; i++) await col.doc(`part-${old.rev}-${i}`).delete().catch(() => {});
        return { rev, n: parts.length };
      }
    };
  }
  return { norm, keyOf, first, parse, fromText, empty, put, add, merge, match, store, cloud };
})();
if (typeof module !== 'undefined') module.exports = Lib;
