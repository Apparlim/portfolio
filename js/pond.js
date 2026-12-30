{
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
SITE.projects.forEach((p, i) => p.id = 'project-' + (p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || i + 1));
const link = l => el('a', { href: l.url, target: '_blank', rel: 'noopener', textContent: l.label });

document.title = SITE.fullName || SITE.name;
if (SITE.paper) document.documentElement.style.setProperty('--paper', SITE.paper);
if (SITE.color) document.documentElement.style.setProperty('--accent', SITE.color);
document.querySelectorAll('[data-menu]').forEach(n => n.textContent = SITE.menu[n.dataset.menu] || n.textContent);
// text with *stars* becomes text with a brush stroke
const rich = t => el('p', {}, ...t.split(/\*([^*]+)\*/).map((x, i) => i % 2 ? el('mark', { textContent: x }) : x));
// which page is open; the front page is #home, or no address at all
const where = () => { const h = location.hash.slice(1); return h === 'home' ? '' : h === 'resume' ? 'projects' : h === 'work' ? 'about' : h; };
$('name').append(el('a', { href: '#home', textContent: SITE.name }));
if (SITE.stamp) { const m = el('span', { className: 'seal' }, el('b', { textContent: SITE.stamp })); m.setAttribute('aria-hidden', 'true'); $('name').append(m); }
$('foot').append(el('a', { href: '#home', textContent: '© ' + new Date().getFullYear() + ' ' + (SITE.fullName || SITE.name) }), SITE.note ? ' · ' + SITE.note : '');

/* ---- fish that visitors draw: kept only in their own browser ---- */
const drawn = [];
// drawn fish live until the page is refreshed. they stay while you move around, and when you come back with the back button
try {
  localStorage.removeItem('my-fish');
  if (performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') sessionStorage.removeItem('my-fish');
} catch {}
try { for (const d of JSON.parse(sessionStorage.getItem('my-fish') || '[]').slice(-4)) if (/^data:image\/png/.test(d)) { const i = new Image(); i.onload = () => drawn.push(i); i.src = d; } } catch {}
// bend a flat picture along a line of points: thin slices, each following the one in front
function wriggle(g, img, s, L, phase, flip, a = 1) {
  const n = 64, N = s.length - 1, w = img.width, h = img.height, H = L * h / w;
  const at = t => { const k = Math.min(N - .001, t * N), i = k | 0, u = k - i, p = s[i], q = s[i + 1], an = Math.atan2(p.y - q.y, p.x - q.x), v = Math.sin(phase - t * 5) * L * .05 * (.1 + t ** 1.5); return [p.x + (q.x - p.x) * u - Math.sin(an) * v, p.y + (q.y - p.y) * u + Math.cos(an) * v]; };
  const slice = (dx, dy, over) => { for (let k = n - 1; k >= 0; k--) {
    const t = (k + .5) / n, p = at(t), b = at(Math.max(0, t - .05)), c = at(Math.min(1, t + .05));
    g.save(); g.translate(p[0] + dx, p[1] + dy); g.rotate(Math.atan2(b[1] - c[1], b[0] - c[0])); g.scale(1, flip); g.drawImage(img, w * (1 - (k + 1) / n) - over * w / L, 0, w / n + 2 * over * w / L, h, -L / n / 2 - over, -H / 2, L / n + over * 2, H); g.restore(); } };
  g.globalAlpha = .13 * a; g.filter = 'brightness(0)'; slice(L * .05, L * .09, 0); g.filter = 'none'; g.globalAlpha = a; slice(0, 0, 1); g.globalAlpha = 1;
}

/* ---- koi ---- */
const still = matchMedia('(prefers-reduced-motion:reduce)');
const pond = (() => {
  const cv = $('pond'), TAU = Math.PI * 2, N = 16;
  const RED = '#e2502b', INK = '#2b2a2e', WHITE = '#fffaf1', GOLD = '#f0b23c';
  // colour patches: [place along body 0-1, side -1..1, length, width, colour]
  const kinds = [
    { base: WHITE, fin: '#f4e9dc', spots: [[.13, 0, .09, .8, RED], [.4, .2, .13, .95, RED], [.7, -.2, .09, .9, RED]] },
    { base: '#ee7a2f', fin: '#f6b07a', spots: [[.5, 0, .2, .35, '#f79a4d'], [.1, 0, .06, .5, '#f79a4d']] },
    { base: INK, fin: '#6b6870', spots: [[.12, .3, .08, .8, RED], [.36, -.4, .12, .7, WHITE], [.52, .5, .1, .7, RED], [.76, -.1, .08, .8, WHITE]] },
    { base: WHITE, fin: '#efe6dc', spots: [[.2, .1, .11, .85, RED], [.56, -.2, .12, .85, RED], [.38, .6, .05, .4, INK], [.47, -.6, .05, .45, INK], [.72, .3, .05, .5, INK]] },
    { base: GOLD, fin: '#f7d58c', spots: [[.45, 0, .26, .3, '#f9cf72']] }
  ];
  const girth = [[0, .1], [.03, .42], [.1, .72], [.22, .95], [.36, 1], [.55, .84], [.74, .52], [.9, .26], [1, .19]];
  const wide = t => { let i = 1; while (i < girth.length - 1 && girth[i][0] < t) i++;
    const [a, x] = girth[i - 1], [b, y] = girth[i], k = (t - a) / (b - a); return x + (y - x) * k; };
  let g = cv.getContext('2d'), W = 0, H = 0, fish = [], rings = [], on = false, id = 0, last = 0, mouse = null, calm = null, menu = null, pads = [], petals = [], lure = null, chosen = null, guests = [];

  /* full moon: its light lies on the water under the koi, and breaks up when something moves */
  // if the page was cut off last time (a crash), begin in the lighter mode
  let cut = false; try { cut = localStorage.getItem('portfolio-awake') === '1'; } catch {}
  const awake = yes => { try { yes ? localStorage.setItem('portfolio-awake', '1') : localStorage.removeItem('portfolio-awake'); } catch {} };
  awake(true); addEventListener('pagehide', () => awake(false)); addEventListener('pageshow', () => awake(true));
  let veil = null, easy = cut, sharp = 0, slow = 0, count = 0;
  const wet = $('water'); let q2 = wet.getContext('2d', { alpha: false }), dark = false, moon = null, face = null, sparks = [], stir = 0;
  const dice = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  function disc(S) {
    const pic = el('canvas', { width: S, height: S }), c = pic.getContext('2d'); c.scale(S / 200, S / 200);
    c.beginPath(); c.arc(100, 100, 99, 0, TAU); c.clip();
    let v = c.createRadialGradient(84, 78, 10, 100, 100, 100); v.addColorStop(0, '#fffdf0'); v.addColorStop(.7, '#f8eecb'); v.addColorStop(1, '#dfcf9f'); c.fillStyle = v; c.fillRect(0, 0, 200, 200);
    // the dark seas, soft at the edges, then a few bright craters
    for (const [z, sea] of [[7, [[62, 66, 25, 22, .5], [58, 98, 20, 30, .46], [92, 52, 19, 13, .42], [84, 74, 20, 12, .3], [120, 66, 18, 15, .5], [138, 86, 17, 15, .46], [150, 108, 10, 13, .36], [128, 104, 10, 9, .26], [166, 72, 8, 11, .42], [76, 128, 15, 11, .34], [54, 122, 9, 9, .3]]], [2.5, [[48, 84, 8, 13, .16], [70, 58, 12, 7, .14], [124, 62, 10, 8, .15], [140, 92, 9, 7, .14], [66, 104, 10, 8, .13]]]]) {
      c.filter = `blur(${S / 200 * z}px)`;
      for (const [x, y, a, b, o] of sea) { c.fillStyle = `rgba(140,134,120,${o * .85})`; c.beginPath(); c.ellipse(x, y, a, b, x % 3, 0, TAU); c.fill(); }
    }
    c.filter = `blur(${S / 200 * .9}px)`;
    c.strokeStyle = 'rgba(255,253,240,.3)'; c.lineWidth = 1.3; for (let i = 0; i < 9; i++) { const a = i * .74 + .3, l = 18 + dice(i) * 26; c.beginPath(); c.moveTo(92 + Math.cos(a) * 5, 168 + Math.sin(a) * 5); c.lineTo(92 + Math.cos(a) * l, 168 + Math.sin(a) * l); c.stroke(); }
    for (const [x, y, z] of [[92, 168, 4.5], [70, 86, 3], [52, 80, 2], [112, 142, 2.4], [130, 150, 2], [108, 126, 1.8], [146, 134, 2.2]]) { c.fillStyle = 'rgba(255,254,244,.75)'; c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); }
    c.filter = 'none';
    return pic;
  }
  function rise(k) {
    const m = document.querySelector('nav').getBoundingClientRect(), small = W < 700;
    const R = small ? Math.min(W * .3, 128) : Math.min(150, Math.max(66, H * .155));
    moon = small ? { x: m.left + m.width / 2, y: m.top + scrollY + m.height * .47, R } : { x: (calm.x + calm.rx - 50 + m.left) / 2 - R * .3, y: Math.max(R + 22, Math.min(H * .24, menu.y - menu.ry + R * .8)), R };
    face = disc(Math.ceil(R * 2 * k));
    sparks = Array.from({ length: small ? 120 : 260 }, (_, i) => { const d = dice(i) ** 1.7, y = moon.y + R * .8 + d * (H - moon.y), side = (dice(i + 500) + dice(i + 900) - 1);
      return { x: moon.x + side * (R * .95 + (y - moon.y) * .34), y, l: (4 + dice(i + 77) * 20) * (.7 + d * .8), a: (1 - side * side) * (1 - d * .45), p: dice(i + 33) * TAU, s: .7 + dice(i + 44) * 1.5 }; });
  }
  let base = null, dipped = 0;
  // the water, the glow and the shade over the koi never move, so they are painted once
  function dip() {
    const old = q2; base = el('canvas', { width: Math.ceil(W / 2), height: Math.ceil(H / 2) }); q2 = base.getContext('2d'); q2.scale(.5, .5);
    const { x, y, R } = moon; let v = q2.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, '#0b1a36'); v.addColorStop(.55, '#0f2947'); v.addColorStop(1, '#123a52'); q2.fillStyle = v; q2.fillRect(0, 0, W, H);
    v = q2.createRadialGradient(x, y, R * .8, x, y, R * 5.5); v.addColorStop(0, 'rgba(190,212,240,.5)'); v.addColorStop(.16, 'rgba(140,176,216,.27)'); v.addColorStop(.5, 'rgba(96,140,190,.1)'); v.addColorStop(1, 'rgba(96,140,190,0)'); q2.fillStyle = v; q2.fillRect(0, 0, W, H);
    q2.save(); q2.translate(x, y); q2.scale(1, (H - y) / R); v = q2.createRadialGradient(0, 0, 0, 0, 0, R); v.addColorStop(0, 'rgba(255,240,200,.34)'); v.addColorStop(.5, 'rgba(240,232,214,.09)'); v.addColorStop(1, 'rgba(240,232,214,0)'); q2.fillStyle = v; q2.fillRect(-R, 0, R * 2, R); q2.restore();
    q2 = old; const far = Math.max(W * .62, H * .8);
    $('shade').style.background = `radial-gradient(circle at ${x}px ${y}px,rgba(12,30,66,.03) ${R}px,rgba(12,30,66,.2) ${R + (far - R) * .45}px,rgba(10,26,60,.42) ${far}px)`;
  }
  function moonlight(t) {
    const { x, y, R } = moon; q2.drawImage(base, 0, 0, W, H);
    for (let i = 0; i < 54; i++) { const a = .28 + .3 * Math.sin(t * (.5 + dice(i) * .9) + i); q2.fillStyle = `rgba(226,236,255,${Math.max(.05, a)})`; q2.beginPath(); q2.arc(dice(i + 200) * W + Math.sin(t * .8 + i) * 1.5, dice(i + 300) * H, .6 + dice(i + 400) * .9, 0, TAU); q2.fill(); }
    let near = 0;
    for (const f of fish) for (const n of [0, 8, 15]) near = Math.max(near, 1 - Math.hypot(f.s[n].x - x, f.s[n].y - y) / (R * 1.5));
    for (const o of rings) { const d = Math.hypot(o.x - x, o.y - y), e = 6 + Math.min(1, o.t) * o.r; if (d < R + e) near = Math.max(near, (1.28 - o.t) * Math.min(1, o.r / 90)); }
    stir += (near - stir) * .08;
    const n = face.width, step = 2, u = n / (R * 2);
    for (let j = -R; j < R; j += step) {
      const low = (j / R + 1) / 2, A = R * (.008 + low * .03 + stir * (.016 + low * .03)), dx = Math.sin(j / R * 7.5 - t * 1.5) * A + Math.sin(j / R * 17 + t * 2.3) * A * .35;
      q2.drawImage(face, 0, (j + R) * u, n, Math.min(step * u, n - (j + R) * u), x - R + dx, y + j, R * 2, step + .4);
    }
    q2.lineCap = 'round';
    for (const o of sparks) { const a = Math.max(0, Math.sin(t * o.s + o.p)) ** 1.5 * o.a * .95; if (a < .03) continue; const w = o.l * (.6 + a), z = Math.sin(t * .9 + o.p) * 3;
      q2.strokeStyle = `rgba(255,243,205,${a})`; q2.lineWidth = 1.3 + a * 1.1; q2.beginPath(); q2.moveTo(o.x - w + z, o.y); q2.quadraticCurveTo(o.x + z, o.y + 2.2, o.x + w + z, o.y); q2.stroke(); }
  }

  const add = (i, n) => {
    const a = i / n * TAU + .5, L = Math.min(190, Math.max(105, W * .17), Math.max(105, H * .31)) * (.82 + (i * 37 % 10) / 28);
    const x = W / 2 + Math.cos(a) * W * .4, y = H / 2 + Math.sin(a) * H * .38, dir = a + (i % 2 ? 1.7 : -1.7);
    return { ...kinds[i % kinds.length], L, dir, phase: i * 2, want: dir, drift: i, scare: 0, speed: 38 + i * 37 % 17,
      s: Array.from({ length: N + 1 }, (_, k) => ({ x: x - Math.cos(dir) * k * L / N, y: y - Math.sin(dir) * k * L / N })) };
  };
  // move a new koi to the emptiest water nearby
  const open = f => {
    const far = (x, y, o) => Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry), e = f.L * .45;
    let best = -9, bx = 0, by = 0;
    for (let i = 0; i < 160; i++) {
      const x = e + Math.random() * (W - e * 2), y = e * .8 + Math.random() * (H - e * 1.6);
      const v = Math.min(1.35, far(x, y, calm)) + Math.min(1.35, far(x, y, menu)) + Math.min(1, ...fish.map(o => Math.hypot(o.s[6].x - x, o.s[6].y - y) / f.L / 1.3));
      if (v > best) { best = v; bx = x; by = y; }
    }
    f.dir = f.want = by < H / 2 ? Math.PI : 0;                 // along the top or the bottom
    f.s.forEach((p, k) => { p.x = bx - Math.cos(f.dir) * (k - 6) * f.L / N; p.y = by; });
    return f;
  };
  const size = () => {
    const w = document.documentElement.clientWidth, h = innerHeight, k = Math.min(2, devicePixelRatio || 1, easy ? 1 : Math.max(1, Math.sqrt(1.6e6 / (w * h))));
    if (w === W && h === H && k === sharp) return; sharp = k;
    const sx = W ? w / W : 1, sy = H ? h / H : 1;
    fish.forEach(f => { const dx = f.s[0].x * (sx - 1), dy = f.s[0].y * (sy - 1); f.s.forEach(p => { p.x += dx; p.y += dy; }); });
    W = w; H = h; cv.width = w * k; cv.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
    const a = $('name').getBoundingClientRect();
    calm = { x: a.left + a.width / 2 + 10, y: a.top + scrollY + a.height / 2 + 34, rx: a.width / 2 + 50, ry: a.height / 2 + 52 };
    const m = document.querySelector('nav').getBoundingClientRect();
    menu = { x: m.left + m.width / 2, y: m.top + scrollY + m.height / 2, rx: m.width / 2 + 34, ry: m.height / 2 + 26 };
    const n = Math.min(SITE.fish || 0, w < 600 ? Math.max(3, Math.min(5, SITE.projects.length)) : 12);
    if (fish.length !== n) { fish = []; for (let i = 0; i < n; i++) fish.push(open(add(i, n))); label(); }
    plant(k);
    { const e = Math.min(1.25, k); wet.width = W * e; wet.height = H * e; q2.setTransform(e, 0, 0, e, 0, 0); rise(e); dip(); dipped = 0; }
    // koi look deeper and paler under the name, so the text stays easy to read
    const rx = calm.rx * 1.45, ry = calm.ry * 1.5; veil = el('canvas', { width: 256, height: 128 });
    const vq = veil.getContext('2d'); vq.scale(128, 64); const vg = vq.createRadialGradient(1, 1, 0, 1, 1, 1); vg.addColorStop(0, 'rgba(0,0,0,.76)'); vg.addColorStop(.5, 'rgba(0,0,0,.76)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); vq.fillStyle = vg; vq.fillRect(0, 0, 2, 2);
    veil.at = [calm.x - rx, calm.y - ry, rx * 2, ry * 2];
  };

  // the visitor's own fish join in
  const invite = () => { guests = drawn.slice(-4).map((img, i) => guests.find(f => f.img === img) || Object.assign(add(i + 7, 5), { img, flip: 1, L: Math.min(150, Math.max(84, W * .13)) * Math.min(1, img.width / img.height * 1.15) })); };
  /* a button rides on every koi that has a project */
  function label() {
    $('koi').replaceChildren(...fish.flatMap((f, i) => {
      f.job = SITE.projects[i % Math.max(1, SITE.projects.length)];
      if (!f.job) return [];
      const d = Math.max(60, f.L * .8), b = f.btn = el('button', { type: 'button' }, el('span', { textContent: f.job.name }));
      b.setAttribute('aria-label', 'Project: ' + f.job.name);
      b.style.width = b.style.height = d + 'px'; f.d = d;
      b.onpointerenter = b.onfocus = () => f.hold = true;
      b.onpointerleave = b.onblur = () => f.hold = false;
      b.onclick = () => pick(f);
      return [b];
    }));
  }
  const ride = () => fish.forEach(f => f.btn && (f.btn.style.transform = `translate(${f.s[6].x - f.d / 2}px,${f.s[6].y - f.d / 2}px)`));
  function pick(f) {
    chosen = f;
    $('ct').textContent = f.job.name; $('cp').textContent = f.job.about;
    $('ca').href = '#' + f.job.id;
    $('ca').textContent = f.job.demo ? 'Try it live' : 'Read the story';
    const c = $('card'), p = f.s[6]; c.hidden = false;
    const w = c.offsetWidth, h = c.offsetHeight;
    c.style.left = Math.max(16, Math.min(W - w - 16, p.x - w / 2)) + 'px';
    c.style.top = Math.max(16, Math.min(H - h - 16, p.y + (p.y + f.L * .55 + h < H ? f.L * .55 : -f.L * .55 - h))) + 'px';
    $('cx').focus({ preventScroll: true });
  }
  function drop(back) {
    if (!chosen) return;
    $('card').hidden = true;
    if (back) chosen.btn.focus({ preventScroll: true });
    chosen = null;
  }
  $('cx').onclick = () => drop(true);
  addEventListener('keydown', e => e.key === 'Escape' && drop(true));

  /* lily pads: each is drawn once, then moved around as a picture */
  function lily(R, k, seed, flower) {
    const c = el('canvas'), S = R * 2.5; c.width = c.height = S * k;
    const p = c.getContext('2d'); p.scale(k, k); p.translate(S / 2, S / 2);
    const leaf = q => { p.beginPath(); p.moveTo(R * .08, 0);
      for (let i = 0; i <= 60; i++) { const a = .16 + i / 60 * (TAU - .32), d = R * q * (1 + .018 * Math.sin(a * 7 + seed) + .014 * Math.sin(a * 11 + seed * 2)); p.lineTo(Math.cos(a) * d, Math.sin(a) * d); } p.closePath(); };
    let v = p.createRadialGradient(-R * .25, -R * .3, R * .05, 0, 0, R);
    v.addColorStop(0, '#a5bf7d'); v.addColorStop(.6, '#7fa066'); v.addColorStop(1, '#5d8257');
    leaf(1); p.fillStyle = v; p.fill();
    p.save(); p.clip();
    p.strokeStyle = 'rgba(226,238,196,.5)'; p.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = .42 + i * (TAU - .84) / 12, x = Math.cos(a), y = Math.sin(a);
      p.lineWidth = R * .016; p.beginPath(); p.moveTo(0, 0); p.lineTo(x * R * .66, y * R * .66);
      for (const z of [.17, -.17]) { p.moveTo(x * R * .62, y * R * .62); p.lineTo(Math.cos(a + z) * R * .93, Math.sin(a + z) * R * .93); } p.stroke(); }
    leaf(1); p.lineWidth = R * .09; p.strokeStyle = 'rgba(52,82,54,.28)'; p.stroke();
    p.restore(); leaf(1); p.lineWidth = 1; p.strokeStyle = 'rgba(52,82,54,.55)'; p.stroke();
    if (flower) {
      p.translate(-R * .22, R * .1);
      p.fillStyle = 'rgba(40,60,42,.25)'; p.beginPath(); p.ellipse(R * .05, R * .08, R * .52, R * .5, 0, 0, TAU); p.fill();
      for (const [n, len, w, a0, c1, c2] of [[9, .6, .19, 0, '#e58fa6', '#fbdde2'], [8, .47, .17, .35, '#ec9fb2', '#fdeaec'], [6, .3, .13, .1, '#f3b6c3', '#fff6f4']])
        for (let i = 0; i < n; i++) { p.save(); p.rotate(a0 + i / n * TAU);
          const l = R * len, h = R * w; v = p.createLinearGradient(0, 0, l, 0); v.addColorStop(0, c2); v.addColorStop(1, c1);
          p.beginPath(); p.moveTo(0, 0); p.bezierCurveTo(l * .25, -h, l * .75, -h * .9, l, 0); p.bezierCurveTo(l * .75, h * .9, l * .25, h, 0, 0);
          p.fillStyle = v; p.fill(); p.lineWidth = .7; p.strokeStyle = 'rgba(170,75,100,.38)'; p.stroke(); p.restore(); }
      p.fillStyle = '#efb93f'; p.beginPath(); p.arc(0, 0, R * .1, 0, TAU); p.fill();
      p.fillStyle = '#c98922'; for (let i = 0; i < 9; i++) { p.beginPath(); p.arc(Math.cos(i * .7) * R * .07, Math.sin(i * .7) * R * .07, R * .014, 0, TAU); p.fill(); }
    }
    return c;
  }
  function plant(k) {
    const R = Math.min(92, Math.max(40, W * .078)), up = W < 600 ? .14 : 0;
    pads = !SITE.lilyPads ? [] : [[.94, .87 - up, 1, .6, 1], [.835, .985 - up, .58, 2.4, 0], [1, .66 - up, .52, 4, 0], [.045, .09, .86, 3.6, 0], [.15, .005, .5, 5.2, 0], [.005, .3, .42, 1.2, 0]]
      .map(([x, y, z, a, fl], i) => ({ x: x * W, y: y * H, R: R * z, a, i, dx: 0, dy: 0, vx: 0, vy: 0, pic: lily(R * z, k, i, fl) }));
    if (!petals.length && SITE.petals) petals = Array.from({ length: W < 600 ? 4 : 8 }, (_, i) => blossom(i / 8));
  }
  // a petal falls (z 1 to 0), lands with a ripple, floats, then fades
  const blossom = age => ({ x: Math.random() * W * 1.1, y: Math.random() * H * .9, z: 1 - age * 1.2, a: Math.random() * TAU, w: Math.random() * 2 - 1, r: 5 + Math.random() * 4, float: 5 + Math.random() * 7 });
  function garden(dt, t) {
    for (const p of pads) {
      for (const f of fish) { const h = f.s[1], x = p.x + p.dx - h.x, y = p.y + p.dy - h.y, d = Math.hypot(x, y) || 1, m = p.R + 14;
        if (d < m) { p.vx += x / d * (m - d) * dt * .9; p.vy += y / d * (m - d) * dt * .9; } }
      p.vx -= (p.dx * .8 + p.vx * 1.1) * dt; p.vy -= (p.dy * .8 + p.vy * 1.1) * dt; p.dx += p.vx * dt; p.dy += p.vy * dt;
      p.now = p.a + Math.sin(t * .22 + p.i) * .09 + p.dx * .006;
    }
    petals.forEach((p, i) => {
      const was = p.z;
      if (p.z > 0) { p.z -= dt * .17; p.x += (Math.sin(t * 1.3 + i * 2) * 16 - 14) * dt; p.y += 20 * dt; p.a += p.w * dt * 1.6;
        if (p.z <= 0 && was > 0) rings.push({ x: p.x, y: p.y, t: 0, r: 22 }); }
      else { p.float -= dt; p.x -= 3 * dt; p.a += p.w * dt * .15; if (p.float < 0) petals[i] = blossom(-Math.random() * .4); }
    });
  }
  function drawGarden() {
    for (const p of pads) {
      const S = p.R * 2.5, x = p.x + p.dx, y = p.y + p.dy;
      g.fillStyle = 'rgba(50,58,66,.1)'; for (const q of [1.05, .96]) { g.beginPath(); g.arc(x + p.R * .1, y + p.R * .16, p.R * q, 0, TAU); g.fill(); }
      g.save(); g.translate(x, y); g.rotate(p.now ?? p.a); g.drawImage(p.pic, -S / 2, -S / 2, S, S); g.restore();
    }
    for (const p of petals) {
      const z = Math.max(0, p.z), up = z * 70, k = 1 + z * .5, seen = Math.min(1, (1.4 - p.z) * 3, p.z > 0 ? 1 : p.float / 1.5);
      if (p.z > 1.35 || seen <= 0) continue;
      const shape = () => { g.beginPath(); g.moveTo(-p.r, 0); g.bezierCurveTo(-p.r * .5, -p.r * .95, p.r * .6, -p.r * .9, p.r, -p.r * .22); g.lineTo(p.r * .72, 0); g.lineTo(p.r, p.r * .22); g.bezierCurveTo(p.r * .6, p.r * .9, -p.r * .5, p.r * .95, -p.r, 0); g.fill(); };
      g.save(); g.globalAlpha = seen * (1 - z * .6); g.translate(p.x + 2 + up * .4, p.y + 3 + up * .6); g.rotate(p.a); g.scale(k, k); g.fillStyle = 'rgba(50,58,66,.16)'; shape(); g.restore();
      g.save(); g.globalAlpha = seen; g.translate(p.x, p.y - up * .3); g.rotate(p.a); g.scale(k, k * (.65 + .35 * Math.cos(p.a * 2 * z))); g.fillStyle = '#f3b3c0'; shape(); g.fillStyle = 'rgba(214,96,124,.35)'; g.beginPath(); g.ellipse(-p.r * .55, 0, p.r * .4, p.r * .2, 0, 0, TAU); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  }

  function swim(f, dt, t) {
    const h = f.s[0];
    f.drift += dt * .35;
    let vx = Math.cos(f.dir + Math.sin(f.drift * 1.7) * .9), vy = Math.sin(f.dir + Math.sin(f.drift * 1.7) * .9);
    const m = Math.min(f.L * .85, W * .28, H * .17);                                   // turn back near the edges
    if (h.x < m) vx += (m - h.x) / m * 5; if (h.x > W - m) vx -= (h.x - W + m) / m * 5;
    if (h.y < m) vy += (m - h.y) / m * 5; if (h.y > H - m) vy -= (h.y - H + m) / m * 5;
    for (const o of [calm, menu]) {
      const cx = (h.x - o.x) / o.rx, cy = (h.y - o.y) / o.ry, c = Math.hypot(cx, cy) || 1;
      if (c < 1.15) { const q = (W < 600 ? .45 : 1) * Math.max(0, Math.min(1, Math.min(h.x, W - h.x, h.y, H - h.y) / m)); vx += cx / c * (1.15 - c) * 3 * q; vy += cy / c * (1.15 - c) * 4 * q; }
    }   // mostly go around the name
    for (const o of fish) if (o !== f) {
      const q = o.s[5], dx = h.x - q.x, dy = h.y - q.y, d = Math.hypot(dx, dy) || 1;
      if (d < f.L * .8) { vx += dx / d * (1 - d / f.L / .8) * 2; vy += dy / d * (1 - d / f.L / .8) * 2; }
    }
    if (lure && f.job) {                            // curious koi come to look at a click
      const dx = lure.x - h.x, dy = lure.y - h.y, d = Math.hypot(dx, dy) || 1;
      if (d > 50 && d < 480) { vx += dx / d * 2.2; vy += dy / d * 2.2; }
    }
    if (mouse && !f.job) {
      const dx = h.x - mouse.x, dy = h.y - mouse.y, d = Math.hypot(dx, dy) || 1;
      if (d < 130) { vx += dx / d * 4 * (1 - d / 130); vy += dy / d * 4 * (1 - d / 130); f.scare = Math.max(f.scare, 1 - d / 130); }
    }
    let turn = Math.atan2(vy, vx) - f.dir;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    f.scare *= Math.exp(-dt * .9);
    const stay = f.hold || chosen === f ? 1 : 0;
    f.slow = (f.slow || 0) + (stay - (f.slow || 0)) * Math.min(1, dt * 5);
    const v = f.speed * (1 - f.slow * .88) * (1 + f.scare * 2.4 + .25 * Math.sin(t * .6 + f.drift));
    f.bend = (f.bend || 0) + (Math.max(-1, Math.min(1, turn * 1.5)) - (f.bend || 0)) * Math.min(1, dt * 2.5);
    const near = Math.max(0, 1 - Math.min(h.x, W - h.x, h.y, H - h.y) / m);   // sharper turns by the edge
    f.dir += f.bend * dt * v / (f.L * .6) * (1 + Math.min(1.6, near) * 1.7);          // wide, natural turns
    f.phase += dt * (2.4 + v * .055);
    h.x += Math.cos(f.dir) * v * dt; h.y += Math.sin(f.dir) * v * dt;
    for (let i = 1; i <= N; i++) {
      const a = f.s[i - 1], b = f.s[i], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = f.L / N / d;
      b.x = a.x + (b.x - a.x) * k; b.y = a.y + (b.y - a.y) * k;
    }
  }

  function smooth(p) {                              // closed soft curve through points
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = p.length;
    g.beginPath(); g.moveTo(...mid(p[n - 1], p[0]));
    for (let i = 0; i < n; i++) g.quadraticCurveTo(...p[i], ...mid(p[i], p[(i + 1) % n]));
    g.closePath();
  }
  function draw(f) {
    const L = f.L, B = L * .118, q = [];
    for (let i = 0; i <= N; i++) {                  // spine with the swimming wave added
      const a = f.s[Math.max(0, i - 1)], b = f.s[Math.min(N, i + 1)], an = Math.atan2(a.y - b.y, a.x - b.x);
      const w = Math.sin(f.phase - i * .36) * L * .045 * (.12 + (i / N) ** 1.6);
      q.push({ x: f.s[i].x - Math.sin(an) * w, y: f.s[i].y + Math.cos(an) * w });
    }
    q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(N, i + 1)]; p.a = Math.atan2(a.y - b.y, a.x - b.x); });
    const pt = (t, s) => { const k = Math.min(N - .001, t * N), i = k | 0, u = k - i, a = q[i], b = q[i + 1], w = wide(t) * B * s;
      return [a.x + (b.x - a.x) * u - Math.sin(a.a) * w, a.y + (b.y - a.y) * u + Math.cos(a.a) * w]; };
    const edge = k => { const o = []; for (let i = 0; i <= 18; i++) o.push(pt(i / 18, k)); for (let i = 18; i >= 0; i--) o.push(pt(i / 18, -k)); return o; };
    const local = (p, a, fn) => { g.save(); g.translate(p[0], p[1]); g.rotate(a); fn(); g.restore(); };
    const fan = (len, w, rays) => {                 // one fin, pointing along +x
      g.beginPath(); g.moveTo(0, -w * .16);
      g.bezierCurveTo(len * .4, -w * .75, len * .85, -w * .7, len, -w * .12);
      g.bezierCurveTo(len * .95, w * .35, len * .45, w * .5, 0, w * .16); g.fill();
      if (!rays) return;
      g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(0, i * w * .03); g.quadraticCurveTo(len * .5, i * w * .13 - w * .06, len * .88, i * w * .14 - w * .14); }
      g.stroke();
    };
    const end = q[N], sway = Math.sin(f.phase - N * .36 - .9) * .38, flap = Math.sin(f.phase * .5) * .16;
    const fins = rays => {
      for (const s of [1, -1]) {
        local(pt(.25, s * .8), q[4].a + Math.PI - s * (.95 + flap), () => { g.scale(1, -s); fan(L * .2, L * .13, rays); });
        local(pt(.56, s * .8), q[9].a + Math.PI - s * (.6 - flap * .6), () => { g.scale(1, -s); fan(L * .105, L * .07, rays); });
      }
      local([end.x, end.y], end.a + Math.PI + sway, () => {
        for (const s of [1, -1]) { g.save(); g.scale(1, s); g.rotate(.3); fan(L * .3, L * .13, rays); g.restore(); }
      });
    };

    g.save(); g.translate(L * .06, L * .1);          // shadow on the paper
    g.fillStyle = 'rgba(50,58,66,.07)'; fins(false);
    for (const k of [1.18, .95]) { smooth(edge(k)); g.fill(); }
    g.restore();

    g.lineWidth = .7; g.strokeStyle = 'rgba(90,70,55,.22)'; g.fillStyle = f.fin; g.globalAlpha = .85; fins(true); g.globalAlpha = 1;

    const body = edge(1);
    smooth(body); g.fillStyle = f.base; g.fill();
    g.save(); g.clip();
    f.spots.forEach(([t, s, l, w, col], n) => {     // painted patches that bend with the body
      const o = [];
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, k = 1 + .2 * Math.sin(a * 3 + n * 2) + .12 * Math.sin(a * 5 + n);
        o.push(pt(Math.max(0, Math.min(1, t + Math.cos(a) * l * k)), s + Math.sin(a) * w * k)); }
      smooth(o); g.fillStyle = col; g.fill();
    });
    g.beginPath();                                  // scales
    for (let i = 0; i < 17; i++) for (let j = -2; j <= 2; j++) {
      const t = .27 + i * .037, [x, y] = pt(t, (j + (i % 2 ? .5 : 0)) * .38), a = q[Math.round(t * N)].a, z = B * .2 * wide(t);
      g.moveTo(x + Math.cos(a + 1.2) * z, y + Math.sin(a + 1.2) * z); g.arc(x, y, z, a + 1.2, a - 1.2, true);
    }
    g.strokeStyle = f.base === INK ? 'rgba(255,255,255,.13)' : 'rgba(110,60,30,.15)'; g.lineWidth = .8; g.stroke();
    smooth(body); g.strokeStyle = 'rgba(70,45,30,.13)'; // rounder body: darker sides, light back
    for (const w of [B * .9, B * .45]) { g.lineWidth = w; g.stroke(); }
    g.beginPath(); for (let i = 2; i <= 15; i++) g.lineTo(...pt(i / 18, -.12));
    g.lineCap = 'round'; g.lineWidth = B * .3; g.strokeStyle = 'rgba(255,255,255,.28)'; g.stroke();
    g.restore();
    smooth(body); g.lineWidth = .8; g.strokeStyle = 'rgba(80,60,48,.4)'; g.stroke();

    g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(...pt(.32 + i * .055, Math.sin(f.phase * .5) * .05)); // top fin
    g.lineWidth = B * .17; g.strokeStyle = f.fin; g.stroke(); g.lineWidth = .7; g.strokeStyle = 'rgba(80,60,48,.4)'; g.stroke();
    for (const s of [1, -1]) {
      const e = pt(.085, s * .82); g.beginPath(); g.arc(e[0], e[1], Math.max(1.5, L * .012), 0, TAU); g.fillStyle = '#1c1a1d'; g.fill();
      const w = pt(.015, s * .7), a = q[0].a + s * .75; g.beginPath(); g.moveTo(...w); // whiskers
      g.quadraticCurveTo(w[0] + Math.cos(a) * L * .03, w[1] + Math.sin(a) * L * .03, w[0] + Math.cos(a + s * .7) * L * .055, w[1] + Math.sin(a + s * .7) * L * .055);
      g.lineWidth = 1; g.strokeStyle = 'rgba(80,60,48,.6)'; g.stroke();
    }
  }
  function paint() {
    if (dark && Math.abs(last - dipped) > 40 || dark && !dipped) { dipped = last || 1; moonlight(last / 1000); }
    g.clearRect(0, 0, W, H);
    fish.forEach(draw);
    guests.forEach(f => wriggle(g, f.img, f.s, f.L, f.phase, Math.abs(f.flip) < .12 ? .12 : f.flip));
    for (const o of rings) for (const k of [0, .28]) {
      const u = o.t - k; if (u <= 0 || u >= 1) continue;
      g.beginPath(); g.arc(o.x, o.y, 6 + u * o.r, 0, TAU);
      g.lineWidth = 1.3; g.strokeStyle = dark ? `rgba(236,240,255,${.62 * (1 - u) ** 1.4})` : `rgba(96,122,134,${.34 * (1 - u) ** 1.4})`; g.stroke();
    }
    drawGarden();
    g.globalCompositeOperation = 'destination-out'; g.drawImage(veil, ...veil.at); g.globalCompositeOperation = 'source-over';
    ride();
  }
  function frame(now) {
    id = requestAnimationFrame(frame);
    if (easy && now - last < 30) return;
    const gap = now - last, dt = Math.min(.05, gap / 1000 || 0); last = now;
    if (!easy && !document.hidden && gap < 400) { slow += (gap > 27 ? 1 : 0); if (++count === 60) { if (slow > 24) { easy = true; size(); } slow = count = 0; } }
    if (lure && (lure.t -= dt) < 0) lure = null;
    if (guests.length !== Math.min(4, drawn.length)) invite();
    fish.forEach(f => swim(f, dt, now / 1000));
    guests.forEach(f => { swim(f, dt, now / 1000); f.flip += ((Math.cos(f.dir) < 0 ? -1 : 1) - f.flip) * Math.min(1, dt * 5); });
    garden(dt, now / 1000);
    if (fish.length && Math.random() < dt * .55) { const h = fish[Math.random() * fish.length | 0].s[0]; rings.push({ x: h.x, y: h.y, t: 0, r: 55 + Math.random() * 45 }); }
    rings = rings.filter(o => (o.t += dt * .42) < 1.28);
    paint();
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; });
  document.documentElement.addEventListener('pointerleave', () => mouse = null);
  addEventListener('pointerdown', e => {
    if (e.target.closest('.card')) return;
    drop();
    if (!on || still.matches || e.target.closest('a,button')) return;
    lure = { x: e.clientX, y: e.clientY, t: 4 };
    rings.push({ x: e.clientX, y: e.clientY, t: 0, r: 120 });
    fish.forEach(f => { if (f.job) return; const h = f.s[0], d = Math.hypot(h.x - e.clientX, h.y - e.clientY); if (d < 260) f.scare = Math.max(f.scare, 1 - d / 260); });
  });
  addEventListener('resize', () => { if (on) { size(); paint(); } });
  return {
    moon: () => disc(240).toDataURL(),
    night(yes) { dark = yes; dipped = 0; wet.hidden = $('shade').hidden = !on || !dark; if (on && W) paint(); },
    run(yes) {
      cancelAnimationFrame(id); on = yes; cv.hidden = $('koi').hidden = !on; wet.hidden = $('shade').hidden = !on || !dark; drop();
      if (!on) return;
      size(); paint(); last = performance.now();
      if (!still.matches) id = requestAnimationFrame(frame);
    },
    pad: (seed, flower) => lily(90, 2, seed, flower),   // one lily pad for the menu
    // one koi swimming on the spot, for the story pages
    // draw koi number i on another canvas, along the points s
    koi(ctx, i, L, s, phase) { const old = g; g = ctx; draw({ ...kinds[i % kinds.length], L, phase, s }); g = old; },
    portrait(i) {
      const c = el('canvas', { width: 400, height: 192 }), q = c.getContext('2d'), L = 142;
      c.setAttribute('aria-hidden', 'true'); q.scale(2, 2);
      const f = { ...kinds[i % kinds.length], L, phase: i, s: Array.from({ length: N + 1 }, (_, k) => ({ x: 184 - k * L / N, y: 46 })) };
      const show = () => { q.clearRect(0, 0, 200, 96); const old = g; g = q; draw(f); g = old; };
      let seen = false;
      let near = false, tick = 0; const eye = new IntersectionObserver(e => near = e.at(-1).isIntersecting); eye.observe(c);
      const loop = () => { if (seen && !c.isConnected) return eye.disconnect(); seen = c.isConnected; if (near && ++tick % 2) { f.phase += .14; show(); } requestAnimationFrame(loop); };
      show(); if (!still.matches) requestAnimationFrame(loop);
      return c;
    },
    // a still picture of the pond, used by the page turn
    photo(m = 0) {
      if (!on) return [];
      const c = el('canvas', { className: 'pond', width: cv.width, height: cv.height });
      c.style.cssText = `position:absolute;z-index:auto;inset:auto;left:${m}px;top:${m}px;width:${W}px;height:${H}px`;
      c.getContext('2d').drawImage(cv, 0, 0);
      if (!dark) return [c];
      const b = c.cloneNode(); b.width = wet.width; b.height = wet.height; b.getContext('2d').drawImage(wet, 0, 0);
      const d = $('shade').cloneNode(); d.removeAttribute('id'); d.hidden = false; d.style.cssText += `position:absolute;z-index:auto;inset:auto;left:${m}px;top:${m}px;width:${W}px;height:${H}px`; b.style.width = W + 'px'; return [b, c, d];
    }
  };
})();

/* drawings used until a project has its own picture */
const art = [
  // plants on a windowsill
  `<path fill="#f7c9a4" d="M0 0h640v340H0z"/><circle cx="478" cy="104" r="52" fill="#fff0cf"/><path fill="#eba57c" d="M0 214c120-44 210-28 330-6s210 10 310-26v158H0z"/><path fill="#fffaf1" d="M0 268h640v18H0z"/><path fill="#cf7a55" d="M0 286h640v54H0z"/>
   <g fill="#4d7a52"><path d="M168 200c-6-60-40-84-76-88 4 44 30 78 76 88zM170 200c0-70 22-110 60-128 12 52-8 104-60 128z"/><path fill="#6b9a63" d="M168 200c-14-30-46-40-72-34 12 26 38 40 72 34zM172 200c18-30 48-38 76-28-14 26-42 38-76 28z"/></g><path fill="#c4452c" d="M124 198h92l-12 70h-68z"/><path fill="#a53621" d="M118 192h104v16H118z"/>
   <g fill="#5f8f5a"><path d="M330 214c-22-10-34-30-32-54 24 6 36 26 32 54zM332 214c-4-34 6-62 28-78 14 30 4 60-28 78z"/></g><path fill="#fffaf1" d="M296 212h70l-8 56h-54z"/><path fill="#e3d6c4" d="M296 212h70l-2 12h-66z"/>
   <g fill="none" stroke="#3f6a4a" stroke-width="7" stroke-linecap="round"><path d="M476 210c-6-40-34-56-60-50M478 210c0-54 12-84 34-104M480 210c10-36 38-48 64-40"/></g><g fill="#4d7a52"><ellipse cx="412" cy="160" rx="24" ry="13"/><ellipse cx="516" cy="98" rx="14" ry="26" transform="rotate(24 516 98)"/><ellipse cx="548" cy="170" rx="24" ry="13" transform="rotate(12 548 170)"/></g><path fill="#2f5d73" d="M434 206h88l-10 62h-68z"/><path fill="#244a5c" d="M428 200h100v15H428z"/>`,
  // night bus
  `<path fill="#232a4a" d="M0 0h640v340H0z"/><circle cx="520" cy="76" r="34" fill="#ffe9b0"/><circle cx="506" cy="68" r="30" fill="#232a4a"/><g fill="#ffe9b0"><circle cx="90" cy="60" r="2.5"/><circle cx="190" cy="36" r="2"/><circle cx="300" cy="74" r="2.5"/><circle cx="404" cy="44" r="2"/><circle cx="596" cy="140" r="2"/></g>
   <path fill="#343d66" d="M0 200h60v-60h58v40h50v-84h64v104h70v-56h60v56h66v-90h56v60h60v-36h54v66h42v140H0z"/><g fill="#f2b84b"><path d="M184 116h10v14h-10zM208 140h10v14h-10zM78 158h10v14H78zM442 130h10v14h-10zM462 156h10v14h-10zM320 162h10v14h-10zM552 156h10v14h-10z"/></g>
   <path fill="#161b33" d="M0 268h640v72H0z"/><g fill="#8a90b4"><path d="M30 302h70v6H30zM170 302h70v6h-70zM310 302h70v6h-70zM450 302h70v6h-70zM590 302h50v6h-50z"/></g>
   <path fill="#ffe9b0" opacity=".28" d="M476 236l164-22v74l-164-26z"/><path fill="#e2562e" d="M146 142c0-12 8-20 20-20h286c18 0 28 12 30 28l6 60v58H146z"/><path fill="#b83f1e" d="M146 226h342v42H146z"/><g fill="#ffe3a0"><path d="M166 146h58v52h-58zM234 146h58v52h-58zM302 146h58v52h-58z"/></g><path fill="#fff3d0" d="M424 146h36c6 0 10 4 11 10l5 46h-52z"/><path fill="#7d2a14" d="M370 146h44v112h-44z"/><path fill="#ffe3a0" d="M376 152h14v100h-14zM394 152h14v100h-14z"/>
   <g fill="#232a4a"><path d="M184 198c0-16 6-24 14-24s14 8 14 24zM322 198c0-16 6-24 14-24s14 8 14 24z"/><circle cx="198" cy="166" r="8"/><circle cx="336" cy="166" r="8"/></g><path fill="#fff3d0" d="M476 232h12v14h-12z"/><g fill="#0f1326"><circle cx="216" cy="268" r="27"/><circle cx="420" cy="268" r="27"/></g><g fill="#9aa0c0"><circle cx="216" cy="268" r="11"/><circle cx="420" cy="268" r="11"/></g>`,
  // recipe box
  `<path fill="#f0c25a" d="M0 0h640v340H0z"/><path fill="#d99b34" d="M0 256h640v84H0z"/><path fill="#b97d22" opacity=".5" d="M196 300h296l40 14H170z"/>
   <g><path fill="#fffaf1" d="M232 74l172-14 8 120-172 14z"/><path fill="#c23a27" d="M250 92l134-11 1 6-134 11z"/><g stroke="#b9b0a2" stroke-width="3"><path d="M252 114l136-11M253 130l120-10M254 146l128-10"/></g><path fill="#fdeedd" d="M222 106l196 6-4 100-196-6z"/><path fill="#4d7a52" d="M240 122l120 4v6l-120-4z"/><g stroke="#c9b9a3" stroke-width="3"><path d="M240 144l152 5M239 160l130 4"/></g></g>
   <path fill="#7a3f2a" d="M204 168h232v132H204z"/><path fill="#955039" d="M204 168h232v28H204z"/><path fill="#5f2e1e" d="M204 288h232v12H204z"/><path fill="#fffaf1" d="M276 214h88v44h-88z"/><g stroke="#8d8374" stroke-width="3"><path d="M288 230h64M288 242h44"/></g>
   <path fill="#c23a27" d="M80 240c0-30 20-46 46-46s46 16 46 46c0 32-20 56-46 56s-46-24-46-56z"/><path fill="#4d7a52" d="M126 200c-14-2-24-10-28-20 14-2 24 2 28 10 4-12 12-18 26-18-2 14-10 26-26 28z"/><path fill="#e2654e" d="M94 236c0-16 8-26 20-28-6 10-10 20-10 34z"/>
   <g fill="#5f3a24"><path d="M538 176h12v120h-12z"/><ellipse cx="544" cy="150" rx="25" ry="36"/></g><ellipse cx="541" cy="146" rx="15" ry="25" fill="#7d5034"/>`,
  // open journal
  `<path fill="#c9d8d4" d="M0 0h640v340H0z"/><path fill="#8aa7a4" opacity=".55" d="M96 292h470l22 18H78z"/><path fill="#7a2c20" d="M84 54h472v244H84z"/><path fill="#fffaf1" d="M96 44c80-10 160-8 224 12v236c-64-20-144-22-224-12z"/><path fill="#fdf3e4" d="M544 44c-80-10-160-8-224 12v236c64-20 144-22 224-12z"/><path fill="#d8cbb8" opacity=".7" d="M308 53l12 3v236l-12-3zM332 53l-12 3v236l12-3z"/>
   <g transform="rotate(-3 204 150)"><path fill="#fff" stroke="#ddd2c2" d="M124 74h164v138H124z"/><path fill="#f6c89a" d="M134 84h144v100H134z"/><circle cx="234" cy="116" r="15" fill="#fff0cf"/><path fill="#c47b62" d="M134 150l40-34 34 28 26-18 44 36v22H134z"/><path fill="#8a4a45" d="M134 170c40-18 90-14 144 2v12H134z"/></g><g stroke="#b9b0a2" stroke-width="3" stroke-linecap="round"><path d="M130 236c50-6 100-5 150 4M130 254c40-5 70-5 104 0"/></g>
   <g transform="rotate(4 432 130)"><path fill="#fff" stroke="#ddd2c2" d="M360 72h146v122H360z"/><path fill="#a8c7cf" d="M370 82h126v84H370z"/><path fill="#5f8f7a" d="M370 140c40-26 80-20 126-6v32H370z"/><path fill="#365f55" d="M396 150l12-46 12 46zM424 154l10-36 10 36z"/></g><g stroke="#b9b0a2" stroke-width="3" stroke-linecap="round"><path d="M360 222c50-9 100-10 150-4M360 240c50-9 100-10 150-4M360 258c30-6 60-8 90-7"/></g>
   <path fill="#c23a27" d="M470 44l22 1v74l-11-11-11 9z"/><path fill="#d98324" d="M296 262c-22-4-34-16-34-34 20 0 34 12 34 34zM296 262c-2-22 6-36 24-42 8 18 0 34-24 42z"/>`,
  // number tiles
  `<path fill="#e4573a" d="M0 0h640v340H0z"/><path fill="#c9432a" d="M0 262h640v78H0z"/><g font-family="Georgia,serif" font-size="58" text-anchor="middle">
   <g transform="rotate(-6 130 170)"><path fill="#9b2f1c" opacity=".5" d="M88 128h100v100H88z"/><path fill="#fffaf1" d="M80 118h100v100H80z"/><text x="130" y="188" fill="#1f2321">3</text></g>
   <g transform="rotate(4 250 160)"><path fill="#9b2f1c" opacity=".5" d="M208 118h100v100H208z"/><path fill="#f0b23c" d="M200 108h100v100H200z"/><text x="250" y="178" fill="#1f2321">+</text></g>
   <g transform="rotate(-2 372 172)"><path fill="#9b2f1c" opacity=".5" d="M330 130h100v100H330z"/><path fill="#fffaf1" d="M322 120h100v100H322z"/><text x="372" y="190" fill="#c23a27">?</text></g>
   <g transform="rotate(7 506 162)"><path fill="#9b2f1c" opacity=".5" d="M464 120h100v100H464z"/><path fill="#2b2a2e" d="M456 110h100v100H456z"/><text x="506" y="178" fill="#fffaf1">8</text></g></g>
   <path fill="#f0b23c" d="M196 284l210-14 3 14-210 14z"/><path fill="#fbe0ba" d="M406 270l26 5-23 9z"/><path fill="#2b2a2e" d="M421 273l11 2-10 4z"/><path fill="#f3b3c0" d="M178 285l18-1 1 14-18 1z"/>`
];
/* ---- projects that run on the page ---- */
let quietPage = false, hush = () => {};   // quiets the site music while a project makes its own sound
const demos = {
  // Spot the Phish. In the text, [[1|words]] marks clue 1 and ((words|address)) is a link.
  phish(box) {
    const mails = [
      { who: 'Maple Bank', from: '[[1|alerts@rnaplebank.example]]', color: '#b5482f', title: '[[2|Your account closes in 2 hours]]', text: ['Dear customer,', 'We saw unusual activity on your account. [[3|((Confirm your password now|http://rnaplebank.example/login))]] or it will be closed.'],
        scam: true, clues: ['Read it slowly: it says "rnaple", with an r and an n. It only looks like "maple".', 'A short deadline is there to stop you from thinking.', 'A bank won\'t ask you to confirm a password through a link in an email.'] },
      { who: 'Tidewater Library', from: '[[1|hello@tidewaterlibrary.example]]', color: '#2f7a78', title: 'Your book is due on Friday', text: ['Hi, "The Quiet River" is due back this Friday.', '[[2|You can renew it at the desk, or in your account the way you usually do.]]', 'Happy reading!'],
        scam: false, clues: ['The address matches the name of the library.', 'No rush, no link and no request for secrets. It lets you go there your own way.'] },
      { who: 'Sam Rivera, Director', from: '[[1|sam.rivera.office@freemail.example]]', color: '#6b4fa0', title: 'Quick favour, are you there?', text: ['I\'m stuck in a meeting and can\'t talk.', 'Please [[2|buy five gift cards and send me the codes]]. I will pay you back today.', '[[3|Keep this between us]], it\'s a surprise for the team.'],
        scam: true, clues: ['A work request from a free personal address. Anyone can type any name in front of it.', 'Gift card codes are like cash. Once they\'re sent, they\'re gone.', 'Asking for secrecy keeps you from checking with someone else.'] },
      { who: 'Paper Crane Shop', from: '[[1|orders@papercrane.example]]', color: '#c07a1f', title: 'Your notebook is on its way', text: ['Thanks for your order from Monday: one dotted notebook, blue.', 'You can [[2|((follow your parcel|https://papercrane.example/orders/2218))]] any time.'],
        scam: false, clues: ['The address matches the shop, and it names something you really ordered.', 'The link goes to the same address as the shop: papercrane.example.'] },
      { who: 'Swift Parcel', from: 'track@swiftparcel.example', color: '#3b6ea5', title: 'We could not deliver your parcel', text: ['Your parcel is waiting. To send it again, [[1|pay a small fee of 0.99 by card]].', '[[2|((swiftparcel.example/track|http://swiftparcel.example.pay-now.example/card))]]'],
        scam: true, clues: ['The tiny fee isn\'t the goal. They want your card number.', 'The words show one address, but the link goes to another. What counts is the end, just before the first single slash: pay-now.example.'] },
      { who: 'Accounts Team', from: 'billing@northgate-invoices.example', color: '#4a5a45', title: '[[1|Overdue invoice 2218]]', text: ['Hello,', 'Your payment is late. Open the attached file today to avoid extra costs.', '[[2|invoice_2218.pdf.exe]]'],
        scam: true, clues: ['Do you know this company, and did you buy anything? A surprise bill is a classic hook.', 'The file ends in .exe, so it\'s a program pretending to be a PDF. Opening it could run anything.'] }
    ];
    let at = 0, score = [];
    const fill = (node, text, lit, says) => {
      for (const bit of text.split(/(\[\[\d\|.*?\]\](?!\])|\(\(.*?\)\))/)) {
        let m = bit.match(/^\[\[(\d)\|(.*)\]\]$/);
        if (m) { const c = el('span', lit ? { className: 'clue' } : {}); if (lit) { c.dataset.n = m[1]; c.style.animationDelay = m[1] * .25 + 's'; } fill(c, m[2], lit, says); node.append(c); continue; }
        m = bit.match(/^\(\((.*)\|(.*)\)\)$/);
        if (m) { const a = el('a', { textContent: m[1], tabIndex: 0 }); a.setAttribute('role', 'button'); a.setAttribute('aria-label', m[1] + '. Link goes to ' + m[2]);
          const tell = () => says.textContent = 'This link goes to: ' + m[2]; a.onpointerenter = a.onfocus = a.onclick = tell; a.onkeydown = e => e.key === 'Enter' && tell(); if (lit) tell(); node.append(a); continue; }
        node.append(bit);
      }
      return node;
    };
    const dots = () => el('ol', { className: 'dots', ariaHidden: 'true' }, ...mails.map((_, i) => el('li', { className: i < score.length ? (score[i] ? 'yes' : 'no') : i === at ? 'now' : '' })));
    function draw(answer) {
      const m = mails[at], lit = answer != null, right = lit && answer === m.scam;
      const says = el('p', { className: 'goes', textContent: m.text.join('').includes('((') ? 'Point at or tap the link to see where it goes.' : 'This email has no links.' });
      const mail = el('article', { className: 'mail1' + (m.scam ? '' : ' safe') },
        el('div', { className: 'top1' }, el('b', { textContent: m.who[0], style: 'background:' + m.color }), el('p', {}, el('strong', { textContent: m.who }), el('br'), fill(el('span'), m.from, lit, says))),
        el('div', { className: 'txt' }, fill(el('h3'), m.title, lit, says), ...m.text.map(t => fill(el('p'), t, lit, says))), says);
      if (lit) { mail.style.animation = 'none'; mail.append(el('div', { className: 'stamp1', textContent: m.scam ? 'SCAM' : 'SAFE' })); }
      const desk = el('div', { className: 'desk' }, dots(), mail);
      if (!lit) {
        const ok = el('button', { type: 'button', textContent: 'Looks safe' }), bad = el('button', { type: 'button', className: 'bad', textContent: 'It\'s a scam' });
        ok.onclick = () => judge(false); bad.onclick = () => judge(true);
        box.replaceChildren(desk, el('div', { className: 'pickem' }, ok, bad)); return;
      }
      const next = el('button', { className: 'btn', type: 'button', textContent: at === mails.length - 1 ? 'See my score' : 'Next email' }); next.onclick = () => { at++; at < mails.length ? draw() : end(); focusFirst(); lift(); };
      const learn = el('div', { className: 'learn' }, el('h3', { textContent: right ? (m.scam ? 'Good catch. It\'s a scam.' : 'Right, this one is safe.') : (m.scam ? 'This one got you. It\'s a scam.' : 'This one was actually safe.') }), el('ol', {}, ...m.clues.map(c => el('li', { textContent: c }))), next);
      learn.setAttribute('aria-live', 'polite'); box.replaceChildren(desk, learn); next.focus({ preventScroll: true });
    }
    // bring the top of the game back if it has scrolled away
    const lift = () => { if (box.isConnected && box.getBoundingClientRect().top < 0) scrollTo({ top: scrollY + box.getBoundingClientRect().top - 12, behavior: still.matches ? 'auto' : 'smooth' }); };
    const focusFirst = () => box.querySelector('.pickem button,.btn')?.focus({ preventScroll: true });
    const judge = scam => { score.push(scam === mails[at].scam); draw(scam); lift(); };
    function end() {
      const n = score.filter(Boolean).length, again = el('button', { className: 'btn', type: 'button', textContent: 'Play again' }); again.onclick = () => { at = 0; score = []; draw(); focusFirst(); lift(); };
      box.replaceChildren(el('div', { className: 'desk' }, dots(), el('div', { className: 'finish' }, el('div', { className: 'big1', textContent: `${n} / ${mails.length}` }), el('p', { textContent: n === mails.length ? 'Nothing gets past you.' : n > 3 ? 'Sharp eyes. A few nearly slipped through.' : 'These are made to fool people. Now you know the tricks.' }),
        el('ol', {}, ...['Read the whole address, letter by letter.', 'Check where a link goes before you click it.', 'If someone rushes you, stop and ask them another way.'].map(t => el('li', { textContent: t }))))), el('div', { className: 'bar' }, el('p', { textContent: 'Every company and email here is invented.' }), again));
    }
    draw();
    return 'This one is live. Read each email, then decide.';
  },

  // Draw a Fish
  drawfish(box) {
    const pondcv = el('canvas'), cv = el('canvas', { className: 'paper1' }), g = cv.getContext('2d'), q = pondcv.getContext('2d'), stage = el('div', { className: 'stage' }, pondcv, cv);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Paper to draw a fish on'); pondcv.setAttribute('aria-hidden', 'true');
    const inks = ['#1f2321', '#e2502b', '#f0a52c', '#4d8a52', '#2f78b5', '#7a4fb0', '#e67a9c', '#ffffff'], TAU = Math.PI * 2;
    let ink = 1, size = 1, strokes = [], now = null, mode = 'draw', fish = [], rings = [], drops = [], leap = null, last = 0, seen = false, robot = 0;
    const say = el('p'), tools = el('div', { className: 'inks' }), btn = (t, fn, alt) => { const b = el('button', { className: 'btn' + (alt ? ' alt' : ''), type: 'button', textContent: t }); b.onclick = fn; return b; };
    say.setAttribute('aria-live', 'polite');
    const go = btn('Let it go', release), undo = btn('Undo', () => { strokes.pop(); paper(); }, true), auto = btn('Draw one for me', sample, true), more = btn('Draw another', () => { mode = 'draw'; strokes = []; setup(); }), home = el('a', { className: 'btn', href: '#home', textContent: 'See it in the big pond', style: 'display:grid;place-items:center' });
    const acts = el('div');
    function setup() {
      cv.classList.toggle('off', mode !== 'draw'); tools.hidden = mode !== 'draw';
      acts.replaceChildren(...(mode === 'draw' ? [go, undo, auto] : [more, home])); say.textContent = mode === 'draw' ? 'Draw a fish with its nose to the right.' : 'It\'s alive! It moved into my front page pond, too.';
      swatches(); paper();
    }
    function swatches() {
      tools.replaceChildren(...inks.map((c, i) => { const b = el('button', { type: 'button' }, el('i', { style: `width:28px;height:28px;background:${c}` })); b.setAttribute('aria-label', ['Black', 'Red', 'Orange', 'Green', 'Blue', 'Purple', 'Pink', 'White'][i]); b.setAttribute('aria-pressed', ink === i); b.onclick = () => { ink = i; swatches(); }; return b; }), el('span'),
        ...[7, 14, 26].map((d, i) => { const b = el('button', { type: 'button' }, el('i', { style: `width:${d}px;height:${d}px;background:#1f2321` })); b.setAttribute('aria-label', ['Thin', 'Medium', 'Thick'][i] + ' brush'); b.setAttribute('aria-pressed', size === i); b.onclick = () => { size = i; swatches(); }; return b; }));
    }
    const fit = c => { const k = Math.min(2, devicePixelRatio || 1), W = stage.clientWidth || 620, H = pondcv.clientHeight || W * .69; if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); } c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); return [W, H]; };
    function line(c, o, W, H) {                     // points are stored as parts of the width
      c.strokeStyle = c.fillStyle = o.c; c.lineWidth = o.w * W; c.lineCap = c.lineJoin = 'round'; const p = o.p.map(([x, y]) => [x * W, y * W]);
      if (p.length < 2) { c.beginPath(); c.arc(...p[0], o.w * W / 2, 0, TAU); c.fill(); return; }
      c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p.at(-1)); if (o.fill) c.fill(); c.stroke();
    }
    function paper() {
      const [W, H] = fit(cv); g.fillStyle = night ? '#efe6cf' : '#fffdf5'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,120,140,.13)'; g.lineWidth = 1; g.beginPath(); for (let x = 24; x < W; x += 24) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 24; y < H; y += 24) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
      if (!strokes.length) { const S = Math.min(W * .3, H * .5), x = W / 2, y = H / 2; g.setLineDash([3, 10]); g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(70,95,115,.4)'; g.beginPath(); g.moveTo(x + S, y); g.bezierCurveTo(x + S * .6, y - S * .62, x - S * .3, y - S * .5, x - S * .62, y); g.lineTo(x - S * 1.08, y - S * .36); g.lineTo(x - S * .96, y); g.lineTo(x - S * 1.08, y + S * .36); g.lineTo(x - S * .62, y); g.bezierCurveTo(x - S * .3, y + S * .5, x + S * .6, y + S * .62, x + S, y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(x + S * .62, y - S * .1, 4, 0, TAU); g.fillStyle = 'rgba(70,95,115,.4)'; g.fill(); }
      strokes.forEach(o => line(g, o, W, H));
    }
    const spot = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.x) / b.width, (e.clientY - b.y) / b.width]; };
    cv.onpointerdown = e => { if (mode !== 'draw' || robot) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); now = { c: inks[ink], w: [.012, .024, .05][size], p: [spot(e)] }; strokes.push(now); say.textContent = 'Nice. Press "Let it go" when it\'s ready.'; paper(); };
    cv.onpointermove = e => { if (!now) return; for (const m of e.getCoalescedEvents?.() || [e]) now.p.push(spot(m)); paper(); };
    cv.onpointerup = cv.onpointercancel = () => now = null;
    function sample() {                             // a silly fish draws itself
      if (robot) return; say.textContent = 'Here\'s one. Press "Let it go"!'; const c = [['#f0a52c', '#e2502b'], ['#2f78b5', '#f0a52c'], ['#e67a9c', '#7a4fb0'], ['#4d8a52', '#f0a52c']][Math.random() * 4 | 0], cx = .5, cy = (cv.clientHeight / cv.clientWidth || .69) / 2, S = .23, fat = .5 + Math.random() * .3, ring = (x, y, a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => [cx + S * (x + a * Math.cos(i / n * TAU)), cy + S * (y + b * Math.sin(i / n * TAU))]), pts = l => l.map(([x, y]) => [cx + S * x, cy + S * y]);
      const plan = [{ c: c[1], w: .014, fill: 1, p: pts([[-.7, 0], [-1.05, -.42], [-1.3, -.5], [-1.12, 0], [-1.32, .46], [-1.02, .4], [-.7, 0]]) }, { c: c[1], w: .014, fill: 1, p: pts([[-.2, -fat * .9], [.05, -fat - .36], [.36, -fat * .86]]) }, { c: c[0], w: .014, fill: 1, p: ring(.1, 0, .88, fat) },
        ...[-.42, -.1, .22].map(x => ({ c: c[1], w: .026, p: pts([[x, -fat * .62], [x + .09, 0], [x, fat * .62]]) })), { c: '#ffffff', w: .01, fill: 1, p: ring(.62, -.14, .15, .16, 14) }, { c: '#1f2321', w: .02, p: pts([[.66, -.13], [.665, -.12]]) }, { c: '#1f2321', w: .011, p: pts([[.62, .2], [.74, .27], [.88, .18]]) }];
      strokes = []; if (still.matches) { strokes = plan; return paper(); }
      let i = 0, n = 0; robot = 1; const step = () => { if (!box.isConnected) return; const o = plan[i]; if (!n) strokes.push({ ...o, fill: 0, p: [] }); n += 2; strokes[i].p = o.p.slice(0, n); if (n >= o.p.length) { strokes[i] = o; i++; n = 0; } paper(); i < plan.length ? requestAnimationFrame(step) : robot = 0; }; step();
    }
    function release() {
      if (robot) return; if (!strokes.length) { say.textContent = 'The paper is still empty. Draw something, anything!'; return; }
      const W = cv.clientWidth, all = strokes.flatMap(o => o.p.map(([x, y]) => [x - o.w / 2, y - o.w / 2, x + o.w / 2, y + o.w / 2])), x0 = Math.min(...all.map(a => a[0])), y0 = Math.min(...all.map(a => a[1])), x1 = Math.max(...all.map(a => a[2])), y1 = Math.max(...all.map(a => a[3]));
      const w = Math.max(.03, x1 - x0), h = Math.max(.03, y1 - y0), k = 300 / Math.max(w, h), img = el('canvas', { width: Math.ceil(w * k) + 8, height: Math.ceil(h * k) + 8 }), c = img.getContext('2d'); c.translate(4 - x0 * k, 4 - y0 * k); strokes.forEach(o => line(c, o, k, k));
      drawn.push(img); if (drawn.length > 4) drawn.shift();
      try { sessionStorage.setItem('my-fish', JSON.stringify(drawn.map(i => { if (i.src) return i.src; return i.toDataURL('image/png'); }))); } catch {}
      const H = pondcv.clientHeight; leap = { img, t: 0, x: (x0 + w / 2) * W, y: (y0 + h / 2) * W, L: w * W, to: [W * (.3 + Math.random() * .4), H * .6] };
      mode = 'pond'; setup(); more.focus({ preventScroll: true });
      if (still.matches) { join(leap); leap = null; requestAnimationFrame(draw); }
    }
    const chain = (x, y, a, L) => Array.from({ length: 15 }, (_, i) => ({ x: x - Math.cos(a) * i * L / 14, y: y - Math.sin(a) * i * L / 14 }));
    function join(l) { const W = pondcv.clientWidth, L = W * .24 * Math.min(1, l.img.width / l.img.height * 1.15); fish.push({ img: l.img, L, dir: .3, s: chain(l.to[0] + L / 2, l.to[1], .3, L), phase: 0, flip: 1, v: W * .1, drift: Math.random() * 9 }); if (fish.filter(f => f.img).length > 4) fish.splice(fish.findIndex(f => f.img), 1); }
    function move(f, dt, W, H) {
      f.drift += dt; const h = f.s[0]; let vx = Math.cos(f.dir + Math.sin(f.drift * .7) * .8), vy = Math.sin(f.dir + Math.sin(f.drift * .7) * .8) * .8; const m = f.L * .7;
      if (h.x < m) vx += (m - h.x) / 30; if (h.x > W - m) vx -= (h.x - W + m) / 30; if (h.y < m * .8) vy += (m * .8 - h.y) / 30; if (h.y > H - m * .8) vy -= (h.y - H + m * .8) / 30;
      let d = Math.atan2(vy, vx) - f.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); f.dir += Math.max(-1, Math.min(1, d * 1.6)) * dt * f.v / (f.L * .5); f.phase += dt * 6; f.flip += ((Math.cos(f.dir) < 0 ? -1 : 1) - f.flip) * Math.min(1, dt * 6);
      h.x += Math.cos(f.dir) * f.v * dt; h.y += Math.sin(f.dir) * f.v * dt; for (let i = 1; i < f.s.length; i++) { const a = f.s[i - 1], b = f.s[i], n = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = f.L / (f.s.length - 1) / n; b.x = a.x + (b.x - a.x) * k; b.y = a.y + (b.y - a.y) * k; }
    }
    function draw(t) {
      if (seen && !box.isConnected) return; seen = box.isConnected; const dt = Math.min(.05, (t - last) / 1000 || 0), s = t / 1000; last = t;
      if (mode === 'pond') {
        const [W, H] = fit(pondcv);
        if (!fish.length) for (const [i, x, y] of [[0, .8, .25], [2, .2, .8]]) { const L = W * .2; fish.push({ koi: i, L, dir: i ? 0 : 3, s: chain(W * x, H * y, i ? 0 : 3, L), phase: i, flip: 1, v: W * .07, drift: i * 3 }); }
        const v = q.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#c2e8e1'); v.addColorStop(1, '#66aead'); q.fillStyle = v; q.fillRect(0, 0, W, H);
        q.strokeStyle = 'rgba(255,255,255,.34)'; q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .618 % 1 * W + Math.sin(s * .3 + i) * 12, b = i * .377 % 1 * H, l = 16 + i * 7 % 26; q.moveTo(a, b); q.quadraticCurveTo(a + l / 2, b - 4 * Math.sin(s + i), a + l, b); } q.stroke();
        fish.forEach(f => { move(f, dt, W, H); f.img ? wriggle(q, f.img, f.s, f.L, f.phase, Math.abs(f.flip) < .12 ? .12 : f.flip) : pond.koi(q, f.koi, f.L, f.s.concat(f.s.at(-1), f.s.at(-1)), f.phase); });
        for (const [a, b, R, z] of [[.99, .03, .14, 2], [.01, .99, .16, .6]]) { const n = R * W; q.fillStyle = '#7ba262'; q.beginPath(); q.moveTo(a * W, b * H); q.arc(a * W, b * H, n, z + .2, z + TAU - .2); q.closePath(); q.fill(); q.strokeStyle = 'rgba(225,238,196,.5)'; q.lineWidth = 1.4; q.beginPath(); for (let i = 1; i < 12; i++) { const c = z + .2 + i / 12 * (TAU - .4); q.moveTo(a * W, b * H); q.lineTo(a * W + Math.cos(c) * n * .88, b * H + Math.sin(c) * n * .88); } q.stroke(); }
        rings = rings.filter(o => (o.t += dt) < 1.6); for (const o of rings) for (const d of [0, .2, .4]) { const u = (o.t - d) / 1.2; if (u <= 0 || u >= 1) continue; q.beginPath(); q.ellipse(o.x, o.y, W * (.03 + u * .2), W * (.03 + u * .2) * .8, 0, 0, TAU); q.strokeStyle = '#fff'; q.globalAlpha = (1 - u) * .9; q.lineWidth = 4 * (1 - u) + 1; q.stroke(); } q.globalAlpha = 1;
        drops = drops.filter(o => (o.t += dt) < .9); q.fillStyle = '#effbf9'; for (const o of drops) { o.x += o.a * dt; o.b += 620 * dt; o.y += o.b * dt; q.beginPath(); q.arc(o.x, o.y, o.r * (1 - o.t / .95), 0, TAU); q.fill(); }
        if (leap) {                                 // off the paper, over the water, splash
          leap.t += dt; const k = Math.min(1, Math.max(0, (leap.t - .75) / .85)), wake = Math.min(1, leap.t / .5), L1 = W * .24 * Math.min(1, leap.img.width / leap.img.height * 1.15), L = leap.L + (L1 - leap.L) * k, x = leap.x + (leap.to[0] - leap.x) * k, y = leap.y + (leap.to[1] - leap.y) * k - Math.sin(k * Math.PI) * H * .42, a = (k - .5) * 1.5 * Math.min(1, k * 4);
          if (k < 1) { q.fillStyle = `rgba(255,253,245,${(1 - Math.min(1, leap.t / .75)) * .95})`; q.fillRect(0, 0, W, H); wriggle(q, leap.img, chain(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, a, L), L, leap.t * 17, 1 + .06 * Math.sin(leap.t * 24) * wake); }
          else { join(leap); rings.push({ x: leap.to[0], y: leap.to[1], t: 0 }); for (let i = 0; i < 22; i++) drops.push({ x: leap.to[0], y: leap.to[1], a: (Math.random() - .5) * W * .7, b: -120 - Math.random() * 240, r: 2 + Math.random() * 5, t: 0 }); leap = null; }
        }
      }
      if (!still.matches) requestAnimationFrame(draw);
    }
    box.append(stage, tools, el('div', { className: 'bar' }, say, acts)); requestAnimationFrame(t => { setup(); draw(t); });
    const watch = new ResizeObserver(() => box.isConnected ? paper() : watch.disconnect()); watch.observe(stage);
    return 'This one is live. Bad drawings welcome.';
  },

};
function live(p) {
  const box = el('section', { className: 'live' });
  box.setAttribute('aria-label', p.name + ', live version');
  if (demos[p.demo]) box.title = '', box.note = demos[p.demo](box, p);
  else {
    const play = () => { document.querySelectorAll('main .live.frame').forEach(o => o !== box && o.rest?.()); if (p.quiet && !quietPage) { quietPage = true; hush(true); } const f = el('iframe', { title: p.name, allow: 'autoplay; fullscreen; gamepad' }); f.src = p.demo; f.onload = () => f.focus({ preventScroll: true }); box.replaceChildren(f); if (box.isConnected) scrollTo({ top: scrollY + box.getBoundingClientRect().top - Math.max(6, (innerHeight - box.offsetHeight) / 2), behavior: still.matches ? 'auto' : 'smooth' }); };
    box.classList.add('frame');
    if (p.cover) { const b = el('button', { className: 'cover', type: 'button' }, el('img', { src: picture(p.cover), alt: '', className: 'on-' + p.cover }), el('b', { textContent: 'Play' })); b.setAttribute('aria-label', 'Play ' + p.name); b.onclick = play; box.append(b); box.rest = () => box.replaceChildren(b); } else play();
    box.note = p.quiet ? 'This one is live. Put on headphones first, then press Play.' : 'This one is live. Try it here.';
  }
  return box;
}

function story(p, i) {
  const next = SITE.projects[(i + 1) % SITE.projects.length], pic = el('figure');
  pic.style.margin = 0;
  const run = p.demo && live(p);
  if (run) pic.append(run);
  else if (p.picture) pic.append(el('img', { className: 'pic', src: p.picture, alt: p.name }));
  else pic.innerHTML = `<svg class="pic" viewBox="0 0 640 340" aria-hidden="true">${art[i % art.length]}</svg>`;
  const facts = [['Year', p.year], ['My part', p.role], ['Made with', p.tools]].filter(f => f[1]);
  const parts = [['Why I made it', p.why], ['How I built it', p.how], ['What was hard', p.hard], ['How it turned out', p.result]].filter(f => f[1]);
  return [el('h2', { textContent: p.name }), el('p', { className: 'lead', textContent: p.about }), pic,
    ...(run ? [el('p', { className: 'hint', textContent: run.note, style: 'margin-top:18px' })] : []),
    el('div', { className: 'facts' }, ...facts.map(([k, v]) => el('span', {}, k + ': ', el('b', { textContent: v })))),
    ...parts.map(([k, v]) => el('section', { className: 'part' }, el('h3', { textContent: k }), rich(v))),
    ...(p.url || p.code ? [el('div', { className: 'more1' }, ...[[p.url, p.demo ? 'Open it full size' : 'Visit the finished project'], [p.code, 'See the code']].filter(x => x[0]).map(([url, label]) => Object.assign(link({ url, label }), { className: 'go' })))] : []),
    ...(next !== p ? [el('a', { className: 'next', href: '#' + next.id }, pond.portrait(SITE.projects.indexOf(next)),
      el('span', {}, el('small', { textContent: 'Next koi' }), el('strong', { textContent: next.name })))] : [])];
}

/* ---- projects: every one runs right on the page ---- */
function projects() {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  const shows = SITE.projects.map((p, i) => {
    const box = live(p), badge = el('span', { className: 'badge', textContent: 'live' }), links = [[p.code, 'the code'], [p.url, 'full size']].filter(x => x[0]).map(([url, label]) => link({ url, label }));
    const row = el('section', { className: 'show' },
      el('img', { className: 'paint', src: window.SCENES?.[p.paint] || '', alt: '' }),
      el('div', { className: 'tell' }, el('a', { className: 'mate', href: '#' + p.id }, pond.portrait(i)), el('h3', { textContent: p.name }), el('p', { textContent: p.short || p.about }),
        ...(p.tricky ? [el('p', { className: 'tricky' }, el('b', { textContent: 'the tricky part: ' }), p.tricky)] : []),
        el('p', { className: 'ways' }, el('a', { href: '#' + p.id, textContent: 'how i made it' }), ...links)),
      el('div', { className: 'stage1' }, box, badge));
    row.querySelector('.mate').setAttribute('aria-label', 'Read how I made ' + p.name);
    seen.observe(row); return row;
  });
  const boat = `<svg viewBox="0 0 150 104" aria-hidden="true"><path fill="#4b8a88" opacity=".35" d="M14 92c30-9 92-9 122 0-30 11-92 11-122 0z"/><path class="sail" d="M75 8L110 62H40z"/><path fill="#2b2530" opacity=".13" d="M75 8L110 62H75z"/><path fill="#fffefb" d="M8 48l34 14h66l34-14-26 42H34z"/><path fill="#2b2530" opacity=".1" d="M75 62h33l34-14-26 42H75z"/><path fill="none" stroke="#2b2530" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" d="M75 8L110 62M75 8L40 62M75 8v82M8 48l34 14h66l34-14-26 42H34z"/></svg>`;
  return [el('h2', { textContent: 'Things I made' }), el('p', { className: 'lead3', textContent: "you don't have to read about them. go on, play." }), ...shows,
    ...(SITE.boats.length ? [el('section', { className: 'harbour' }, el('h2', { textContent: SITE.boatsTitle }), el('ul', { className: SITE.boats.length < 2 ? 'solo' : '' }, ...SITE.boats.map(([name, when, text, url, more], i) => {
      const li = el('li'); li.innerHTML = boat; li.append(el('h3', { textContent: name }), el('b', { textContent: when }), el('p', { textContent: text }), ...(more ? [el('p', { className: 'found', textContent: more })] : []), ...(url ? [link({ url, label: 'see the research' })] : [])); return li; })))] : [])];
}

/* ---- who I am: a scrapbook page ---- */
const me = `<svg viewBox="0 0 300 300" role="img" aria-label="Drawing of a person sitting on a small dock, looking at koi"><path fill="#a3d2cf" d="M0 0h300v300H0z"/><path fill="#c4e4df" d="M0 0h300v64c-60 22-120-8-180 8S30 88 0 76z"/><g fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"><path d="M36 122h44M206 108h52M60 156h26M232 150h30"/></g>
<g fill="#6f9a5c"><path d="M262 40a34 34 0 1 1-34-28l4 28z"/><path d="M42 48a24 24 0 1 1-20-27l-1 24z"/></g><g transform="rotate(24 84 100)"><path fill="#ee7a2f" d="M52 100c14-14 40-14 58 0-18 14-44 14-58 0z"/><path fill="#f6b07a" d="M106 100l22-12-6 12 6 12z"/></g><g transform="rotate(-32 212 150)"><path fill="#fffaf1" d="M184 150c12-12 36-12 52 0-16 12-40 12-52 0z"/><path fill="#e2502b" d="M196 143c8-3 14-3 18 0-2 8-12 12-18 10z"/><path fill="#f4e9dc" d="M232 150l20-11-5 11 5 11z"/></g>
<path fill="#a9744a" d="M30 226h240v74H30z"/><g stroke="#7f5231" stroke-width="3"><path d="M30 226h240M78 226v74M126 226v74M174 226v74M222 226v74"/></g><path fill="#7f5231" opacity=".45" d="M92 268c30-14 90-14 116 0-20 14-92 14-116 0z"/>
<path fill="#2f4b6b" d="M98 262c4-26 22-34 52-34s48 8 52 34c-30 12-76 12-104 0z"/><path fill="var(--accent)" d="M104 252c-4-46 8-82 46-82s50 36 46 82c-28 10-64 10-92 0z"/><path fill="#000" opacity=".12" d="M150 170c38 0 50 36 46 82-8 3-16 5-24 6 8-36 2-66-22-88z"/><path fill="#d9a07a" d="M139 152h22v24c-6 6-16 6-22 0z"/><path fill="#3a2a22" d="M116 128c0-26 14-42 34-42s34 16 34 42c0 20-12 36-34 36s-34-16-34-36z"/><path fill="none" stroke="#5a4335" stroke-width="3" stroke-linecap="round" d="M130 104c8-8 18-10 28-8"/></svg>`;
const sketches = {
  chess: 'M28 76h34M32 68h26M35 68c0-14 6-18 6-30h8c0 12 6 16 6 30M36 38h18M45 38a10 10 0 1 1 .1 0M45 18v-8',
  'table tennis': 'M20 20c14-14 38-6 44 10 4 10 0 20-8 26L34 42 22 40C12 36 12 28 20 20zM30 50l24 8M44 55l14 20 8-5-12-16M76 26a5 5 0 1 0 .1 0',
  badminton: 'M36 62L20 24c12-10 38-10 50 0L54 62zM36 62a9 9 0 0 0 18 0M34 18l7 44M56 18l-7 44M26 38h38M31 50h28',
  photos: 'M14 30h16l6-10h22l6 10h12v42H14zM45 38a13 13 0 1 0 .1 0M45 45a6 6 0 1 0 .1 0M66 37h4',
  cooking: 'M10 46h52c0 18-8 28-26 28S10 64 10 46zM62 50l24-8M24 36c-6-6 6-10 0-18M37 36c-6-6 6-10 0-18M50 36c-6-6 6-10 0-18',
  football: 'M45 12a33 33 0 1 0 .1 0M45 32l13 9-5 15H37l-5-15zM45 32V13M58 41l18-6M53 56l11 16M37 56L26 72M32 41l-18-6',
  music: 'M32 68V22l38-8v46M32 34l38-8M23 60a10 8 0 1 0 .1 0M61 52a10 8 0 1 0 .1 0',
  books: 'M45 26c-10-8-22-9-34-6v48c12-3 24-2 34 6 10-8 22-9 34-6V20c-12-3-24-2-34 6zM45 26v48M20 32c6-1 12 0 17 3M20 44c6-1 12 0 17 3M53 35c5-3 11-4 17-3M53 47c5-3 11-4 17-3',
  games: 'M26 28h38c14 0 20 40 10 42-8 2-10-12-18-12H34c-8 0-10 14-18 12-10-2-4-42 10-42zM28 38v14M21 45h14M60 40h.1M67 48h.1',
  films: 'M12 38h66v34H12zM12 38l-3-12 64-15 3 12zM24 23l8 12M40 19l8 12M56 15l8 12',
  walking: 'M8 74l26-44 16 26M40 40l12-20 30 54zM44 34l8 6 8-6M20 74c6-8 14-6 20-12'
};
// a photo from js/pictures.js, or the address of any other one
const picture = n => window.PHOTOS?.[n] || n;
function scrapbook() {
  const first = SITE.name.split(' ')[0], photo = el('figure', { className: 'photo paper tape' });
  if (SITE.photo) photo.append(el('img', { src: picture(SITE.photo), alt: `${SITE.name}: ${SITE.photoCaption}` })); else photo.innerHTML = me;
  photo.append(el('figcaption', { className: 'hand', textContent: SITE.photoCaption }));
  return [
    el('div', { className: 'top' }, photo, el('div', { className: 'letter paper hand' },
      el('h2', { textContent: `Hi, I'm ${first}.` }), ...SITE.about.map(rich))),
    ...(SITE.journey.length ? [journey()] : []),
    ...(SITE.hobbies.length ? [el('section', { className: 'likes hand' }, el('h2', { className: 'hand', textContent: 'and when the laptop is closed' }),
      el('ul', {}, ...SITE.hobbies.map(h => {
        const li = el('li');
        li.innerHTML = `<svg viewBox="0 0 90 90" aria-hidden="true"><path d="${sketches[h.toLowerCase()] || 'M45 14l9 21 23 2-17 15 5 23-20-12-20 12 5-23-17-15 23-2z'}"/></svg>`;
        li.append(h); return li;
      })))] : [])];
}

/* ---- the places in my life: a koi swims down the page and paints the line behind it ---- */
function journey() {
  const box = el('div', { className: 'trip' }), list = el('ol'), line = el('canvas'), fish = el('canvas', { className: 'swimmer' });
  const stops = SITE.journey.map(j => {
    const pic = el('img', { src: window.SCENES?.[j.drawing] || j.drawing, alt: `Drawing of ${j.place}`, width: 700, height: 480 });
    const li = el('li', {}, pic, el('span', { className: 'seal2', textContent: j.year }), el('div', { className: 'said' }, el('h3', { textContent: j.place }), el('b', { className: 'hand', textContent: j.where }), Object.assign(rich(j.text), { className: 'hand' })));
    return { li, seal: li.children[1] };
  });
  const end = el('p', { className: 'still hand', textContent: 'and still swimming' });
  list.append(...stops.map(o => o.li)); box.append(line, list, end, fish);
  const F = 260, k = Math.min(devicePixelRatio || 1, 2), q = fish.getContext('2d'), N = 16;
  fish.width = fish.height = F * k; line.setAttribute('aria-hidden', 'true'); fish.setAttribute('aria-hidden', 'true');
  let pts = [], len = 0, pos = null, goal = 0, phase = 0, last = 0, seen = false, marks = [], small = false;
  const at = d => {                                  // the point d pixels along the line
    if (d <= 0) return { x: pts[0].x, y: pts[0].y + d };
    let a = 0, b = pts.length - 1; while (b - a > 1) { const m = a + b >> 1; pts[m].d <= d ? a = m : b = m; }
    const u = Math.min(1, (d - pts[a].d) / (pts[b].d - pts[a].d || 1));
    return { x: pts[a].x + (pts[b].x - pts[a].x) * u, y: pts[a].y + (pts[b].y - pts[a].y) * u };
  };
  function lay() {
    const W = box.offsetWidth, H = box.offsetHeight; if (!W) return;
    small = W < 640;
    const top = box.getBoundingClientRect().top, mid = stops.map(({ seal }) => { const b = seal.getBoundingClientRect(); return [b.left - box.getBoundingClientRect().left + b.width / 2, b.top - top + b.height / 2]; });
    const last = [small ? mid[0][0] + 46 : W / 2, end.offsetTop - 30], all = [[mid[0][0], -10], ...mid, last], old = len ? pos / len : null;
    pts = [];
    for (let i = 1; i < all.length; i++) {           // a lazy swing between one stop and the next
      const [x0, y0] = all[i - 1], [x1, y1] = all[i], sw = (small ? 9 : 58) * (i % 2 ? 1 : -1) * Math.min(1, (y1 - y0) / 300);
      for (let j = i > 1 ? 1 : 0; j <= 70; j++) { const u = j / 70; pts.push({ x: x0 + (x1 - x0) * u + Math.sin(u * Math.PI * 2) * sw, y: y0 + (y1 - y0) * u }); }
    }
    len = 0; pts.forEach((p, i) => { if (i) len += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y); p.d = len; });
    marks = mid.map(([, y]) => pts.find(p => p.y >= y - 1).d);
    // the whole brush stroke is painted once, then uncovered as the koi passes
    const c = Math.min(k, 1.5), g = line.getContext('2d'); line.width = W * c; line.height = H * c; g.scale(c, c); g.fillStyle = night ? '#f0e2b6' : '#2b2530';
    const wob = (n, d) => Math.sin(d * .021 + n) * .5 + Math.sin(d * .057 + n * 3) * .3 + Math.sin(d * .13 + n * 7) * .2, B = small ? 3.2 : 5.2;
    const side = s => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = s * B * (1 + .55 * wob(s, p.d)) * Math.min(1, p.d / 60 + .15); return [p.x - (b.y - a.y) / h * w, p.y + (b.x - a.x) / h * w]; });
    g.beginPath(); [...side(1), ...side(-1).reverse()].forEach(p => g.lineTo(...p)); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.lineWidth = 1.1; // dry hairs of the brush
    for (let n = 0; n < 5; n++) { g.beginPath(); let down = false; pts.forEach((p, i) => { const on = wob(n * 5 + 2, p.d * .8) > .32, a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (n - 2) * B * .36; const v = [p.x - (b.y - a.y) / h * w, p.y + (b.x - a.x) / h * w]; on && down ? g.lineTo(...v) : g.moveTo(...v); down = on; }); g.stroke(); }
    aim(); pos = still.matches ? len : old == null ? 0 : old * len; paint();
  }
  const aim = () => {
    const v = box.getBoundingClientRect(), doc = document.documentElement, y = scrollY + innerHeight >= doc.scrollHeight - 4 ? 1e6 : innerHeight * .62 - v.top;
    if (pts.length) goal = still.matches ? len : (pts.find(p => p.y >= y) || pts[pts.length - 1]).d;
  };
  function paint() {
    const L = small ? 74 : 118, h = at(pos);
    line.style.clipPath = `inset(0 0 ${Math.max(0, box.offsetHeight - h.y + L * .55)}px 0)`;
    fish.style.transform = `translate(${h.x - F / 2}px,${h.y - F / 2}px)`;
    q.setTransform(k, 0, 0, k, 0, 0); q.clearRect(0, 0, F, F);
    pond.koi(q, 1, L, Array.from({ length: N + 1 }, (_, i) => { const p = at(pos - i * L / N); return { x: p.x - h.x + F / 2, y: p.y - h.y + F / 2 }; }), phase);
    stops.forEach((o, i) => { if (pos >= marks[i] - (small ? 150 : 190)) o.li.classList.add('in'); if (pos >= marks[i] - 8) o.li.classList.add('hit'); });
    end.classList.toggle('in', pos > len - 30);
  }
  const swim = now => {
    if (seen && !box.isConnected) { watch.disconnect(); removeEventListener('sky', lay); return; }
    seen = box.isConnected;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (pts.length) {
      aim(); const gap = goal - pos, step = gap * Math.min(1, dt * 3.4);
      phase += dt * (3 + Math.min(9, Math.abs(gap) * .03)); pos += step;
      const v = fish.getBoundingClientRect(); if (Math.abs(step) > .01 || v.bottom > 0 && v.top < innerHeight) paint();
    }
    requestAnimationFrame(swim);
  };
  const watch = new ResizeObserver(lay); watch.observe(box); addEventListener('sky', lay);
  if (still.matches) box.classList.add('calm'); else requestAnimationFrame(swim);
  return box;
}

/* ---- off the clock: a song and a place ---- */
function extra() {
  const { song, place } = SITE, seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -15% 0px' });
  const url = 'https://www.youtube.com/watch?v=' + song.video, box = el('div', { className: 'radio' });
  const play = el('button', { type: 'button', className: 'dial' }, el('img', { src: window.SCENES[song.picture], alt: song.alt, width: 1260, height: 840 }), el('b', { textContent: 'Listen' }));
  play.setAttribute('aria-label', `Listen to ${song.name} by ${song.by}`);
  // the YouTube player is loaded only after a press, and the pond goes quiet for it
  play.onclick = () => { if (!quietPage) { quietPage = true; hush(true); } const f = el('iframe', { title: song.name, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', src: `https://www.youtube-nocookie.com/embed/${song.video}?autoplay=1&rel=0` }); box.replaceChildren(f); f.focus({ preventScroll: true }); };
  box.append(play);
  const lamp = el('button', { type: 'button', className: 'lamp' }); lamp.innerHTML = `<svg viewBox="0 0 120 210" aria-hidden="true"><path d="M60 0v34" stroke="currentColor" stroke-width="2.500"/><path d="M42 34h36v10H42zM42 172h36v10H42z" fill="#2b2530"/><path class="skin" d="M44 44h32c22 12 32 38 32 64s-10 52-32 64H44C22 160 12 134 12 108s10-52 32-64z"/><path d="M27 60h66M17 78h86M13 96h94M13 116h94M16 134h88M25 152h70" stroke="#8a5a2c" stroke-opacity=".4" stroke-width="1.600"/><path d="M60 78c-9 12-20 17-20 31a20 20 0 0 0 40 0c0-14-11-19-20-31z" fill="#b8432f" opacity=".85"/><path d="M60 182v20" stroke="#b8432f" stroke-width="4"/></svg>`;
  const land = el('section', { className: 'memory land' }, el('div', { className: 'words' }, el('h3', { textContent: place.name }), ...place.text.map(rich)),
    el('div', { className: 'snaps' }, lamp, ...place.photos.map(([n, c, alt]) => el('figure', { className: 'photo paper' }, el('img', { src: window.SCENES[n], alt, width: 720, height: 720 }), el('figcaption', { className: 'hand', textContent: c })))));
  const light = yes => { land.classList.toggle('lit', yes); lamp.setAttribute('aria-pressed', yes); lamp.setAttribute('aria-label', yes ? 'Turn the lantern off' : 'Light the lantern'); };
  lamp.onclick = () => light(!land.classList.contains('lit')); light(false);
  const tune = el('section', { className: 'memory' }, box, el('div', { className: 'words' }, el('h3', { textContent: song.name }), el('b', { className: 'by', textContent: song.by }), ...song.text.map(rich), Object.assign(link({ url, label: 'open it on youtube' }), { className: 'go1' })));
  seen.observe(tune); seen.observe(land);
  return [el('h2', { textContent: SITE.menu.extra }), el('p', { className: 'lead3', textContent: 'a song and a place i keep close.' }), tune, land];
}

function postcard() {
  const copy = el('button', { className: 'copy', type: 'button', textContent: 'copy' }), mail = el('a', { href: 'mailto:' + SITE.email, textContent: SITE.email });
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(SITE.email); copy.textContent = 'copied'; }
    catch { getSelection().selectAllChildren(mail); copy.textContent = 'selected, press Ctrl+C'; }
    setTimeout(() => copy.textContent = 'copy', 2500);
  };
  const front = el('div', { className: 'front' }), stamp = el('div', { className: 'stampbox' });
  front.innerHTML = `<svg viewBox="0 0 200 200"><path fill="#6f9a5c" d="M186 100a88 88 0 1 1-60-82l-26 82z"/></svg>`;
  stamp.innerHTML = `<svg viewBox="0 0 236 130" aria-hidden="true"><rect x="136" y="6" width="96" height="116" fill="#fffefb" stroke="#cfc6bb" stroke-width="7" stroke-dasharray="0 9.6" stroke-linecap="round"/><path fill="#fffefb" d="M138 8h92v112h-92z"/><path fill="var(--accent)" d="M144 14h80v100h-80z"/><path fill="#fff" opacity=".16" d="M144 84c20-10 34 8 54 0s20-6 26-4v34h-80z"/><g transform="rotate(-24 184 84)"><path fill="#ffb27a" d="M158 84c10-11 32-11 46 0-14 11-36 11-46 0z"/><path fill="#ffd9b8" d="M200 84l15-9-4 9 4 9z"/></g><text x="184" y="52" text-anchor="middle" fill="#fff" style="font:700 30px Georgia,serif"></text>
<g fill="none" stroke="#4a3f3a" stroke-width="2.2" opacity=".62"><circle cx="104" cy="62" r="38"/><circle cx="104" cy="62" r="27"/><path d="M2 40c10-7 18 7 28 0s18 7 34 0M2 54c10-7 18 7 28 0s18 7 34 0M2 68c10-7 18 7 28 0s18 7 34 0M2 82c10-7 18 7 28 0s18 7 34 0"/></g><text x="104" y="70" text-anchor="middle" fill="#4a3f3a" opacity=".8" style="font:24px Pen,cursive"></text></svg>`;
  const [ink, mark] = stamp.querySelectorAll('text');
  ink.textContent = SITE.stamp; mark.textContent = new Date().getFullYear();
  return [el('div', { className: 'post' }, front, el('div', { className: 'back2 paper' },
    el('div', { className: 'hand' }, el('h2', { textContent: 'Write to me' }), el('p', { textContent: SITE.postcard }), el('p', { textContent: SITE.name.split(' ')[0] })),
    el('div', {}, stamp, el('div', { className: 'lines' }, el('div', {}, mail, copy), ...[...SITE.links, ...(SITE.resume ? [{ label: 'my résumé', url: SITE.resume }] : [])].map(l => el('div', {}, link(l)))))))];
}

const views = {
  about: scrapbook,
  projects,
  extra,
  contact: postcard
};
SITE.projects.forEach((p, i) => views[p.id] = () => story(p, i));
let night = !!SITE.night, tinted;
document.documentElement.style.setProperty('--moon', `url(${pond.moon()})`);
try { night = (localStorage.getItem('portfolio-sky') || (night ? 'night' : 'day')) === 'night'; } catch {}
const sky = () => {
  const yes = night;
  $('page').classList.toggle('night', yes); document.documentElement.classList.toggle('moon', yes);
  $('sky').lastElementChild.textContent = night ? 'day' : 'full moon';
  $('sky').setAttribute('aria-label', night ? 'Switch to day' : 'Switch to a full moon night');
  pond.night(night); if (tinted !== night) tint(tinted = night);
};
$('sky').onclick = () => {
  night = !night; try { localStorage.setItem('portfolio-sky', night ? 'night' : 'day'); } catch {}
  sky(); dispatchEvent(new Event('sky'));
};
new ResizeObserver(() => { const w = $('sound').offsetWidth; $('sky').style.right = (w ? w + (innerWidth > 640 ? 20 : 16) : 12) + 'px'; }).observe($('sound'));
const show = () => {
  const v = where(), hushed = SITE.projects.some(p => p.id === v && p.quiet), isStory = SITE.projects.some(p => p.id === v), tab = isStory ? 'projects' : v;
  if (hushed !== quietPage) { quietPage = hushed; hush(hushed); }
  $('page').classList.toggle('story', isStory);
  $('page').classList.toggle('small', !!views[v] && !isStory);
  $('page').classList.toggle('wide', ['about', 'projects', 'extra', 'contact'].includes(v));
  $('page').classList.toggle('front', !views[v]);
  sky();
  pond.run(!views[v]);
  $('main').className = isStory ? '' : v;
  $('main').replaceChildren(...(views[v] ? views[v]() : SITE.hint && SITE.fish > 0 && SITE.projects.length ? [el('p', { className: 'hint', textContent: SITE.hint })] : []));
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
};
document.querySelectorAll('nav a').forEach((a, i) => { const c = pond.pad(i * 1.7 + 1, false); c.setAttribute('aria-hidden', 'true'); c.style.rotate = [246, -52, 118, 62][i % 4] + 'deg'; a.prepend(c); });
const leaves = [...document.querySelectorAll('nav a')].map(a => { const c = a.firstElementChild, own = el('canvas', { width: c.width, height: c.height }); own.getContext('2d').drawImage(c, 0, 0); return [c, own]; });
function tint(night) { for (const [c, own] of leaves) { const p = c.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, c.width, c.height);
  p.save(); p.shadowColor = night ? 'rgba(2,8,22,.55)' : 'rgba(50,58,66,.24)'; p.shadowOffsetX = 9; p.shadowOffsetY = 17; p.shadowBlur = night ? 16 : 11; p.drawImage(own, 0, 0); p.restore();
  if (night) { p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(8,30,40,.5)'; p.fillRect(0, 0, c.width, c.height); p.globalCompositeOperation = 'source-over'; } } }
if (!where()) $('page').classList.add('first');
show();

/* ---- page turn: the old page folds over and slides off the new one ---- */
const TURN_MS = 1000;   // higher = slower page turn
const order = ['', 'about', 'projects', ...SITE.projects.map(p => p.id), 'extra', 'contact'];
let stopTurn = () => {}, current = where();

// a picture of the page as it looks right now, shifted by m pixels
function copyPage(m = 0) {
  const p = $('page').getBoundingClientRect(), c = $('page').cloneNode(true);
  c.removeAttribute('id');
  c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  c.classList.add('copyof');
  c.querySelectorAll('iframe').forEach(n => n.removeAttribute('src'));
  const was = $('page').querySelectorAll('canvas');   // copies of a canvas start empty, so repaint them
  c.querySelectorAll('canvas').forEach((n, i) => n.getContext('2d').drawImage(was[i], 0, 0));
  c.style.cssText = `left:${p.x + m}px;top:${p.y + m}px;width:${p.width}px;height:${p.height}px;min-height:0;margin:0`;
  return c;
}
// the part of the screen on one side of the fold line
function side(W, H, nx, ny, d, keep) {
  const box = [[0, 0], [W, 0], [W, H], [0, H]], out = [];
  const f = ([x, y]) => (x * nx + y * ny - d) * (keep ? -1 : 1);
  box.forEach((a, i) => {
    const b = box[(i + 1) % 4], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if (fa * fb < 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return out.length ? `polygon(${out.map(q => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join()})` : 'polygon(0 0,0 0,0 0)';
}
function turnPage() {
  stopTurn();
  const next = where(), dir = order.indexOf(next) < order.indexOf(current) ? -1 : 1;
  if (next === current) return;
  current = next;
  $('page').classList.remove('first');
  if (still.matches) { show(); scrollTo(0, 0); return; }

  const W = document.documentElement.clientWidth, H = innerHeight;
  const dusk = $('page').classList.contains('night') ? ' dusk' : '', gloss = el('i'), shadow = el('div'), kept = el('div', { className: 'kept' + dusk }, ...pond.photo(), copyPage()),
    cast = el('div', { className: 'cast' }), flap = el('div', { className: 'flap' + dusk }, copyPage(), gloss);
  kept.style.backgroundPosition = flap.style.backgroundPosition = `0 ${-scrollY}px`;
  const box = el('div', { className: 'turn', inert: true }, shadow, kept, cast, flap);
  box.style.width = W + 'px';
  box.setAttribute('aria-hidden', 'true');
  document.body.append(box);
  show();
  scrollTo(0, 0);

  let id, t0;
  const draw = now => {
    t0 ??= now;
    const t = Math.max(0, Math.min(1, (now - t0) / TURN_MS)), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    if (t === 1) return stopTurn();
    const a = (40 - 28 * e) * Math.PI / 180, nx = Math.cos(a) * dir, ny = Math.sin(a);
    const lo = dir > 0 ? 0 : W * nx, hi = (dir > 0 ? W * nx : 0) + H * ny, d = hi + (lo - hi) * e;
    const lifted = side(W, H, nx, ny, d, false);
    const flip = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * d * nx},${2 * d * ny})`;
    kept.style.clipPath = side(W, H, nx, ny, d, true);
    flap.style.clipPath = cast.style.clipPath = lifted;
    flap.style.transform = flip;
    cast.style.transform = `translate(${-dir * 9}px,-7px) ` + flip;
    // shading that follows the fold line
    const len = Math.abs(W * nx) + Math.abs(H * ny), at = d - (W * nx + H * ny) / 2 + len / 2;
    const deg = Math.atan2(nx, -ny) * 180 / Math.PI, px = n => (at + n).toFixed(1) + 'px';
    gloss.style.background = `linear-gradient(${deg}deg,rgba(31,35,33,.2) ${px(0)},rgba(31,35,33,.05) ${px(26)},rgba(255,255,255,.75) ${px(70)},rgba(31,35,33,.03) ${px(170)},rgba(31,35,33,.1) ${px(700)})`;
    shadow.style.background = `linear-gradient(${deg}deg,rgba(31,35,33,.26) ${px(0)},rgba(31,35,33,.08) ${px(34)},transparent ${px(110)})`;
    id = requestAnimationFrame(draw);
  };
  stopTurn = () => { cancelAnimationFrame(id); box.remove(); stopTurn = () => {}; };
  draw(performance.now());
}
addEventListener('hashchange', turnPage);

/* ---- music: written for this site and played by the browser, note by note ---- */
/*band*/
function band(ctx, out, style) {
  const hz = n => 440 * 2 ** ((n - 69) / 12), night = style === 'night';
  const dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver();
  const size = ctx.sampleRate * 3.2 | 0, echo = ctx.createBuffer(2, size, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = echo.getChannelData(c); let low = 0; for (let i = 0; i < size; i++) { low += (Math.random() * 2 - 1 - low) * .35; d[i] = low * (1 - i / size) ** 3.2; } }
  room.buffer = echo; dry.connect(out); wet.connect(room); room.connect(out); wet.gain.value = .9;
  // one note: wave, pitch, start, length, loudness, attack, brightness
  const note = (type, n, t, len, vol, rise = .008, bright = 9000, send = .5, bend = 0, pan = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), w = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(hz(n), t); if (bend) o.detune.setValueAtTime(bend, t);
    f.type = 'lowpass'; f.frequency.setValueAtTime(bright, t); f.frequency.exponentialRampToValueAtTime(Math.max(180, bright * .3), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    p.pan.value = pan; w.gain.value = send;
    o.connect(f).connect(g).connect(p); p.connect(dry); p.connect(w).connect(wet);
    o.start(t); o.stop(t + len + .05);
  };
  const pad = (n, t, len, vol, bright) => { for (const b of [-7, 6]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = hz(n); o.detune.value = b; f.type = 'lowpass'; f.Q.value = .4;
    f.frequency.setValueAtTime(bright * .5, t); f.frequency.linearRampToValueAtTime(bright, t + len * .5); f.frequency.linearRampToValueAtTime(bright * .5, t + len + 1.5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .4); g.gain.setValueAtTime(vol, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len + 1.5);
    o.connect(f).connect(g); g.connect(dry); g.connect(wet); o.start(t); o.stop(t + len + 1.6); } };
  const hiss = (t, len, freq, q, vol, pan) => {
    const n = ctx.sampleRate * len | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4;
    const o = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); o.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; p.pan.value = pan;
    o.connect(f).connect(g).connect(p); p.connect(dry); p.connect(wet); o.start(t);
  };
  const beat = night ? 60 / 92 : 60 / 63;
  const pluck = (n, t, v, pan) => { note('triangle', n, t, 2.6, v * 1.25, .005, 7500, .7, 0, pan); note('sine', n + 12, t, .9, v * .28, .003, 8000, .6, 4, pan); };
  if (!night) {
    const chords = [[38, 57, 62, 66], [35, 54, 62, 66], [43, 55, 59, 66], [45, 57, 61, 64]];
    // tunes: [beat, note], four bars to a phrase
    const tunes = [
      [[0, 78], [1.5, 76], [2, 74], [3, 69]], [[.5, 71], [1.5, 74], [3, 76]], [[0, 74], [1, 71], [2.5, 69]], [[1, 69], [2, 71], [3, 73]],
      [[0, 74], [1, 78], [2.5, 81]], [[0, 78], [1.5, 74], [3, 71]], [[.5, 71], [1.5, 74], [2.5, 78]], [[0, 76], [2, 69]],
      [], [[2, 66], [3, 69]], [], [[2, 76], [3, 73]]
    ];
    return { bar: beat * 4, play(n, t) {
      const c = chords[n % 4];
      c.slice(1).forEach(k => pad(k, t, beat * 4, .013, 1300));
      note('sine', c[0], t, beat * 4.2, .075, .06, 600, .15); if (n > 1) note('sine', c[0] + 7, t + beat * 2, beat * 2, .05, .05, 700, .2);
      if (n > 1) [0, 1, 2, 3, 2, 1].forEach((k, i) => i % 2 !== n % 2 && note('sine', c[1 + k % 3] + 12, t + beat * (i * .66), 1.5, .026, .01, 4000, .8, 0, i % 2 ? .4 : -.4));
      if (n > 1) tunes[(n - 2) % 12].forEach(([b, k], i) => pluck(k, t + b * beat + Math.random() * .018, .1 - i * .008, i % 2 ? .22 : -.18));
      if (n % 2) { const d = t + beat * (1 + Math.random() * 2.5); note('sine', 88 + Math.random() * 5, d, .16, .02, .002, 9000, 1, -400, Math.random() - .5); }
    } };
  }
  const roots = [30, 30, 26, 28, 30, 33, 26, 25], arp = [0, 12, 19, 12, 24, 12, 19, 15];
  const cries = [[[0, 66], [2.5, 73]], [[1, 71]], [[0, 69], [2, 66]], [[0, 68], [3, 64]], [[0, 73], [2.5, 78]], [[1, 76]], [[0, 74], [2, 69]], [[0, 68]]];
  return { bar: beat * 4, play(n, t) {
    const k = roots[n % 8], minor = [30, 25].includes(k) ? 3 : 4;
    [24, 24 + minor, 31].forEach(x => pad(k + x, t, beat * 4, .021, 900 + 900 * Math.min(1, n / 8)));
    note('sine', k + 12, t, beat * 4, .08, .05, 300, .05);
    if (n > 1) for (let i = 0; i < 8; i++) note('sawtooth', k + 12, t + i * beat / 2, .26, i % 4 ? .045 : .07, .004, 900, .08);
    if (n > 3) arp.forEach((x, i) => note('square', k + 24 + (x === 15 ? 12 + minor : x), t + i * beat / 2, .34, .02, .004, 3200, .7, 0, i % 2 ? .45 : -.45));
    if (n > 1) { note('sine', 34, t, .55, .17, .003, 400, .2, 500); note('sine', 34, t + beat * 2.5, .4, .1, .003, 400, .2, 400); }
    if (n > 3) for (const [b, v] of [[1, .5], [3, .7]]) { hiss(t + b * beat, .4, 2300, 7, v * .32, .15); note('square', 81.4, t + b * beat, .5, .006, .001, 6000, 1, 0, -.2); note('square', 86.9, t + b * beat, .4, .005, .001, 7000, 1, 0, .25); }
    if (n > 5) cries[(n - 6) % 8].forEach(([b, x]) => { for (const d of [-5, 5]) note('sawtooth', x, t + b * beat, beat * 2.6, .03, .22, 2600, .9, d); });
  } };
}
/*/band*/
if (SITE.music) {
  const button = $('sound'), label = button.lastElementChild, own = !['pond', 'night'].includes(SITE.music), loud = Math.max(0, Math.min(1, SITE.volume));
  let ctx, out, song, tune, bar = 0, when = 0, timer = 0, on = false, waiting = false, wanted = true;
  try { wanted = localStorage.getItem('portfolio-sound') !== 'off'; } catch {}
  const say = () => {
    button.classList.toggle('on', on); button.classList.toggle('wait', waiting);
    label.textContent = on ? 'Music on' : waiting ? 'Click anywhere for music' : 'Music off';
    button.setAttribute('aria-label', on ? 'Turn the music off' : 'Turn the music on');
  };
  const ahead = () => { while (when < ctx.currentTime + 1.6) { tune.play(bar++, when); when += tune.bar; } };
  // browsers allow sound only after a click, tap or key press, so this may have to wait
  async function start() {
    try {
      if (own) { song ??= Object.assign(new Audio(SITE.music), { loop: true, volume: loud }); await song.play(); }
      else {
        if (!ctx) {
          ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0;
          const soft = ctx.createDynamicsCompressor(); soft.threshold.value = -14; soft.ratio.value = 4; out.connect(soft).connect(ctx.destination);
          tune = band(ctx, out, SITE.music);
        }
        await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 250))]);
        if (ctx.state !== 'running') throw 0;
        if (!when) when = ctx.currentTime + .15;
        out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(loud * 5, ctx.currentTime, .9);
        clearInterval(timer); ahead(); timer = setInterval(ahead, 300);
      }
      on = true; waiting = false;
    } catch { on = false; waiting = wanted; }
    say();
  }
  function stop() {
    on = waiting = false; say();
    if (own) return song?.pause();
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, .15);
    clearInterval(timer); setTimeout(() => on || ctx.suspend(), 700);
  }
  button.onclick = () => {
    wanted = !on;
    try { localStorage.setItem('portfolio-sound', wanted ? 'on' : 'off'); } catch {}
    wanted ? start() : stop();
  };
  for (const e of ['click', 'keydown']) addEventListener(e, ev => { if (waiting && !on && !button.contains(ev.target) && !ev.target.closest?.('.ripples')) start(); }, true);
  // silence while the visitor is in another tab
  document.addEventListener('visibilitychange', () => { if (!on) return; const h = document.hidden; own ? (h ? song.pause() : song.play()) : (h ? ctx.suspend() : ctx.resume()); });
  let resting = false;
  hush = yes => { if (yes && (on || waiting)) { resting = on; if (on) stop(); else { waiting = false; say(); } } else if (!yes) { if (resting) start(); else if (wanted && !on) { waiting = true; say(); } resting = false; } };
  button.hidden = false;
  say();
  if (wanted && !quietPage) start();
}
}
