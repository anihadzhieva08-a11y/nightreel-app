// Looking up any artist. Works when Nightreel runs at its own web address; a Claude page may not contact other sites.
//  - MusicBrainz: open database of artists, albums and track lists. One request a second, and it is asked again when it says it is busy.
//  - Audius: full songs that artists put up for free.
//  - YouTube: the official player, always visible, found with the person's own free key or a link they paste. Lyric videos come first.
const Online = (() => {
  const on = !window.claude && /^https?:$/.test(location.protocol), memo = new Map(), MB = 'https://musicbrainz.org/ws/2/', AU = 'https://api.audius.co/v1/', APP = 'app_name=Nightreel';
  const json = async u => { const r = await fetch(u, { headers: { accept: 'application/json' } }); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return r.json(); };
  const keep = (k, f) => { if (!memo.has(k)) memo.set(k, f().catch(e => { memo.delete(k); throw e; })); return memo.get(k); };
  let line = Promise.resolve(), last = 0;
  const mb = path => keep(path, () => { const run = line.then(async () => { const w = last + 1100 - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); for (let n = 0; ; n++) { last = Date.now(); try { return await json(MB + path + '&fmt=json'); } catch (e) { if (n > 5 || (e.status && e.status !== 503)) throw e; await new Promise(r => setTimeout(r, Math.min(8000, 1200 * 2 ** n))); } } }); line = run.catch(() => {}); return run; });
  const e = encodeURIComponent, lucene = s => s.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, '\\$&');
  const track = t => ({ id: 'au:' + t.id, au: String(t.id), t: String(t.title || ''), a: String(t.user?.name || ''), al: '', d: t.duration });
  const free = list => (list || []).filter(t => t?.id && t.is_streamable !== false && !t.is_delete && t.access?.stream !== false).map(track);
  // ---- YouTube search, with the person's own key ----
  async function yt(what, params, key) {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${new URLSearchParams({ ...params, key })}`), j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const why = JSON.stringify(j.error || '');
    throw Object.assign(new Error('YouTube ' + r.status), { why: /quota|rateLimit/i.test(why) || r.status === 429 ? 'quota' : r.status === 400 || r.status === 403 ? 'key' : 'down' });
  }
  const plain = s => String(s || '').replace(/&(amp|quot|#39|lt|gt);/g, (_, x) => ({ amp: '&', quot: '"', '#39': "'", lt: '<', gt: '>' })[x]);
  const video = x => ({ id: x.id?.videoId || x.snippet?.resourceId?.videoId, t: plain(x.snippet?.title), ch: plain(x.snippet?.videoOwnerChannelTitle || x.snippet?.channelTitle) });
  // ---- does a video belong to a song? ----
  const flat = s => ` ${String(s || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/['’`´]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/ (and|the)(?= )/g, '')} `.replace(/ +/g, ' ');
  const FILL = / (lyrics?|lyrical|video|videos|official|audio|music|hd|hq|4k|mv|with|by|letra|testo|paroles|songtext|visualizer|tekst|текст|clip)(?= )/g;
  const OTHER = /\b(live|cover|covered|karaoke|instrumental|remix|slowed|sped|speed|nightcore|reaction|react|8d|hours?|loop|looped|tutorial|acoustic|mashup|piano|guitar|parody|reverb|boosted|teaser|trailer|shorts|album|playlist|mix|chipmunk)\b/g;
  const BR = /[([{][^)\]}]*[)\]}]/g, bare = s => flat(s).replace(FILL, '').trim();
  // 0 means another song. Otherwise higher is better: lyric videos first, live versions and covers last.
  function score(s, v) {
    const title = flat(v.t), a = flat(Lib.first(s.a)).trim();
    if (a && !title.includes(` ${a} `) && !flat(v.ch).includes(` ${a} `) && !flat(v.ch).replace(/ /g, '').includes(a.replace(/ /g, ''))) return 0;
    const [main, ...tail] = s.t.replace(BR, ' ').split(/\s[-–—]\s/), want = bare(main), raw = flat(main).trim();
    const extra = [...(s.t.match(BR) || []), ...tail].filter(x => !/\b(feat|ft|with|remaster(ed)?|from|edit|mono|stereo|bonus|single|deluxe|original|explicit|album version)\b/i.test(x)).map(x => flat(x).trim());
    if (!raw || extra.some(x => !title.includes(` ${x} `))) return 0;
    const parts = v.t.replace(BR, ' ').replace(/["“”„«»]/g, ' - ').split(/\s[-–—:~]+\s|[|｜/•]+|\s-|-\s/).map(x => x.replace(/\s(feat|ft)\.?\s.*$/i, ''));
    const fits = x => { const f = flat(x).trim(), b = bare(x), no = y => ` ${y} `.replace(` ${a} `, ' ').trim(); return f === raw || no(f) === raw || !!want && (b === want || no(b) === want); };
    if (!parts.some(fits)) return 0;
    const own = new Set(flat(s.t + ' ' + s.a).match(OTHER) || []), odd = (title.match(OTHER) || []).some(x => !own.has(x));
    return 10 + (/ (lyrics?|lyrical|letra|tekst|текст|paroles|testo|songtext) /.test(title) ? 5 : 0) - (/official (music )?video|\bmv\b/i.test(v.t) ? 2 : 0) - (odd ? 9 : 0);
  }
  return {
    on,
    artists: q => mb(`artist?query=${e(lucene(q))}&limit=8`).then(r => (r.artists || []).map(a => ({ id: a.id, n: a.name, sub: [a.disambiguation, a.country || a.area?.name].filter(Boolean).join(', ') || 'Artist' }))),
    albums: id => mb(`release-group?artist=${e(id)}&release-group-status=website-default&limit=100`).then(r => (r['release-groups'] || []).filter(g => !(g['secondary-types'] || []).length && /^(Album|EP|Single)$/.test(g['primary-type'])).map(g => ({ id: g.id, n: g.title, y: (g['first-release-date'] || '').slice(0, 4), kind: g['primary-type'] || 'Other' })).sort((a, b) => b.y.localeCompare(a.y))),
    tracks: id => mb(`release?release-group=${e(id)}&inc=recordings&limit=10`).then(r => { const rel = (r.releases || []).sort((a, b) => (b.status === 'Official') - (a.status === 'Official'))[0]; return (rel?.media || []).flatMap(m => m.tracks || []).map(t => ({ t: t.title, d: (t.length || t.recording?.length || 0) / 1000 })); }),
    freeSongs: q => keep('au' + q, () => json(`${AU}tracks/search?query=${e(q)}&${APP}`)).then(r => free(r.data)),
    stream: id => `${AU}tracks/${e(id)}/stream?${APP}`,
    // One search returns 50 results and YouTube allows 100 searches a day, so every result is used for as many songs as it fits.
    findSong: (s, key) => yt('search', { part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: 50, q: `${s.a} ${s.t} lyrics` }, key).then(r => (r.items || []).map(video).filter(v => v.id)),
    async findArtist(a, key) {
      const r = await yt('search', { part: 'snippet', type: 'video,playlist', maxResults: 50, q: `${a} lyrics` }, key), out = [];
      const lists = (r.items || []).filter(x => x.id?.playlistId).sort((x, y) => /lyric/i.test(y.snippet.title) - /lyric/i.test(x.snippet.title)).slice(0, 5);
      for (const l of await Promise.all(lists.map(x => yt('playlistItems', { part: 'snippet', maxResults: 50, playlistId: x.id.playlistId }, key).catch(() => ({})))))
        for (const x of l.items || []) out.push(video(x));
      return [...(r.items || []).map(video), ...out].filter((v, i, all) => v.id && all.findIndex(y => y.id === v.id) === i);
    },
    // Which of these videos still exist and may play inside another page.
    async usable(ids, key) {
      const ok = new Set(); for (let i = 0; i < ids.length; i += 50) for (const v of (await yt('videos', { part: 'status', id: ids.slice(i, i + 50).join(), maxResults: 50 }, key)).items || []) if (v.status?.embeddable !== false) ok.add(v.id);
      return ok;
    },
    score,
    videoId: s => /^[\w-]{11}$/.test(s.trim()) ? s.trim() : /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/.exec(s)?.[1] || null,
    player: () => keep('player', () => new Promise((res, rej) => { if (window.YT?.Player) return res(window.YT); window.onYouTubeIframeAPIReady = () => res(window.YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => rej(new Error('no player')); document.head.append(s); }))
  };
})();
