/**
 * Nhận đăng ký từ landing page Gamuda Central Park và ghi vào Google Sheet.
 * Dán toàn bộ file này vào Extensions > Apps Script của Google Sheet CRM.
 */
const SHEET_NAME = 'Leads';
const NOTIFY_EMAIL = '';   // Điền email nhận thông báo lead mới, để trống nếu không cần

const HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Loại căn', 'Phương án thanh toán',
  'Thời gian liên hệ', 'Ghi chú', 'Nguồn', 'Vị trí form', 'Mức độ', 'Trạng thái', 'Sale phụ trách', 'Ghi chú chăm sóc'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function clean_(v) {
  // Chặn công thức bị chèn vào ô (dấu = + - @ ở đầu)
  v = String(v || '').slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const phone = String(p.phone || '').replace(/[^\d+]/g, '');
  if (!p.name || !/^(0|\+?84)\d{9}$/.test(phone)) {
    return ContentService.createTextOutput('invalid');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = getSheet_();
    // Trùng số điện thoại trong 24 giờ thì bỏ qua
    const last = Math.max(sh.getLastRow() - 1, 0);
    if (last) {
      const rows = sh.getRange(2, 1, last, 3).getValues();
      const dayAgo = Date.now() - 24 * 3600 * 1000;
      if (rows.some(r => String(r[2]).replace(/^'/, '') === phone && new Date(r[0]).getTime() > dayAgo)) {
        return ContentService.createTextOutput('duplicate');
      }
    }
    const hot = p.unit && p.unit !== 'Chưa chọn' && p.plan && p.plan !== 'Chưa chọn';
    sh.appendRow([new Date(), clean_(p.name), "'" + phone, clean_(p.unit), clean_(p.plan), clean_(p.time),
      clean_(p.note), clean_(p.source), clean_(p.page), hot ? 'Ấm' : 'Lạnh', 'Mới', '', '']);
  } finally {
    lock.releaseLock();
  }
  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'Lead mới Gamuda Central Park: ' + p.name,
      'Họ tên: ' + p.name + '\nSĐT: ' + phone + '\nLoại căn: ' + p.unit + '\nPhương án: ' + p.plan +
      '\nNguồn: ' + p.source + '\nGhi chú: ' + (p.note || ''));
  }
  return ContentService.createTextOutput('ok');
}
