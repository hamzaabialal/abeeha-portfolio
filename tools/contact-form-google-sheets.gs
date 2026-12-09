/**
 * Contact form -> Google Sheet
 *
 * Saves every message sent from the portfolio's Contact page as a new row.
 *
 * Setup (once):
 * 1. Open the Google Sheet that should receive the messages.
 * 2. Extensions > Apps Script. Delete what is there and paste this file.
 * 3. Save. Click Deploy > New deployment > type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy and allow the permissions Google asks for.
 * 4. Copy the "Web app URL" (it ends in /exec) and put it in
 *    assets/portfolio-content.js -> "contactForm" -> "endpoint".
 *
 * After editing this script later, use Deploy > Manage deployments > Edit >
 * Version: New version, so the same URL keeps working.
 */

var SHEET_NAME = "Contact Form";
// Optional: an address that gets an email for every new message ("" = off).
var NOTIFY_EMAIL = "";

function doPost(e) {
  var p = (e && e.parameter) || {};
  // Hidden field that people never fill in; bots do.
  if (p.website) return json({ ok: true });

  var name = clean(p.name, 200);
  var email = clean(p.email, 200);
  var service = clean(p.service, 200);
  var message = clean(p.message, 5000);
  if (!name || !email || !message) return json({ ok: false, error: "missing fields" });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Date", "Name", "Email", "Service", "Message", "Page"]);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), name, email, service, message, clean(p.page, 500)]);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: "Portfolio enquiry: " + (service || "New message") + " from " + name,
      body: "Name: " + name + "\nEmail: " + email + "\nService: " + service + "\n\n" + message
    });
  }
  return json({ ok: true });
}

// Shows a short message when the web app URL is opened in a browser.
function doGet() {
  return json({ ok: true, info: "Contact form endpoint. Send messages with POST." });
}

// Trim, limit the length and stop text from being read as a formula.
function clean(value, max) {
  var v = String(value == null ? "" : value).trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
