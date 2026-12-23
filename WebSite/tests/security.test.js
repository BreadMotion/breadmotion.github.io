const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");
const sharp = require("sharp");
const frontmatter = require("../tools/frontmatter");
const { resolveThumbnail } = require("../tools/markdown-media");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

for (const file of ["contact.html", "en/contact.html"]) {
  test(file + " keeps personal data out of native GET submissions", () => {
    const dom = new JSDOM(read(file));
    const doc = dom.window.document;
    const form = doc.getElementById("contactForm");
    assert.equal(form.method, "post");
    assert.equal(doc.querySelector('meta[http-equiv="Content-Security-Policy"]').content, "form-action 'none'");
    for (const control of form.querySelectorAll("input, textarea, button")) {
      assert.ok(control.matches(":disabled"));
    }
    assert.deepEqual([...new dom.window.FormData(form)], []);
    assert.ok(doc.querySelector('a[href^="mailto:"]'));
    dom.window.close();
  });
}

test("YAML metadata round-trips and unsupported formats are rejected", () => {
  const data = { title: "霊迷の湯", tags: ["ゲーム"] };
  assert.deepEqual(frontmatter(frontmatter.stringify("本文", data)), { content: "本文", data });
  assert.throws(() => frontmatter("---toml\ntitle = 'Article'\n---\n"), /Only YAML/);
  assert.equal(frontmatter("Plain Markdown").content, "Plain Markdown");
  assert.equal(frontmatter("---\ndate: 2026-01-01\n---\n").data.date.toISOString(), "2026-01-01T00:00:00.000Z");
  assert.equal(frontmatter("---\ndate: '2026-01-01'\n---\n").data.date, "2026-01-01");
});

test("only validated raster thumbnails are published", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-raster-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const input = await sharp({ create: { width: 2, height: 2, channels: 3, background: "white" } }).png().toBuffer();
  const source = "data:image/png;base64," + input.toString("base64");
  assert.equal(await resolveThumbnail(source, "cover", dir), "assets/img/thumbnails/cover.png");
  assert.equal((await sharp(path.join(dir, "cover.png")).metadata()).format, "png");
  assert.equal(await resolveThumbnail("data:image/png;base64,YmFk", "bad", dir), "assets/img/ogp.png");
  assert.deepEqual(fs.readdirSync(dir), ["cover.png"]);
});

test("streamed downloads stop at the size limit without writing a file", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-download-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  t.mock.method(globalThis, "fetch", async () => new Response(new Uint8Array(8 * 1024 * 1024 + 1)));
  const previous = process.env.SITE_OFFLINE;
  delete process.env.SITE_OFFLINE;
  t.after(() => {
    if (previous === undefined) delete process.env.SITE_OFFLINE;
    else process.env.SITE_OFFLINE = previous;
  });
  assert.equal(await resolveThumbnail("https://github.com/cover.png", "cover", dir), "assets/img/ogp.png");
  assert.deepEqual(fs.readdirSync(dir), []);
});

test("cached thumbnails decode in the format advertised by their public paths", async () => {
  const directory = path.join(root, "assets/img/thumbnails");
  for (const name of fs.readdirSync(directory)) {
    const file = path.join(directory, name);
    assert.ok(fs.statSync(file).size <= 8 * 1024 * 1024, name);
    const image = sharp(file, { limitInputPixels: 16000000 });
    const extension = path.extname(name).slice(1);
    assert.equal((await image.metadata()).format, extension === "jpg" ? "jpeg" : extension, name);
    await image.stats();
  }
});

function appsScript(project, services) {
  const context = vm.createContext({
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput(text) {
        return { getContent: () => text, setMimeType() { return this; } };
      },
    },
    ...services,
  });
  vm.runInContext(read("tools/apps-script/" + project + "/Code.gs"), context);
  return context;
}

test("contact receiver validates input and caps mail reservations", () => {
  const props = new Map([["CONTACT_RECIPIENT", "owner@example.test"]]);
  const mail = [];
  const receiver = appsScript("contact", {
    PropertiesService: { getScriptProperties: () => ({
      getProperty: key => props.get(key), setProperty: (key, value) => props.set(key, value),
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    MailApp: { sendEmail: data => mail.push(data) },
  });
  const submit = data => JSON.parse(receiver.doPost({ postData: { contents: JSON.stringify(data) } }).getContent());
  const data = { name: "Example", email: "visitor@example.test", message: "動作確認" };
  assert.equal(submit({ ...data, email: "" }).result, "error");
  assert.equal(submit({ ...data, message: "a".repeat(5001) }).result, "error");
  for (let i = 0; i < 5; i++) assert.equal(submit(data).result, "success");
  assert.equal(submit(data).result, "error");
  assert.equal(mail.length, 5);
  assert.equal(mail[0].to, "owner@example.test");
  assert.equal(mail[0].replyTo, data.email);
  assert.ok(!props.get("contactSendTimes").includes(data.email));
});

test("likes keep existing counts, return JSON and only accept changes by POST", () => {
  let count = 12;
  const receiver = appsScript("likes", {
    handleLegacyLikes_({ parameter }) {
      if (parameter.action === "like") count++;
      if (parameter.action === "unlike") count--;
      return { getContent: () => "readCount(" + JSON.stringify({ likes: count }) + ");" };
    },
  });
  const postId = "blog_00001";
  const get = action => JSON.parse(receiver.doGet({ parameter: { action, postId } }).getContent());
  const post = action => JSON.parse(receiver.doPost({ postData: { contents: JSON.stringify({ action, postId }) } }).getContent());
  assert.deepEqual(get("like"), { ok: false });
  assert.deepEqual(get("get"), { ok: true, likes: 12 });
  assert.deepEqual(post("like"), { ok: true, likes: 13 });
  assert.deepEqual(post("unlike"), { ok: true, likes: 12 });
});
