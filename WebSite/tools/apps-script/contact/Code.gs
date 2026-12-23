// Deploy in the contact web app. Set CONTACT_RECIPIENT in Script Properties.
function doPost(event) {
  try {
    const post = event && event.postData;
    if (!post || post.length > 48000 || post.contents.length > 48000) throw new Error();
    const data = JSON.parse(post.contents);
    const limits = { name: 100, email: 254, phone: 40, message: 5000 };
    if (!data || Array.isArray(data) || typeof data !== "object" ||
        Object.keys(data).some(key => !Object.prototype.hasOwnProperty.call(limits, key))) throw new Error();
    for (const key of Object.keys(limits)) {
      if (key === "phone" && data.phone === undefined) data.phone = "";
      if (typeof data[key] !== "string" || data[key].length > limits[key]) throw new Error();
      data[key] = data[key].trim();
      if (key !== "phone" && !data[key]) throw new Error();
    }
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email) ||
        /[\r\n\x00]/.test(data.name + data.phone + data.email)) throw new Error();
    const properties = PropertiesService.getScriptProperties();
    const recipient = properties.getProperty("CONTACT_RECIPIENT");
    if (!recipient || !reserveContactSlot_(properties)) throw new Error();
    MailApp.sendEmail({
      to: recipient, replyTo: data.email, subject: "ホームページからのお問い合わせ",
      body: [data.name, data.email, data.phone, "", data.message].join("\n"),
    });
    return contactResponse_("success");
  } catch {
    return contactResponse_("error");
  }
}

function reserveContactSlot_(properties) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(2000)) return false;
  try {
    const now = Date.now();
    // Only timestamps are persisted. Bound both bursts and daily mail consumption.
    const recent = JSON.parse(properties.getProperty("contactSendTimes") || "[]")
      .filter(time => time > now - 86400000);
    if (recent.length >= 30 || recent.filter(time => time > now - 600000).length >= 5) return false;
    recent.push(now);
    properties.setProperty("contactSendTimes", JSON.stringify(recent));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function contactResponse_(result) {
  return ContentService.createTextOutput(JSON.stringify({ result }))
    .setMimeType(ContentService.MimeType.JSON);
}
