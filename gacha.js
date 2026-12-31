// ============================================================
//  GACHA — TẶNG CARD KHI MUA GACHA
// ============================================================

function gachaCfg() { return (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.GACHA_BONUS) || null; }

function gachaEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// ---------- NHẬN DIỆN GACHA ----------
function gachaProductOk(name) {
  const c = gachaCfg();
  return !!c && String(name || '').toLowerCase().indexOf(String(c.PRODUCT_KEYWORD || '').toLowerCase()) > -1;
}
function isGachaOption(prodName, optName) {
  const c = gachaCfg();
  return !!c && gachaProductOk(prodName) && String(optName || '').toLowerCase().indexOf(String(c.OPTION || '').toLowerCase()) > -1;
}
function isGachaItem(item) { return !!item && isGachaOption(item.name, item.option); }

function gachaNeed(item) {
  const c = gachaCfg();
  if (!c || !isGachaItem(item)) return 0;
  return Math.floor((Number(item.quantity) || 0) / (c.PER || 10)) * (c.GIVE || 1);
}
function gachaPicked(item) {
  let s = 0;
  const b = item.bonus || {};
  for (const k in b) s += b[k];
  return s;
}

function gachaText(item) {
  const b = item.bonus || {};
  const keys = Object.keys(b).filter(function (k) { return b[k] > 0; });
  keys.sort(function (a, c) { return b[c] - b[a] || a.localeCompare(c); });
  return keys.length ? '(' + keys.map(function (k) { return b[k] + ' ' + k; }).join(', ') + ')' : '';
}
function gachaSyncText(item) { item.bonusText = gachaPicked(item) > 0 ? gachaText(item) : ''; }

function gachaTrim(item) {
  const n = gachaNeed(item);
  item.bonus = item.bonus || {};
  while (gachaPicked(item) > n) {
    const ks = Object.keys(item.bonus).filter(function (k) { return item.bonus[k] > 0; });
    const k = ks[ks.length - 1];
    item.bonus[k]--;
    if (!item.bonus[k]) delete item.bonus[k];
  }
}

// ---------- CHÚ THÍCH Ở TRANG SẢN PHẨM ----------
function gachaUpdateHint() {
  const el = document.getElementById('gachaHint');
  if (!el) return;
  const prod = productsData[currentSelectedProdIdx];
  const opt = prod ? defaultOptions(prod)[selectedOptionIndex] : null;
  const show = IS_STORE_OPEN && !!opt && isGachaOption(prod.name, opt.optionName);
  el.textContent = show ? t('gachaHint') : '';
  el.classList.toggle('show', show);
}

// ---------- GẮN VÀO GIỎ HÀNG ----------
function gachaAfterChange(item) {
  if (!isGachaItem(item)) return;
  gachaTrim(item);
  gachaSyncText(item);
  const idx = cart.indexOf(item);
  if (idx > -1 && gachaNeed(item) > gachaPicked(item)) openBonusPicker(idx);
}

function gachaCartHtml(item, idx) {
  const n = gachaNeed(item);
  if (!n) return '';
  const p = gachaPicked(item), done = p >= n;
  return '<div class="bonus-box ' + (done ? 'done' : 'need') + '"><span class="bonus-st">' +
    t(done ? 'bonusCartDone' : 'bonusCartNeed', { n: n, p: p }) + '</span> ' +
    '<button type="button" class="bonus-link" onclick="openBonusPicker(' + idx + ')">' + t(done ? 'bonusEdit' : 'bonusPick') + '</button>' +
    (p > 0 ? '<div class="bonus-note">' + gachaEsc(item.quantity + ' ' + item.option + ' ' + gachaText(item)) + '</div>' : '') + '</div>';
}

function gachaValidateCart() {
  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    if (!isGachaItem(item)) continue;
    gachaTrim(item);
    if (gachaNeed(item) > gachaPicked(item)) {
      showToast(t('bonusIncomplete'));
      openBonusPicker(i);
      return false;
    }
    gachaSyncText(item);
  }
  return true;
}

// ---------- BẢNG CHỌN CARD TẶNG KÈM ----------
const bp = { idx: -1, ci: -1, r: 'R', q: 1, cards: [], prod: null };

function gachaCards(item) {
  const prod = productsData.find(function (p) { return p.name === item.name; });
  const cards = [];
  ((prod && prod.bonusCards) || []).forEach(function (c) {
    const hasR = c.effects.some(function (e) { return e.rank === 'R'; });
    const hasSP = c.effects.some(function (e) { return e.rank === 'SP'; });
    if (hasR || hasSP) cards.push({ name: c.name, effects: c.effects, r: hasR, sp: hasSP, gacha: false });
  });
  cards.push({ name: item.option, effects: [], r: false, sp: false, gacha: true });
  bp.prod = prod || null;
  return cards;
}

function openBonusPicker(idx) {
  const item = cart[idx];
  if (!item) return;
  bp.idx = idx; bp.ci = -1; bp.r = 'R'; bp.q = 1;
  bp.cards = gachaCards(item);
  drawBonusPicker();
  openModal('bonusModal');
}

function drawBonusPicker() {
  const item = cart[bp.idx];
  if (!item) return;
  const n = gachaNeed(item), p = gachaPicked(item), rem = n - p;
  const card = bp.cards[bp.ci];

  if (card && !card.gacha) {
    if (bp.r === 'SP' && !card.sp) bp.r = 'R';
    if (bp.r === 'R' && !card.r) bp.r = 'SP';
  }
  bp.q = Math.min(Math.max(1, bp.q), Math.max(1, rem));

  const left = rem > 0 ? t('bonusLeft', { n: rem }) : t('bonusDone');
  document.getElementById('bpTitle').textContent = t('bonusTitle', { left: left });
  document.getElementById('bpBar').style.width = (n ? p / n * 100 : 0) + '%';

  document.getElementById('bpChars').innerHTML = bp.cards.map(function (c, i) {
    return '<button type="button" class="option-pill-btn' + (bp.ci === i ? ' active' : '') + '" data-ci="' + i + '"' + (rem <= 0 ? ' disabled' : '') + '>' + gachaEsc(c.gacha ? optLabel(c.name) : c.name) + '</button>';
  }).join('');

  document.getElementById('bpRanks').innerHTML = ['R', 'SP'].map(function (r) {
    const off = rem <= 0 || (card && (card.gacha || (r === 'R' && !card.r) || (r === 'SP' && !card.sp)));
    return '<button type="button" class="option-pill-btn' + (bp.r === r && !(card && card.gacha) ? ' active' : '') + '" data-r="' + r + '"' + (off ? ' disabled' : '') + '>' + r + '</button>';
  }).join('');

  const see = document.getElementById('bpSee');
  see.style.display = (card && card.effects.length) ? '' : 'none';

  document.getElementById('bpQty').value = bp.q;
  document.getElementById('bpMinus').disabled = rem <= 0 || bp.q <= 1;
  document.getElementById('bpPlus').disabled = rem <= 0 || bp.q >= rem;
  document.getElementById('bpAdd').disabled = !card || rem <= 0;

  const keys = Object.keys(item.bonus || {});
  document.getElementById('bpList').innerHTML = keys.length ? keys.map(function (k) {
    return '<span class="bp-chip">' + item.bonus[k] + ' ' + gachaEsc(k) + '<button type="button" data-rm="' + gachaEsc(k) + '" aria-label="Remove">✕</button></span>';
  }).join('') : '<span class="bp-none">' + t('bonusNone') + '</span>';

  document.getElementById('bpOk').disabled = rem !== 0;
}

function bpAddCard() {
  const item = cart[bp.idx], card = bp.cards[bp.ci];
  if (!item || !card) return;
  const key = card.gacha ? card.name : card.name + (bp.r === 'SP' ? ' SP' : '');
  item.bonus = item.bonus || {};
  item.bonus[key] = (item.bonus[key] || 0) + bp.q;
  bp.q = 1;
  gachaSyncText(item);
  drawBonusPicker();
}

function bpSeeEffect() {
  const card = bp.cards[bp.ci];
  if (card && card.effects.length) openEffectViewer(card.effects, bp.r, bp.prod);
}

function closeBonusPicker(confirmed) {
  closeModal('bonusModal');
  renderCart();
  const item = cart[bp.idx];
  if (confirmed) showToast(t('bonusSaved'));
  else if (item && gachaPicked(item) < gachaNeed(item)) showToast(t('bonusIncomplete'));
}

modeInitHooks.push(function initGachaPicker() {
  const q = function (id) { return document.getElementById(id); };
  if (!q('bpChars')) return;
  q('bpChars').addEventListener('click', function (e) {
    const b = e.target.closest('[data-ci]'); if (!b) return;
    const i = +b.getAttribute('data-ci');
    bp.ci = (bp.ci === i) ? -1 : i;
    drawBonusPicker();
  });
  q('bpRanks').addEventListener('click', function (e) {
    const b = e.target.closest('[data-r]'); if (!b || b.disabled) return;
    bp.r = b.getAttribute('data-r'); drawBonusPicker();
  });
  q('bpMinus').addEventListener('click', function () { bp.q--; drawBonusPicker(); });
  q('bpPlus').addEventListener('click', function () { bp.q++; drawBonusPicker(); });
  q('bpAdd').addEventListener('click', bpAddCard);
  q('bpSee').addEventListener('click', bpSeeEffect);
  q('bpList').addEventListener('click', function (e) {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const item = cart[bp.idx]; if (!item) return;
    delete item.bonus[b.getAttribute('data-rm')];
    gachaSyncText(item); drawBonusPicker();
  });
  q('bpOk').addEventListener('click', function () { closeBonusPicker(true); });
  q('bonusModal').addEventListener('click', function (e) { if (e.target === this) closeBonusPicker(false); });
});

modeInitHooks.push(function checkGachaConfig() {
  if (!gachaCfg()) console.warn('[TOT] Chưa có GACHA_BONUS trong content.js nên tính năng tặng card đang tắt.');
});
