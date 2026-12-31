/**
 * The Slopes Block Watch sign-up back end (Google Apps Script).
 * Saves requests to a Google Sheet owned by the Association. See README.md for setup.
 * Script Properties: PASSWORD (required), NOTIFY_EMAIL (optional).
 */
const STREETS = {
  DR: "Slopeview Drive SW", GV: "Slopes Grove SW", PT: "Slopes Point SW",
  RD: "Slopes Road SW", GD: "Slopes Gardens SW"
};
const ZONES = {
  green:  { name: "Green",  also: ["yellow"],
    homes: { DR: [10,16,20,28,36,42,48,50], GV: [6] } },
  yellow: { name: "Yellow", also: ["blue"],
    homes: { GV: [10,11,15,16,19,20,22,23,27,28,31,32,35,36,39,40,43,44,52,53,56,57,61,62,65,68,69] } },
  blue:   { name: "Blue",   also: ["yellow","orange","pink"],
    homes: { DR: [61,67,72,80,88,92,100,247,251], PT: [33,41,45,49,53,57,61,77,78,85,86,93,94,98,101,109,110,117,118] } },
  pink:   { name: "Pink",   also: ["orange","blue"],
    homes: { RD: [29,30,32,33,37,38,41,42,45,46,49,50,53,57] } },
  orange: { name: "Orange", also: ["blue","pink"],
    homes: { DR: [120,125,128,129,133,136,139,142,148,154,160,166,171,172,180,186,187,192,193,198,199,205,206,211,214,217,219,222,223,228,229,233,234,235,240,243,246], GD: [1,4,5,8,9,13] } }
};

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const password = props.getProperty("PASSWORD");
    if (!password || data.password !== password) return reply({ ok: false, error: "Password not accepted." });
    if (data.action === "check") return reply({ ok: true });
    if (data.website) return reply({ ok: true });            // spam trap

    const entry = validate(data);
    if (entry.error) return reply({ ok: false, error: entry.error });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet().appendRow([new Date(), safe(entry.name), entry.address, safe(entry.mobile),
                            entry.zone, entry.second, "Yes", "Waiting for captain check"]);
    } finally {
      lock.releaseLock();
    }
    const notify = props.getProperty("NOTIFY_EMAIL");
    if (notify) MailApp.sendEmail(notify, "Block Watch sign-up: " + entry.zone + " zone",
      "A new request is waiting in the sign-up sheet.");
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: "Something went wrong. Please try again." });
  }
}

/** The zone is worked out here from the address, never taken from the browser. */
function validate(data) {
  const key = findZone(String(data.address || ""));
  if (!key) return { error: "Address not recognised." };
  const second = String(data.second || "");
  if (second && ZONES[key].also.indexOf(second) === -1) return { error: "That second zone is not available for your address." };
  const name = String(data.name || "").trim().slice(0, 80);
  const mobile = String(data.mobile || "").trim().slice(0, 20);
  if (!name) return { error: "Name is required." };
  if (!/^1?\d{10}$/.test(mobile.replace(/\D/g, ""))) return { error: "A 10-digit mobile number is required." };
  if (data.consent !== true) return { error: "Consent is required." };
  return { name: name, mobile: mobile, address: String(data.address), zone: ZONES[key].name,
           second: second ? ZONES[second].name : "" };
}

function findZone(address) {
  for (const key in ZONES)
    for (const s in ZONES[key].homes)
      for (const n of ZONES[key].homes[s])
        if (address === n + " " + STREETS[s]) return key;
  return null;
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName("Sign-ups");
  if (!sheet) {
    sheet = book.insertSheet("Sign-ups");
    sheet.appendRow(["Received", "Name", "Address", "Mobile", "Zone", "Second zone", "Consent", "Status"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** Stops typed text being run as a spreadsheet formula. */
function safe(text) { return /^[=+\-@]/.test(text) ? "'" + text : text; }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
