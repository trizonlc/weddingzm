/**
 * Private Wedding Guest Wishes receiver.
 * Deploy as a Web App, execute as the spreadsheet owner.
 * Keep the destination spreadsheet private; do not publish its contents.
 */
const SHEET_NAME = 'Guest Wishes';
const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 1500;

function doPost(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const name = String(params.guestName || '').trim();
    const message = String(params.wishMessage || '').trim();
    const honeypot = String(params.website || '').trim();

    // Quietly accept automated submissions without storing them.
    if (honeypot) return output_('ok');
    if (!name || !message || name.length > MAX_NAME_LENGTH || message.length > MAX_MESSAGE_LENGTH) {
      return output_('invalid');
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      let sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) {
        sheet = ss.insertSheet(SHEET_NAME);
        sheet.appendRow(['Received At', 'Guest Name', 'Wish Message']);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, 3).setFontWeight('bold');
        sheet.setColumnWidth(1, 170);
        sheet.setColumnWidth(2, 180);
        sheet.setColumnWidth(3, 520);
        sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
        sheet.getRange('C:C').setWrap(true);
      }
      // Store user input as plain text (avoid interpreting leading = as a formula).
      sheet.appendRow([new Date(), safeCell_(name), safeCell_(message)]);
    } finally {
      lock.releaseLock();
    }
    return output_('ok');
  } catch (err) {
    console.error(err);
    return output_('error');
  }
}

function safeCell_(value) {
  return /^[=+@\-]/.test(value) ? "'" + value : value;
}

function output_(status) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: status }))
    .setMimeType(ContentService.MimeType.JSON);
}
