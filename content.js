// ============================================================
//  NỘI DUNG + CẤU HÌNH WEB THEATRE OF TALES  (file duy nhất cần sửa)
//  - Sửa file này trên GitHub là web GitHub và web Apps Script đều đổi theo,
//    KHÔNG cần tạo phiên bản (deployment) mới bên Apps Script.
//  - Sau khi lưu (commit) khoảng 1-2 phút là khách thấy nội dung mới.
//  - Lưu ý: giữ đúng dấu phẩy, dấu ngoặc kép / nháy đơn. Nếu gõ sai, web tự đóng cửa hàng cho an toàn.
// ============================================================

// ------------------------------------------------------------
//  1. BẬT / TẮT CỬA HÀNG VÀ THỜI GIAN
// ------------------------------------------------------------
var SITE_CONFIG = {

  // Link Web App Apps Script (kết thúc bằng /exec). Chỉ web trên GitHub dùng.
  API_URL: "https://script.google.com/macros/s/AKfycbwuVELtAL3DX-Nh42mWUHWyoFKBs2GOzgYB6eR9dhScw-Eqp_w0vA340JRLuoxh0_S8/exec",

  // ---------- CHẾ ĐỘ ORDER (pre-order) ----------
  // true => hiện thời gian order, nút tra cứu đơn hàng và flow mua hàng của Order
  ORDER_OPEN: false,
  ORDER_PERIOD: "07/10/2026 - 20/10/2026",   // thời gian pre-order hiển thị ở thanh bên
  ORDER_MIN_AMOUNT: 100000,                  // giá trị đơn tối thiểu (VNĐ)

  // ---------- CHẾ ĐỘ KEEP FES ----------
  // true => hiện thời gian nhận keep và flow mua hàng của Keep fes
  KEEP_OPEN: false,
  KEEP_PERIOD: "",                           // thời gian nhận keep ("" = hiện "Đang cập nhật")
  KEEP_PICKUP_DATES: ["Cofi Day 1", "Cofi Day 2"],   // các ngày pick up khách được chọn

  // Khi cả ORDER_OPEN và KEEP_OPEN đều false (đóng cửa):
  // true => vẫn hiện nút Tra cứu đơn hàng cho khách đã đặt trước đó
  SHOW_TRACKING_WHEN_CLOSED: false
};
// Chỉ bật MỘT chế độ tại một thời điểm. Lỡ bật cả hai thì web ưu tiên Order.

// ------------------------------------------------------------
//  2. NỘI DUNG CHỮ HIỂN THỊ (vi = tiếng Việt, en = tiếng Anh)
//  Có thể dùng thẻ HTML đơn giản như <b>đậm</b>, <strong>, <br>.
//  Muốn sửa chữ khác chưa có ở đây: thêm đúng tên khoá vào cả vi và en.
// ------------------------------------------------------------
var SITE_TEXT = {
  vi: {
    // --- THANH BÊN (SIDEBAR) ---
    preorderTitle: 'Thời gian pre-order',
    keepTitle: 'Thời gian nhận keep',
    sidebarNote: '<strong>Lưu ý:</strong> Tụi mình chỉ giải quyết khiếu nại khi có video unbox không cắt ghép, nên các bạn hãy quay video khi nhận hàng nhé!',
    sidebarNoteKeep: '<strong>Lưu ý:</strong> Tụi mình chỉ giải quyết việc thiếu hàng khi bạn kiểm đếm ngay tại quầy, nên các bạn hãy kiểm tra kĩ số lượng trước khi rời đi nha!',
    sidebarText: 'Nếu có thắc mắc gì, hãy nhắn tụi mình qua các kênh social dưới đây để được giải đáp sớm nhất nha!',
    fesBtn: 'Lịch fes tham gia',

    // --- KHI CỬA HÀNG ĐÓNG ---
    closed: 'Tụi mình đang tạm nghỉ rồi. Bạn hãy quay lại sau nha!',
    displayOnly: 'Hàng trưng bày chưa bán',

    // --- GIỎ HÀNG VÀ QUY ĐỊNH ĐƠN ({min} = số tiền tối thiểu ở trên) ---
    cartTitle: 'Giỏ hàng của bạn',
    shipTitle: 'Thông tin giao hàng',
    pickupTitle: 'Thông tin nhận hàng',
    min100: 'Đơn hàng của bạn phải có giá trị tối thiểu {min}',

    // --- MÀN HÌNH THANH TOÁN / CHỌN HÌNH THỨC THANH TOÁN ---
    payTitle: 'Thanh toán để hoàn thành đơn',
    payTitleKeep: 'Mã QR Thanh Toán',
    scanQr: 'Quét mã QR bên dưới để chuyển khoản:',
    paidConfirm: 'Xác nhận đã thanh toán',
    paidConfirmKeep: 'Xác nhận đã chuyển khoản',
    payMethodTitle: 'Phương thức thanh toán',
    payMethodHint: 'Vui lòng chọn hình thức thanh toán bạn muốn sử dụng:',
    payAtFes: 'Thanh toán tại fes',
    payTransfer: 'Chuyển khoản luôn',
    pendingHint: 'Đã chuyển khoản xong? Hãy quay lại đây bấm xác nhận. Nếu lỡ thoát trang, đơn vẫn được giữ lại trên máy này.',

    // --- SAU KHI BẤM XÁC NHẬN THANH TOÁN (đơn Order) ---
    orderSuccess: 'Đặt hàng thành công!',
    paySuccess1: 'Đơn hàng đang được xác nhận thanh toán. Bạn sẽ nhận email thông báo trong vòng 1-2 ngày (*ᴗ͈ˬᴗ͈)ꕤ*.ﾟ',
    paySuccess2: 'Nếu có gì thắc mắc, hãy nhắn tin qua fanpage <b>Theatre of Tales</b> để tụi mình hỗ trợ nhé ദ്ദി(｡•̀ ,&lt;)~✩‧₊',
    seeYou: 'Hẹn gặp lại',

    // --- VÉ SAU KHI ĐẶT (đơn Keep) ---
    ticketPickupName: 'Tên Pickup: ',
    ticketPickupDate: ' | Ngày nhận keep: ',
    ticketTotal: 'TỔNG GIÁ',
    ticketFooter: 'Cảm ơn bạn đã ủng hộ tụi mình! Hãy lưu lại ảnh này trong trường hợp bạn cần ghi nhớ đơn hàng của bản thân nha! Hẹn gặp lại bạn tại Fes!',
    ticketPayFes: 'Trả tại Fes',
    ticketPayTransfer: 'Chuyển khoản trước',
    ticketSave: 'Lưu vé về máy',

    // --- TRA CỨU ĐƠN HÀNG ---
    trackBtn: 'Tra cứu đơn hàng',
    trackTitle: 'Tra cứu vận đơn',
    trackHint: 'Nhập mã đơn hàng để kiểm tra:',
    trackPh: 'Ví dụ: TOT2608031234'
  },
  en: {
    // --- THANH BÊN (SIDEBAR) ---
    preorderTitle: 'Pre-order period',
    keepTitle: 'Pickup Pre-order Period',
    sidebarNote: '<strong>Note:</strong> We only handle complaints when there is an uncut unboxing video, so please record a video when you receive your order!',
    sidebarNoteKeep: '<strong>Note:</strong> We can only address missing items if you count them right at the booth, so please check the quantity carefully before you leave!',
    sidebarText: 'If you have any questions, message us on the social channels below and we will get back to you as soon as we can!',
    fesBtn: 'Event schedule',

    // --- KHI CỬA HÀNG ĐÓNG ---
    closed: 'We are taking a short break. Please come back later!',
    displayOnly: 'Display item, not for sale',

    // --- GIỎ HÀNG VÀ QUY ĐỊNH ĐƠN ({min} = số tiền tối thiểu ở trên) ---
    cartTitle: 'Your cart',
    shipTitle: 'Shipping information',
    pickupTitle: 'Pickup Information',
    min100: 'Your order must be at least {min}',

    // --- MÀN HÌNH THANH TOÁN / CHỌN HÌNH THỨC THANH TOÁN ---
    payTitle: 'Pay to complete your order',
    payTitleKeep: 'Payment QR Code',
    scanQr: 'Scan the QR code below to make a bank transfer:',
    paidConfirm: 'Confirm payment made',
    paidConfirmKeep: 'Confirm Transfer',
    payMethodTitle: 'Payment Method',
    payMethodHint: 'Please select your preferred payment method:',
    payAtFes: 'Pay at Event',
    payTransfer: 'Bank Transfer',
    pendingHint: 'Already paid? Come back here and tap confirm. If you leave the page, your order is kept on this device.',

    // --- SAU KHI BẤM XÁC NHẬN THANH TOÁN (đơn Order) ---
    orderSuccess: 'Order placed successfully!',
    paySuccess1: 'Your payment is being verified. You will receive a confirmation email within 1-2 days (*ᴗ͈ˬᴗ͈)ꕤ*.ﾟ',
    paySuccess2: 'If you have any questions, message our <b>Theatre of Tales</b> fanpage and we will be happy to help ദ്ദി(｡•̀ ,&lt;)~✩‧₊',
    seeYou: 'See you again',

    // --- VÉ SAU KHI ĐẶT (đơn Keep) ---
    ticketPickupName: 'Pickup Name: ',
    ticketPickupDate: ' | Pickup Date: ',
    ticketTotal: 'TOTAL',
    ticketFooter: 'Thank you for supporting us! Please save this image in case you need to remember your order! See you at the Fes!',
    ticketPayFes: 'Pay at Fes',
    ticketPayTransfer: 'Bank Transfer',
    ticketSave: 'Save Ticket',

    // --- TRA CỨU ĐƠN HÀNG ---
    trackBtn: 'Track order',
    trackTitle: 'Track your order',
    trackHint: 'Enter your order code to check:',
    trackPh: 'e.g. TOT2608031234'
  }
};
