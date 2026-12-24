// Synced lyrics: reading .lrc text, finding the line for a moment, and the demo songs' own made-up lines.
const Lyrics = (() => {
  const stamp = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
  function parse(text) {
    const out = []; let shift = 0; const tags = {};
    for (const raw of String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const tag = /^\s*\[(ti|ar|al|offset|by|length|re|ve|au|la)\s*:(.*)\]\s*$/i.exec(raw);
      if (tag) { tags[tag[1].toLowerCase()] = tag[2].trim(); continue; }
      const at = [...raw.matchAll(stamp)].map(m => +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 10 ** m[3].length : 0)), x = raw.replace(stamp, '').replace(/<\d+:\d+(\.\d+)?>/g, '').trim();
      if (at.length) for (const s of at) out.push({ s, x }); else out.push({ s: null, x });
    }
    shift = (parseFloat(tags.offset) || 0) / 1000;
    const timed = out.filter(l => l.s !== null);
    if (timed.length) return { sync: true, tags, lines: timed.map(l => ({ s: Math.max(0, l.s - shift), x: l.x })).sort((a, b) => a.s - b.s) };
    while (out.length && !out[0].x) out.shift(); while (out.length && !out.at(-1).x) out.pop();
    return { sync: false, tags, lines: out };
  }
  const time = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  const text = l => l.lines.map(x => (l.sync ? `[${time(x.s)}]` : '') + x.x).join('\n');
  // The line being sung at t, or -1 before the first.
  function at(l, t) { let a = 0, b = l.lines.length; while (a < b) { const m = (a + b) >> 1; if (l.lines[m].s <= t + .15) a = m + 1; else b = m; } return a - 1; }
  const demo = (bpm, every, words) => ({ sync: true, demo: true, tags: {}, lines: words.map((x, i) => ({ s: (4 + i * every) * 240 / bpm, x })) });
  const DEMO = {
    'demo:night-bus': demo(84, 2, ['Last bus rolling, windows black', 'City lights fold up behind my back', 'Nobody talks, the heater hums', 'I count the stops until morning comes', 'Seat by the door with your coat on my knees', 'Rain writing letters on the glass for me', 'One more bridge and the river turns', 'Night bus, night bus, let it burn', 'Carry me home']),
    'demo:paper-boats': demo(104, 3, ['We folded the map into paper boats', 'Set them down where the slow stream goes', 'Yours had a flag, mine had a name', 'Both of them leaned the very same way', 'Go little boat, go round the bend', 'Tell me if the water has an end', 'We ran on the bank till the sky went low', 'Two little boats and a long way to go']),
    'demo:cherry-soda': demo(118, 3, ['Two straws, one glass, half past four', 'Sun on the tiles of the corner store', 'You laugh so hard that the bubbles rise', 'Cherry red in the summer light', 'Shake it up, let it overflow', 'Turn up the radio, don’t go slow', 'Sticky fingers, nothing to do', 'All of July tastes like cherry and you', 'One more round']),
    'demo:slow-weather': demo(66, 2, ['Grey on the hill and it’s staying there', 'Kettle and quiet and unbrushed hair', 'Let the slow weather come on in', 'It knows where I keep my cardigan', 'Nothing to mend and nowhere to be', 'Just the slow weather and me']),
    'demo:last-arcade': demo(128, 4, ['Coins in my pocket, neon in my eyes', 'Last arcade standing under midnight skies', 'High score flashing with a stranger’s name', 'I came back to beat it, it’s still the same', 'One more life, one more try', 'Pixel hearts never say goodbye', 'They’re pulling the plug when the sun comes through', 'So press start, I’ll play you'])
  };
  return { parse, text, at, DEMO };
})();
if (typeof module !== 'undefined') module.exports = Lyrics;
