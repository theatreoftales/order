// ============================================================
//  EFFECTS — nút "Xem hiệu ứng" + cửa sổ xem thẻ nghiêng 3D / holo
// ============================================================

extendI18N({
  vi: {
    seeEffect: 'Xem hiệu ứng',
    efBack: 'Back',
    efFront: 'Front'
  },
  en: {
    seeEffect: 'See effect',
    efBack: 'Back',
    efFront: 'Front'
  }
});

const EF_RANK_ORDER = ['R', 'SR', 'SSR', 'SP'];
const EF_HOLO = 0.85;   // độ mạnh holo (0 - 1)

// ---------- HIỆU ỨNG CỦA LỰA CHỌN ----------
function currentOptionEffects() {
  if (currentSelectedProdIdx === null) return [];
  const prod = productsData[currentSelectedProdIdx];
  if (!prod) return [];
  const opt = defaultOptions(prod)[selectedOptionIndex];
  return (opt && opt.effects) || [];
}

function updateEffectButton() {
  const btn = document.getElementById('btnSeeEffect');
  if (btn) btn.style.display = currentOptionEffects().length ? '' : 'none';
}

// ---------- MÀU NHŨ ----------
const EF_COLOR_NAMES = {
  'bac': '#c3c7cf', 'silver': '#c3c7cf',
  'vang hong': '#e2a99d', 'rose': '#e2a99d', 'rose gold': '#e2a99d',
  'do': '#d4202f', 'red': '#d4202f',
  'vang': '#e8b947', 'gold': '#e8b947',
  'xanh': '#3d7be0', 'xanh duong': '#3d7be0', 'blue': '#3d7be0',
  'xanh la': '#35b36b', 'green': '#35b36b',
  'tim': '#8e5bd9', 'purple': '#8e5bd9',
  'hong': '#ff7eb6', 'pink': '#ff7eb6'
};

function efHexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function efMix(rgb, to, t) {
  return 'rgb(' + rgb.map(function (v, i) { return Math.round(v + (to[i] - v) * t); }).join(',') + ')';
}
function efParseFoil(color) {
  let c = String(color || '').trim().toLowerCase();
  const holo = /^holo\b/.test(c);
  if (holo) c = c.replace(/^holo\s*/, '').trim();
  let hex = EF_COLOR_NAMES.bac;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(c)) hex = c;
  else if (EF_COLOR_NAMES[c]) hex = EF_COLOR_NAMES[c];
  const rgb = efHexToRgb(hex);
  return {
    holo: holo,
    vars: {
      '--f1': efMix(rgb, [0, 0, 0], 0.5),
      '--f2': hex,
      '--f3': efMix(rgb, [255, 255, 255], 0.75),
      '--f4': efMix(rgb, [0, 0, 0], 0.2)
    }
  };
}

// ---------- CÁC LỚP HIỆU ỨNG THEO LOẠI ----------
const EF_LAYERS = {
  gloss:  ['sheen', 'glare'],                          // R: bóng loáng
  stripe: ['stripe', 'glare'],                         // R - Holo sọc (2 sọc song song)
  foil:   ['stripe', 'glare', 'stamp'],                // SR: holo sọc + dập nhũ
  snow:   ['flake', 'flake2', 'flake3', 'flake4', 'glare'],   // SP - Hoa tuyết
  mirror: ['shards', 'glare'],                         // SP - Gương vỡ
  ssr:    ['ssr']                                      // SSR
};

function efApplyStamp(el, url) {
  const probe = new Image();
  probe.crossOrigin = 'anonymous';
  probe.onload = function () {
    const v = 'url("' + url + '")';
    el.style.webkitMaskImage = v;
    el.style.maskImage = v;
    el.classList.add('ef-ready');
  };
  probe.onerror = function () {
    el.classList.add('ef-stamp-plain', 'ef-ready');
    el.style.backgroundImage = 'url("' + url + '")';
  };
  probe.src = url;
}

// ---------- GƯƠNG VỠ ----------
const EF_PAIRS = [
  ['#ff3b3b', '#ffd93a'], ['#ff3b3b', '#ff8a1f'], ['#ff8a1f', '#ffe93a'], ['#35ff6b', '#ffee3a'],
  ['#2fe6ff', '#35ff6b'], ['#2fe6ff', '#3a64ff'], ['#3a64ff', '#a043ff'], ['#a043ff', '#ff4fd8']
];

let efShardUid = 0;
function efBuildShards(host) {
  const uid = 'efg' + (efShardUid++) + '_';   // id riêng cho từng thẻ
  let seed = 47;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  const G = [];
  EF_PAIRS.forEach(function (pair) {
    for (let k = 0; k < 3; k++) G.push({ pair: pair, ang: rnd() * Math.PI * 2, phase: rnd() * 0.3, len: 0.8 + rnd() * 0.5 });
  });
  let defs = '<defs>';
  G.forEach(function (g, n) {
    defs += '<linearGradient id="' + uid + n + '" spreadMethod="reflect"><stop offset="0" stop-color="' + g.pair[0] + '"/><stop offset="1" stop-color="' + g.pair[1] + '"/></linearGradient>';
  });
  defs += '</defs>';

  const H = 154, F = [];
  for (let k = 0; k < 170; k++) {
    const cx = rnd() * 100, cy = rnd() * H, R = 2.2 + rnd() * 4.2, t0 = rnd() * Math.PI * 2;
    const t1 = t0 + 2.0 + rnd() * 1.0, t2 = t0 + 4.0 + rnd() * 1.2;
    const r1 = 0.35 + rnd() * 0.6, r2 = 0.3 + rnd() * 0.7;
    F.push({
      pts: [[cx + R * Math.cos(t0), cy + R * Math.sin(t0)], [cx + R * r1 * Math.cos(t1), cy + R * r1 * Math.sin(t1)], [cx + R * r2 * Math.cos(t2), cy + R * r2 * Math.sin(t2)]],
      dx: rnd() * 2 - 1, dy: rnd() * 2 - 1, g: Math.floor(rnd() * G.length)
    });
  }

  host.innerHTML = '<svg viewBox="0 0 100 154" preserveAspectRatio="none">' + defs + F.map(function (f) {
    return '<polygon points="' + f.pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="url(#' + uid + f.g + ')" fill-opacity="0"/>';
  }).join('') + '</svg>';

  const polys = host.querySelectorAll('polygon');
  const grads = [];
  G.forEach(function (_, n) { grads.push(host.querySelector('#' + uid + n)); });

  return function (c) {
    const shift = c.tx * 0.5 + c.ty * 0.3;
    for (let n = 0; n < G.length; n++) {
      const g = G[n], co = Math.cos(g.ang), si = Math.sin(g.ang);
      const x1 = 0.5 - co * g.len / 2 + (g.phase + shift) * co;
      const y1 = 0.5 - si * g.len / 2 + (g.phase + shift) * si;
      grads[n].setAttribute('x1', x1.toFixed(3));
      grads[n].setAttribute('y1', y1.toFixed(3));
      grads[n].setAttribute('x2', (x1 + co * g.len).toFixed(3));
      grads[n].setAttribute('y2', (y1 + si * g.len).toFixed(3));
    }
    for (let k = 0; k < polys.length; k++) {
      const f = F[k], dx = c.tx - f.dx, dy = c.ty - f.dy;
      const m = Math.exp(-(dx * dx + dy * dy) * 4.5);
      polys[k].setAttribute('fill-opacity', Math.min(1, (0.14 + 0.86 * c.o) * m * (0.7 + EF_HOLO * 0.4)).toFixed(3));
    }
  };
}

// ---------- SSR ----------
function efHash(ix, iy, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function efVNoise(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = efHash(ix, iy, seed), b = efHash(ix + 1, iy, seed), c = efHash(ix, iy + 1, seed), d = efHash(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function efFbm(x, y, seed) {
  let v = 0, a = 0.5, f = 1;
  for (let o = 0; o < 4; o++) { v += a * efVNoise(x * f, y * f, seed + o * 17); f *= 2; a *= 0.5; }
  return v;
}

const EF_SSR_W = 220, EF_SSR_H = 340;
let efSsrMap = null;  

function efSsrBuildMap() {
  if (efSsrMap) return efSsrMap;
  const W = EF_SSR_W, H = EF_SSR_H, n = W * H;
  const h = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x / W * 2.6, py = y / H * 4.0;
      const q1 = efFbm(px, py, 3), q2 = efFbm(px + 5.2, py + 1.3, 11);
      h[y * W + x] = efFbm(px + 2.4 * q1, py + 2.4 * q2, 29);
    }
  }
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      nx[i] = Math.max(-1.3, Math.min(1.3, (h[i + 1] - h[i - 1]) * 16));
      ny[i] = Math.max(-1.3, Math.min(1.3, (h[i + W] - h[i - W]) * 16));
    }
  }
  efSsrMap = { nx: nx, ny: ny };
  return efSsrMap;
}

function efBuildSSR(canvas, frameUrl) {
  const W = EF_SSR_W, H = EF_SSR_H;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const off = document.createElement('canvas');
  off.width = W; off.height = H;
  const octx = off.getContext('2d');
  const img = octx.createImageData(W, H);
  const data = img.data;
  const map = efSsrBuildMap();
  const nx = map.nx, ny = map.ny;

  let frameImg = null, last = { tx: 0, ty: 0 };
  if (frameUrl) {
    const fi = new Image();   // chỉ để vẽ (không đọc điểm ảnh) nên không cần CORS
    fi.onload = function () { frameImg = fi; draw(last); };
    fi.src = frameUrl;
  }

  function draw(c) {
    last = { tx: c.tx, ty: c.ty };
    const tx = c.tx * 0.9, ty = c.ty * 0.9;
    for (let i = 0, p = 0; i < nx.length; i++, p += 4) {
      const ax = nx[i], ay = ny[i];
      let dx = ax - tx, dy = ay - ty;
      let t = 1 / (1 + (dx * dx + dy * dy) * 5);
      const s1 = t * t;
      dx = ax + tx; dy = ay + ty;
      t = 1 / (1 + (dx * dx + dy * dy) * 14);
      const s2 = t * t * t;
      const lam = 0.5 + 0.5 * (ax * tx + ay * ty);  
      let v = 0.26 + 0.26 * lam + 0.62 * s1 + 0.5 * s2;
      v = v < 0 ? 0 : (v > 1 ? 1 : v);
      const g = v * 255;
      data[p] = g; data[p + 1] = g; data[p + 2] = g + 8 > 255 ? 255 : g + 8; data[p + 3] = 255;   // bạc hơi ánh lạnh
    }
    octx.putImageData(img, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(off, 0, 0);
    if (frameImg) {   // khoét phần khung: khung không có hiệu ứng
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(frameImg, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  draw({ tx: 0, ty: 0 });
  return draw;
}

// ---------- NGHIÊNG THEO CON TRỎ ----------
function efAttachTilt(stage, art, extra) {
  const cur = { tx: 0, ty: 0, o: 0, mx: 50, my: 50 };
  const tar = { tx: 0, ty: 0, o: 0, mx: 50, my: 50 };
  let raf = null, dead = false, touched = false;
  const timers = [];

  function frame() {
    if (dead) return;
    let moving = false;
    for (const k in cur) {
      const d = tar[k] - cur[k];
      if (Math.abs(d) > 0.002) { cur[k] += d * 0.14; moving = true; } else cur[k] = tar[k];
    }
    art.style.setProperty('--tx', cur.tx.toFixed(3));
    art.style.setProperty('--ty', cur.ty.toFixed(3));
    art.style.setProperty('--o', cur.o.toFixed(3));
    art.style.setProperty('--mx', cur.mx.toFixed(1) + '%');
    art.style.setProperty('--my', cur.my.toFixed(1) + '%');
    art.style.setProperty('--bx', cur.mx.toFixed(1) + '%');
    art.style.setProperty('--by', cur.my.toFixed(1) + '%');
    if (extra) extra(cur);
    raf = moving ? requestAnimationFrame(frame) : null;
  }
  function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
  function setTarget(px, py, on) {
    tar.tx = px * 2 - 1; tar.ty = py * 2 - 1; tar.mx = px * 100; tar.my = py * 100; tar.o = on ? 1 : 0;
    if (!on) { tar.tx = 0; tar.ty = 0; tar.mx = 50; tar.my = 50; }
    kick();
  }
  function aim(e) {
    touched = true;
    const r = art.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setTarget(px, py, true);
  }
  function rest() { setTarget(.5, .5, false); }
  function pointerUp(e) { if (e.pointerType === 'touch') rest(); }

  stage.addEventListener('pointerenter', aim);
  stage.addEventListener('pointerdown', aim);
  stage.addEventListener('pointermove', aim);
  stage.addEventListener('pointerleave', rest);
  stage.addEventListener('pointercancel', rest);
  stage.addEventListener('pointerup', pointerUp);

  const sweep = [[0.15, 0.2], [0.85, 0.35], [0.4, 0.85], null];
  sweep.forEach(function (pt, n) {
    timers.push(setTimeout(function () {
      if (touched || dead) return;
      if (pt) setTarget(pt[0], pt[1], true); else rest();
    }, 350 + n * 650));
  });

  return function cleanup() {
    dead = true;
    if (raf) cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    stage.removeEventListener('pointerenter', aim);
    stage.removeEventListener('pointerdown', aim);
    stage.removeEventListener('pointermove', aim);
    stage.removeEventListener('pointerleave', rest);
    stage.removeEventListener('pointercancel', rest);
    stage.removeEventListener('pointerup', pointerUp);
  };
}

// ---------- DỰNG 1 THẺ ----------
function efBuildCard(host, eff, fallbackImg) {
  host.innerHTML = '';
  const stage = document.createElement('div');
  stage.className = 'ef-stage';
  const art = document.createElement('div');
  art.className = 'ef-art ef-k-' + eff.kind;

  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.onload = function () {
    if (img.naturalWidth && img.naturalHeight) art.style.setProperty('--ar', img.naturalWidth + ' / ' + img.naturalHeight);
  };
  img.src = eff.image || fallbackImg || '';
  art.appendChild(img);

  (EF_LAYERS[eff.kind] || EF_LAYERS.gloss).forEach(function (name) {
    const d = document.createElement(name === 'ssr' ? 'canvas' : 'div');
    d.className = 'ef-fx ef-' + name;
    if (name === 'stamp') {
      if (!eff.frame) return;   // chưa có file khung thì bỏ lớp nhũ
      efApplyStamp(d, eff.frame);
    }
    if (name === 'ssr') d.__frame = eff.frame || '';
    art.appendChild(d);
  });

  if (eff.kind === 'foil') {
    const fo = efParseFoil(eff.color);
    Object.keys(fo.vars).forEach(function (k) { art.style.setProperty(k, fo.vars[k]); });
    if (fo.holo) art.classList.add('ef-holofoil');
  }

  stage.appendChild(art);
  host.appendChild(stage);

  const shardsEl = art.querySelector('.ef-shards');
  const ssrEl = art.querySelector('.ef-ssr');
  const extra = shardsEl ? efBuildShards(shardsEl) : (ssrEl ? efBuildSSR(ssrEl, ssrEl.__frame) : null);
  return efAttachTilt(stage, art, extra);
}

// ---------- CỬA SỔ XEM HIỆU ỨNG ----------
// Chỉ hiện thẻ, các nút chọn hạng (R / SR / SP) và nút Back (xem mặt sau thẻ)
const efViewer = { groups: [], idx: 0, side: 'front', cleanup: null, fallbackImg: '' };

function openEffectViewer() {
  const prod = productsData[currentSelectedProdIdx];
  const list = currentOptionEffects();
  if (!prod || !list.length) return;

  efViewer.groups = EF_RANK_ORDER
    .map(function (r) { return list.find(function (e) { return e.rank === r; }); })
    .filter(Boolean);
  efViewer.fallbackImg = (prod.images && prod.images[0]) || '';

  const tabs = document.getElementById('efRankTabs');
  if (efViewer.groups.length > 1) {
    tabs.innerHTML = efViewer.groups.map(function (g, i) {
      return '<button type="button" class="ef-tab" onclick="efShowRank(' + i + ')">' + g.rank + '</button>';
    }).join('');
    tabs.style.display = 'flex';
  } else {
    tabs.innerHTML = '';
    tabs.style.display = 'none';
  }

  efShowRank(0);
  openModal('effectModal');
}

function efShowRank(i) {
  efViewer.idx = i;
  efViewer.side = 'front';
  efRender(false);
}

function efToggleSide() {
  efViewer.side = efViewer.side === 'front' ? 'back' : 'front';
  efRender(true);
}

function efRender(animate) {
  const g = efViewer.groups[efViewer.idx];
  if (!g) return;
  const showBack = efViewer.side === 'back' && g.back && g.back.image;
  const eff = showBack ? { kind: g.back.kind || 'gloss', image: g.back.image, frame: '', color: '' } : g;
  const host = document.getElementById('efHost');

  function build() {
    if (efViewer.cleanup) efViewer.cleanup();
    efViewer.cleanup = efBuildCard(host, eff, efViewer.fallbackImg);
    if (animate && host.firstChild) host.firstChild.classList.add('ef-flipin');
  }
  if (animate && host.firstChild) {
    host.firstChild.classList.add('ef-flipout');
    setTimeout(build, 180);
  } else {
    build();
  }

  document.querySelectorAll('#efRankTabs .ef-tab').forEach(function (b, n) { b.classList.toggle('active', n === efViewer.idx); });
  const backBtn = document.getElementById('efBackBtn');
  const hasBack = !!(g.back && g.back.image);
  backBtn.style.display = hasBack ? '' : 'none';
  backBtn.textContent = t(showBack ? 'efFront' : 'efBack');
  backBtn.classList.toggle('active', !!showBack);
}

function closeEffectViewer() {
  if (efViewer.cleanup) { efViewer.cleanup(); efViewer.cleanup = null; }
  document.getElementById('efHost').innerHTML = '';
  closeModal('effectModal');
}
