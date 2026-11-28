/**
 * Nhận đăng ký từ landing page Gamuda Central Park và ghi vào Google Sheet CRM.
 * Dán toàn bộ file này vào Apps Script, lưu, rồi triển khai lại (phiên bản mới).
 */
const SPREADSHEET_ID = '1exJYIqQUllYx__MNFyzOwr1TJ_1ukbWk3HfRewTornM';
const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = '';   // Điền email nhận thông báo lead mới, để trống nếu không cần

const HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Loại căn', 'Phương án thanh toán',
  'Thời gian liên hệ', 'Ghi chú', 'Nguồn', 'Vị trí form', 'Mức độ', 'Trạng thái', 'Sale phụ trách', 'Ghi chú chăm sóc', 'Email'];

function getSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(v) {
  // Chặn công thức bị chèn vào ô (dấu = + - @ ở đầu)
  v = String(v || '').slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function saveLead_(p) {
  const phone = String(p.phone || '').replace(/[^\d+]/g, '');
  if (!p.name || !/^(0|\+?84)\d{9}$/.test(phone)) return 'invalid';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = getSheet_();
    // Trùng số điện thoại trong 24 giờ thì không ghi lại
    const last = Math.max(sh.getLastRow() - 1, 0);
    if (last) {
      const rows = sh.getRange(2, 1, last, 3).getValues();
      const dayAgo = Date.now() - 24 * 3600 * 1000;
      if (rows.some(r => String(r[2]).replace(/^'/, '') === phone && new Date(r[0]).getTime() > dayAgo)) {
        return 'duplicate';
      }
    }
    const hot = p.unit && p.unit !== 'Chưa chọn' && p.plan && p.plan !== 'Chưa chọn';
    sh.appendRow([new Date(), clean_(p.name), "'" + phone, clean_(p.unit), clean_(p.plan), clean_(p.time),
      clean_(p.note), clean_(p.source), clean_(p.page), hot ? 'Ấm' : 'Lạnh', 'Mới', '', '', clean_(p.email)]);
  } finally {
    lock.releaseLock();
  }
  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'Lead mới Gamuda Central Park: ' + p.name,
      'Họ tên: ' + p.name + '\nSĐT: ' + phone + '\nLoại căn: ' + p.unit + '\nPhương án: ' + p.plan +
      '\nNguồn: ' + p.source + '\nGhi chú: ' + (p.note || ''));
  }
  return 'ok';
}

function reply_(status, cb) {
  // Trả lời dạng JSONP để trang web biết chắc dữ liệu đã được ghi
  if (cb && /^[A-Za-z_$][\w$]*$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + JSON.stringify({status: status}) + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(JSON.stringify({status: status}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.name) return reply_('alive', p.callback);   // Mở URL trên trình duyệt để kiểm tra script đang chạy
  let status;
  try { status = saveLead_(p); } catch (err) { status = 'error: ' + err.message; }
  return reply_(status, p.callback);
}

function doPost(e) {
  let status;
  try { status = saveLead_((e && e.parameter) || {}); } catch (err) { status = 'error: ' + err.message; }
  return reply_(status, '');
}

/** Chạy hàm này một lần trong trình sửa Apps Script để cấp quyền và tạo dòng thử. */
function testGhiThu() {
  Logger.log(saveLead_({name: 'Dòng thử, xoá được', phone: '0900000000', unit: 'Chưa chọn', plan: 'Chưa chọn', source: 'test', page: 'Chạy thử trong Apps Script'}));
}
