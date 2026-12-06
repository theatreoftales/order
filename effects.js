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

const EF_RANK_ORDER = ['R', 'SR', 'SP'];
const EF_HOLO = 0.85;   // độ mạnh holo (0 - 1)

// ---------- LẤY HIỆU ỨNG CỦA LỰA CHỌN ĐANG CHỌN ----------
function currentOptionEffects() {
  if (currentSelectedProdIdx === null) return [];
  const prod = productsData[currentSelectedProdIdx];
  if (!prod) return [];
  const opt = defaultOptions(prod)[selectedOptionIndex];
  return (opt && opt.effects) || [];
}

// Hiện nút "Xem hiệu ứng" cạnh giá nếu lựa chọn này có trong bảng Hiệu Ứng
function updateEffectButton() {
  const btn = document.getElementById('btnSeeEffect');
  if (btn) btn.style.display = currentOptionEffects().length ? '' : 'none';
}

// ---------- MÀU NHŨ ----------
// Cột Hạng: "SR - #FFAA00" hoặc "SR - bạc" (backend đã bỏ dấu tiếng Việt)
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
// Từ 1 màu gốc sinh ra 4 sắc độ để tạo dải ánh kim loại.
// color có thể là "#FFAA00", "bac", hoặc "holo bac" / "holo vang" (khung bạc/vàng có ánh holo).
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
  stripe: ['stripe', 'glare'],                         // R - Holo sọc
  foil:   ['stripe', 'glare', 'stamp'],                // SR: holo sọc + dập nhũ
  snow:   ['flake', 'flake2', 'glare'],                // SP - Hoa tuyết
  mirror: ['shards', 'glare']                          // SP - Gương vỡ
};

// Lớp nhũ: hình dạng lấy từ kênh trong suốt của PNG (mask), màu kim loại do web tô.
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
    // Máy chủ ảnh không cho phép dùng làm mask: hiện PNG nguyên bản thay thế
    el.classList.add('ef-stamp-plain', 'ef-ready');
    el.style.backgroundImage = 'url("' + url + '")';
  };
  probe.src = url;
}

// ---------- GƯƠNG VỠ: nhiều tam giác nhỏ, mỗi mảnh là dải gradient 7 màu ----------
const EF_SPECTRUM = ['#ff3b3b', '#ff9a1f', '#ffee3a', '#35ff6b', '#2fe6ff', '#3a64ff', '#a043ff'];

function efBuildShards(host) {
  let seed = 31;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  // 12 dải gradient 7 màu dùng chung (mỗi mảnh dùng 1 dải, hướng và pha màu khác nhau)
  const G = [];
  for (let g = 0; g < 12; g++) G.push({ ang: rnd() * Math.PI * 2, phase: rnd(), len: 0.55 + rnd() * 0.5 });
  let defs = '<defs>';
  G.forEach(function (g, n) {
    defs += '<linearGradient id="efg' + n + '" spreadMethod="repeat">' + EF_SPECTRUM.map(function (c, k) {
      return '<stop offset="' + (k / 6).toFixed(3) + '" stop-color="' + c + '"/>';
    }).join('') + '</linearGradient>';
  });
  defs += '</defs>';

  // lưới lệch ngẫu nhiên, chia thành tam giác; bỏ trống một phần để có nền tối xen kẽ
  const C = 12, R = 19, P = [];
  let i, j;
  for (j = 0; j <= R; j++) {
    P[j] = [];
    for (i = 0; i <= C; i++) {
      const eX = (i === 0 || i === C), eY = (j === 0 || j === R);
      P[j][i] = [
        i * 100 / C + (eX ? 0 : (rnd() - 0.5) * (100 / C) * 1.15),
        j * 100 / R + (eY ? 0 : (rnd() - 0.5) * (100 / R) * 1.15)
      ];
    }
  }
  const F = [];
  for (j = 0; j < R; j++) {
    for (i = 0; i < C; i++) {
      const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
      const tris = rnd() > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      tris.forEach(function (t) {
        if (rnd() < 0.3) return;
        F.push({ pts: t, dx: rnd() * 2 - 1, dy: rnd() * 2 - 1, g: Math.floor(rnd() * G.length) });
      });
    }
  }

  host.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + defs + F.map(function (f) {
    return '<polygon points="' + f.pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="url(#efg' + f.g + ')" fill-opacity="0"/>';
  }).join('') + '</svg>';

  const polys = host.querySelectorAll('polygon');
  const grads = [];
  G.forEach(function (_, n) { grads.push(host.querySelector('#efg' + n)); });

  return function (c) {
    // dải màu trong mỗi mảnh trượt theo góc nghiêng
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
    // mỗi mảnh chỉ sáng ở một vùng góc nghiêng
    for (let k = 0; k < polys.length; k++) {
      const f = F[k], dx = c.tx - f.dx, dy = c.ty - f.dy;
      const m = Math.exp(-(dx * dx + dy * dy) * 4.2);
      polys[k].setAttribute('fill-opacity', (EF_HOLO * (0.08 + c.o * 1.0 * m)).toFixed(3));
    }
  };
}

// ---------- NGHIÊNG THEO CON TRỎ (nội suy cho mượt) ----------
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

  // Tự lướt nhẹ khi vừa mở để khách thấy hiệu ứng ngay (dừng khi khách bắt đầu chạm/rê)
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
    const d = document.createElement('div');
    d.className = 'ef-fx ef-' + name;
    if (name === 'stamp') {
      if (!eff.frame) return;   // chưa có file khung thì bỏ lớp nhũ
      efApplyStamp(d, eff.frame);
    }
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
  return efAttachTilt(stage, art, shardsEl ? efBuildShards(shardsEl) : null);
}

// ---------- CỬA SỔ XEM HIỆU ỨNG ----------
// Chỉ hiện thẻ, các nút chọn hạng (R / SR / SP) và nút Back (xem mặt sau thẻ)
const efViewer = { groups: [], idx: 0, side: 'front', cleanup: null, fallbackImg: '' };

function openEffectViewer() {
  const prod = productsData[currentSelectedProdIdx];
  const list = currentOptionEffects();
  if (!prod || !list.length) return;

  // mỗi hạng (R / SR / SP) lấy 1 dòng, xếp theo thứ tự R, SR, SP
  efViewer.groups = EF_RANK_ORDER
    .map(function (r) { return list.find(function (e) { return e.rank === r; }); })
    .filter(Boolean);
  efViewer.fallbackImg = (prod.images && prod.images[0]) || '';

  // chỉ hiện nút chọn hạng khi lựa chọn có nhiều hơn 1 hạng (chỉ ghi R, SR, SP)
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

// Lật giữa mặt trước và mặt sau của thẻ
function efToggleSide() {
  efViewer.side = efViewer.side === 'front' ? 'back' : 'front';
  efRender(true);
}

function efRender(animate) {
  const g = efViewer.groups[efViewer.idx];
  if (!g) return;
  const showBack = efViewer.side === 'back' && g.back && g.back.image;
  // mặt sau không có khung dập nhũ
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

  // cập nhật các nút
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
