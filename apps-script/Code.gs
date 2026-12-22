/**
 * Nhận kết quả từ game và cập nhật Sheet.
 *
 * Tab đầu tiên (giữ nguyên 2 cột):  A = MHS,  B = Tỷ lệ đúng (cộng dồn mọi lượt).
 * Tab "Lượt chơi": mỗi lượt một dòng (thời gian, MHS, chế độ, cấp độ, đúng, tổng, tỷ lệ, lượt thứ mấy).
 * Tab "Tiến bộ": mỗi học sinh một dòng, so lượt đầu với lượt gần nhất, kèm tổng kết ở cột G:H.
 * Số đúng/tổng cộng dồn và tỷ lệ lượt đầu được giữ trong Script Properties (không hiện ra Sheet).
 *
 * Cách dùng: dán file này vào Apps Script > Triển khai > Quản lý triển khai > sửa (bút chì)
 * > Phiên bản: Phiên bản mới > Triển khai. URL cũ vẫn dùng được.
 */
// Mã Sheet lấy từ link .../spreadsheets/d/<MÃ>/edit. Mở theo mã nên script gắn vào Sheet hay tạo riêng đều chạy.
const SPREADSHEET_ID = 'DAN_MA_SHEET_VAO_DAY';
const MAX_TOTAL_PER_REPORT = 300; // một lượt chơi không thể nhiều hơn thế; chặn dữ liệu rác
const MODES = ['thu-thach', 'nhat-rac'];
const LEVELS = ['easy', 'normal', 'hard'];
const LOG_TAB = 'L\u01b0\u1ee3t ch\u01a1i';
const PROGRESS_TAB = 'Ti\u1ebfn b\u1ed9';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // xếp hàng tối đa 30 giây khi nhiều lượt kết thúc cùng lúc
  try {
    const d = JSON.parse(e.postData.contents);
    const id = String(d.id || '').trim().toUpperCase();
    const correct = Math.floor(Number(d.correct));
    const total = Math.floor(Number(d.total));
    if (!/^[A-Z0-9]{4,20}$/.test(id) || !(correct >= 0) || !(total >= correct) || !(total > 0) || total > MAX_TOTAL_PER_REPORT) {
      return reply('bad request');
    }
    // Giá trị lạ (ví dụ từ bản game cũ) không làm hỏng báo cáo, chỉ ghi là "khác"/trống.
    const mode = MODES.indexOf(d.mode) >= 0 ? d.mode : 'khac';
    const level = LEVELS.indexOf(d.level) >= 0 ? d.level : '';

    const props = PropertiesService.getScriptProperties();
    // dạng lưu: "đúng,tổng,số lượt,tỷ lệ lượt đầu"; bản cũ chỉ có "đúng,tổng"
    const prev = (props.getProperty('s_' + id) || '0,0,0').split(',').map(Number);
    const playNo = (prev[2] || 0) + 1;
    const sumCorrect = prev[0] + correct;
    const sumTotal = prev[1] + total;
    const rate = correct / total;
    const firstRate = playNo === 1 || !isFinite(prev[3]) ? rate : prev[3];

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    // 1) tab chính: tỷ lệ đúng cộng dồn
    const main = ss.getSheets()[0];
    if (main.getLastRow() === 0) main.appendRow(['MHS', 'T\u1ef7 l\u1ec7 \u0111\u00fang']);
    upsert(main, id, [sumCorrect / sumTotal]);
    main.getRange(findRow(main, id), 2).setNumberFormat('0.0%');

    // 2) nhật ký từng lượt
    const log = tab(ss, LOG_TAB, ['Th\u1eddi gian', 'MHS', 'Ch\u1ebf \u0111\u1ed9', 'C\u1ea5p \u0111\u1ed9', '\u0110\u00fang', 'T\u1ed5ng', 'T\u1ef7 l\u1ec7', 'L\u01b0\u1ee3t th\u1ee9']);
    log.appendRow([new Date(), id, mode, level, correct, total, rate, playNo]);
    log.getRange(log.getLastRow(), 7).setNumberFormat('0.0%');

    // 3) tiến bộ: lượt đầu so với lượt gần nhất
    const prog = tab(ss, PROGRESS_TAB, ['MHS', 'L\u1ea7n \u0111\u1ea7u', 'G\u1ea7n nh\u1ea5t', 'S\u1ed1 l\u01b0\u1ee3t', 'Ch\u00eanh l\u1ec7ch']);
    upsert(prog, id, [firstRate, rate, playNo, rate - firstRate]);
    const row = findRow(prog, id);
    prog.getRange(row, 2, 1, 3).setNumberFormat('0.0%');
    prog.getRange(row, 4).setNumberFormat('0');
    prog.getRange(row, 5).setNumberFormat('+0.0%;-0.0%;0.0%');
    writeSummary(prog);

    // lưu số đếm sau cùng, để lỗi giữa chừng không làm lệch
    props.setProperty('s_' + id, [sumCorrect, sumTotal, playNo, firstRate].join(','));
    return reply('ok');
  } finally {
    lock.releaseLock();
  }
}

/** Lấy tab theo tên, tạo (ở cuối) kèm dòng tiêu đề nếu chưa có. */
function tab(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name, ss.getNumSheets());
    sh.appendRow(header);
  }
  return sh;
}

/** Số dòng (từ 1) của mã `id` ở cột A, hoặc 0 nếu chưa có. */
function findRow(sheet, id) {
  const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().map(String);
  return ids.indexOf(id) + 1;
}

/** Ghi `values` vào các cột từ B trở đi của dòng mang mã `id`; chưa có thì thêm dòng mới. */
function upsert(sheet, id, values) {
  let row = findRow(sheet, id);
  if (row === 0) {
    // chỉ nhìn cột A: phần tổng kết ở cột G:H cao hơn danh sách học sinh lúc còn ít người
    const colA = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
    let last = 0;
    colA.forEach((v, i) => { if (v[0] !== '') last = i + 1; });
    row = last + 1;
    sheet.getRange(row, 1).setValue(id);
  }
  sheet.getRange(row, 2, 1, values.length).setValues([values]);
}

/**
 * Tổng kết ở G1:H4 của tab Tiến bộ. Chỉ tính học sinh đã chơi từ 2 lượt để so sánh công bằng.
 * Tính bằng script thay vì công thức Sheet, để không phụ thuộc ngôn ngữ/định dạng của Sheet.
 */
function writeSummary(sheet) {
  const last = sheet.getLastRow();
  const rows = last > 1 ? sheet.getRange(2, 1, last - 1, 4).getValues() : [];
  let n = 0, sumFirst = 0, sumLast = 0;
  rows.forEach(function (r) {
    if (r[0] !== '' && Number(r[3]) >= 2) {
      n += 1;
      sumFirst += Number(r[1]);
      sumLast += Number(r[2]);
    }
  });
  sheet.getRange('G1:H4').setValues([
    ['T\u1ed5ng k\u1ebft', ''],
    ['TB l\u1ea7n \u0111\u1ea7u (HS ch\u01a1i t\u1eeb 2 l\u01b0\u1ee3t)', n ? sumFirst / n : ''],
    ['TB g\u1ea7n nh\u1ea5t (c\u00f9ng nh\u00f3m \u0111\u00f3)', n ? sumLast / n : ''],
    ['S\u1ed1 h\u1ecdc sinh ch\u01a1i t\u1eeb 2 l\u01b0\u1ee3t', n],
  ]);
  sheet.getRange('H2:H3').setNumberFormat('0.0%');
}

function reply(text) {
  return ContentService.createTextOutput(text);
}
