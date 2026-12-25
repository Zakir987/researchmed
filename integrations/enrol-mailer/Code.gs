/** AlliedPath enrolment mailer (Google Apps Script).
 *  Sends the confirmation email when an owner approves a student in the portal.
 *  Deploy as a web app: Execute as "Me", who has access "Anyone".
 *  Only a signed-in AlliedPath owner can make it send: the portal's sign-in token is checked with Google. */
var API_KEY = "AIzaSyAF0hjr_BWfVuDpYXGDMXcURXNyEvTHJtg"; // the portal's public web key
var OWNERS = ["theorcompanion@gmail.com", "researchmed090@gmail.com"];

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var r = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, {
      method: "post", contentType: "application/json", payload: JSON.stringify({ idToken: d.token }), muteHttpExceptions: true
    });
    if (r.getResponseCode() !== 200) return out({ ok: false, error: "sign-in check failed (" + r.getResponseCode() + ")" });
    var u = (JSON.parse(r.getContentText()).users || [])[0];
    if (!u || !u.emailVerified || OWNERS.indexOf(String(u.email).toLowerCase()) < 0) return out({ ok: false, error: "only an owner can send" });
    if (!/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(d.to || "")) return out({ ok: false, error: "bad email address" });
    MailApp.sendEmail({ to: d.to, subject: String(d.subject).slice(0, 200), body: String(d.body).slice(0, 8000), name: "AlliedPath", replyTo: "alliedpath@researchmed.in" });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: "mailer error" });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Run this once from the editor to grant the permissions. */
function authorise() { MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch("https://www.google.com"); }
