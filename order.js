// ============================================================
//  ORDER

extendI18N({
  vi: {
    search: 'Tìm kiếm',
    phPhone: 'Số điện thoại (*)',
    phName: 'Họ và tên người nhận (*)',
    phAddr: 'Địa chỉ giao hàng (*)',
    phFb: 'Link Facebook (*)',
    orderCode: 'Mã đơn:',
    confirmOrder: 'Xác nhận đơn Hàng',
    errPhone: 'Số điện thoại không hợp lệ (10 số)!',
    errName: 'Vui lòng nhập Họ tên!',
    errEmail: 'Email không đúng định dạng!',
    errAddr: 'Vui lòng nhập Địa chỉ!',
    errFb: 'Vui lòng nhập Link Facebook!',
    enterCode: 'Vui lòng nhập mã đơn hàng!',
    noOrderId: 'Server không trả về mã đơn hàng.',
    waiting: 'Chờ tụi mình xíu nha...'
  },
  en: {
    search: 'Search',
    phPhone: 'Phone number (*)',
    phName: 'Recipient full name (*)',
    phAddr: 'Shipping address (*)',
    phFb: 'Facebook link (*)',
    orderCode: 'Order code:',
    confirmOrder: 'Confirm order',
    errPhone: 'Invalid phone number (10 digits)!',
    errName: 'Please enter your full name!',
    errEmail: 'Invalid email address!',
    errAddr: 'Please enter your address!',
    errFb: 'Please enter your Facebook link!',
    enterCode: 'Please enter an order code!',
    noOrderId: 'The server did not return an order code.',
    waiting: 'Just a moment...'
  }
});

// ---------- CHỐT ĐƠN ----------
async function submitOrderPO() {
  clearErrors();

  const totalCartAmount = cartTotal();
  if (totalCartAmount < (SITE_CONFIG.ORDER_MIN_AMOUNT || 0)) return showToast(t('min100', { min: money(SITE_CONFIG.ORDER_MIN_AMOUNT) }));

  const p = document.getElementById('custPhone').value.trim(), n = document.getElementById('custName').value.trim();
  const em = document.getElementById('custEmail').value.trim(), a = document.getElementById('custAddress').value.trim();
  const fb = document.getElementById('custFb').value.trim(), note = document.getElementById('custNote').value.trim();

  let valid = true;
  if (!p || !/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(p)) { showError('custPhone', 'errPhone', t('errPhone')); valid = false; }
  if (!n) { showError('custName', 'errName', t('errName')); valid = false; }
  if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { showError('custEmail', 'errEmail', t('errEmail')); valid = false; }
  if (!a) { showError('custAddress', 'errAddress', t('errAddr')); valid = false; }
  if (!fb) { showError('custFb', 'errFb', t('errFb')); valid = false; }

  if (!valid) return showToast(t('fillAll'));

  const cInfo = { phone: p, name: n, email: em, address: a, facebook: fb, note: note };
  const btn = document.getElementById('btnSubmitOrder');
  btn.disabled = true; btn.innerText = t('processing');

  currentTempOrder.customerInfo = cInfo; currentTempOrder.cartItems = cart;

  try {
    const res = await callApi('createOrderTemp', { customerInfo: cInfo, cartItems: cart });
    if (!res || !res.orderId) throw new Error(t('noOrderId'));
    btn.disabled = false; btn.innerText = t('confirmOrder');
    currentTempOrder.orderId = res.orderId; currentTempOrder.totalAmount = res.totalAmount;
    showQrModal(res);
  } catch (err) {
    btn.disabled = false; btn.innerText = t('confirmOrder');
    showToast(t('error') + ': ' + err.message);
  }
}

// ---------- XÁC NHẬN ĐÃ CHUYỂN KHOẢN ----------
async function confirmPaymentPO() {
  const btn = document.getElementById('btnPaidConfirm');
  btn.disabled = true; btn.innerText = t('confirming');
  try {
    await callApi('confirmOrderPO', {
      customerInfo: currentTempOrder.customerInfo,
      cartItems: currentTempOrder.cartItems,
      orderId: currentTempOrder.orderId,
      totalAmount: currentTempOrder.totalAmount
    });
    clearPendingOrder();
    document.getElementById('qrStep1').style.display = 'none';
    document.getElementById('qrStep2').style.display = 'block';
    if (MODE !== 'order') showToast(t('orderSuccess'));
    cart = [];
    updateCartBadge();
    btn.disabled = false;
    btn.innerText = t('paidConfirm');
  } catch (err) {
    alert(t('error') + ': ' + err.message);
    btn.disabled = false;
    btn.innerText = t('paidConfirm');
  }
}

// ---------- TRA CỨU ĐƠN HÀNG ----------
async function trackOrder() {
  const code = document.getElementById('trackInput').value.trim();
  const res = document.getElementById('trackResult');
  if (!code) return res.innerHTML = `<p style='color:red; font-size:13px;'>${t('enterCode')}</p>`;

  res.innerHTML = `<p style='text-align:center; color:#555;'>${t('waiting')}</p>`;
  try {
    const data = await callApi('trackOrderCode', { orderId: code, lang: currentLang });
    res.innerHTML = data.html;
  } catch (err) {
    res.innerHTML = `<p style='color:red; text-align:center;'>${t('connError')}</p>`;
  }
}

function closeReceiptPopup() {
  const popup = document.getElementById('receiptPopupOverlay');
  if (popup) popup.remove();
}
