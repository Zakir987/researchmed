/** AlliedPath portal helper (Google Apps Script).
 *  Sends the confirmation email when an owner approves a student, and saves learning files
 *  an owner uploads in the portal to the "AlliedPath Learning" folder in Drive (anyone with the link can view).
 *  Deploy as a web app: Execute as "Me", who has access "Anyone".
 *  Only a signed-in AlliedPath owner can use it: the portal's sign-in token is checked with Google. */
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
    if (!u || !u.emailVerified || OWNERS.indexOf(String(u.email).toLowerCase()) < 0) return out({ ok: false, error: "only an owner can do this" });
    if (d.action === "upload") return out(saveFile(d));
    if (d.action === "trash") return out(trashFile(d));
    if (!/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(d.to || "")) return out({ ok: false, error: "bad email address" });
    MailApp.sendEmail({ to: d.to, subject: String(d.subject).slice(0, 200), body: String(d.body).slice(0, 8000), name: "AlliedPath", replyTo: "alliedpath@researchmed.in" });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: "script error: " + String(err && err.message || err).slice(0, 150) });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function folder() {
  var it = DriveApp.getFoldersByName("AlliedPath Learning");
  return it.hasNext() ? it.next() : DriveApp.createFolder("AlliedPath Learning");
}
function saveFile(d) {
  var bytes = Utilities.base64Decode(String(d.data || ""));
  if (!bytes.length || bytes.length > 20 * 1048576) return { ok: false, error: "the file must be under 20 MB" };
  var f = folder().createFile(Utilities.newBlob(bytes, String(d.mime || "application/octet-stream"), String(d.name || "file").slice(0, 150)));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: f.getId(), url: f.getUrl() };
}
/** Only files inside the learning folder can be binned. */
function trashFile(d) {
  var f = DriveApp.getFileById(String(d.id)), p = f.getParents(), home = folder().getId();
  while (p.hasNext()) if (p.next().getId() === home) { f.setTrashed(true); return { ok: true }; }
  return { ok: false, error: "not a portal file" };
}

/** Run this once from the editor to grant the permissions. */
function authorise() { MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch("https://www.google.com"); folder(); }
