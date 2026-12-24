// Looking up any artist. Works when Nightreel runs at its own web address; a Claude page may not contact other sites.
//  - MusicBrainz: open database of artists, albums and track lists. One request a second, and it is asked again when it says it is busy.
//  - Audius: full songs that artists put up for free.
//  - YouTube: the official player, always visible, found with the person's own free key or a link they paste.
const Online = (() => {
  const on = !window.claude && /^https?:$/.test(location.protocol), memo = new Map(), MB = 'https://musicbrainz.org/ws/2/', AU = 'https://api.audius.co/v1/', APP = 'app_name=Nightreel';
  const json = async u => { const r = await fetch(u, { headers: { accept: 'application/json' } }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return r.json(); };
  const keep = (k, f) => { if (!memo.has(k)) memo.set(k, f().catch(e => { memo.delete(k); throw e; })); return memo.get(k); };
  let line = Promise.resolve(), last = 0;
  const mb = path => keep(path, () => { const run = line.then(async () => { const w = last + 1100 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); for (let n = 0; ; n++) { last = Date.now(); try { return await json(MB + path + '&fmt=json'); } catch (e) { if (n > 5 || (e.status && e.status !== 503)) throw e; await new Promise(r => setTimeout(r, Math.min(8000, 1200 * 2 ** n))); } } }); line = run.catch(() => {}); return run; });
  const e = encodeURIComponent, lucene = s => s.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, '\\$&');
  const track = t => ({ id: 'au:' + t.id, au: String(t.id), t: String(t.title || ''), a: String(t.user?.name || ''), al: '', d: t.duration });
  const free = list => (list || []).filter(t => t?.id && t.is_streamable !== false && !t.is_delete && t.access?.stream !== false).map(track);
  return {
    on,
    artists: q => mb(`artist?query=${e(lucene(q))}&limit=8`).then(r => (r.artists || []).map(a => ({ id: a.id, n: a.name, sub: [a.disambiguation, a.country || a.area?.name].filter(Boolean).join(', ') || 'Artist' }))),
    albums: id => mb(`release-group?artist=${e(id)}&release-group-status=website-default&limit=100`).then(r => (r['release-groups'] || []).filter(g => !(g['secondary-types'] || []).length && /^(Album|EP|Single)$/.test(g['primary-type'])).map(g => ({ id: g.id, n: g.title, y: (g['first-release-date'] || '').slice(0, 4), kind: g['primary-type'] || 'Other' })).sort((a, b) => b.y.localeCompare(a.y))),
    tracks: id => mb(`release?release-group=${e(id)}&inc=recordings&limit=10`).then(r => { const rel = (r.releases || []).sort((a, b) => (b.status === 'Official') - (a.status === 'Official'))[0]; return (rel?.media || []).flatMap(m => m.tracks || []).map(t => ({ t: t.title, d: (t.length || t.recording?.length || 0) / 1000 })); }),
    freeSongs: q => keep('au' + q, () => json(`${AU}tracks/search?query=${e(q)}&${APP}`)).then(r => free(r.data)),
    stream: id => `${AU}tracks/${e(id)}/stream?${APP}`,
    video: (s, key) => keep('yt' + s, () => json(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&videoCategoryId=10&maxResults=1&q=${e(s)}&key=${e(key)}`)).then(r => r.items?.[0]?.id?.videoId || null),
    videoId: s => /^[\w-]{11}$/.test(s.trim()) ? s.trim() : /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/.exec(s)?.[1] || null,
    player: () => keep('player', () => new Promise((res, rej) => { if (window.YT?.Player) return res(window.YT); window.onYouTubeIframeAPIReady = () => res(window.YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(new Error('no player')); document.head.append(s); }))
  };
})();
