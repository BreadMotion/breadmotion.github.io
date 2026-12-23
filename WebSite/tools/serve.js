// Local preview with the same /WebSite/ paths as GitHub Pages.
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const port = Number(process.argv[2] || 8000);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain",
};

async function serve(request, response) {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    let name = decodeURIComponent(pathname);
    if (name.endsWith("/")) name += "index.html";
    const publicPage = /^\/WebSite\/(?:[\w-]+\/)*[\w.-]+\.html$/.test(name)
      && !/^\/WebSite\/(?:tools|vendor|node_modules)\//.test(name);
    const publicAsset = /^\/WebSite\/assets\/(?:[\w-]+\/)*[\w.-]+$/.test(name);
    const rootFile = /^\/(?:index\.html|favicon\.ico|robots\.txt|ads\.txt|sitemap\.xml)$/.test(name);
    const type = types[path.extname(name).toLowerCase()];
    if (!type || !(publicPage || publicAsset || rootFile)) {
      response.writeHead(404).end();
      return;
    }
    const data = await fs.readFile(path.join(root, name));
    response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
    response.end(request.method === "HEAD" ? undefined : data);
  } catch {
    response.writeHead(404).end();
  }
}

http.createServer(serve).listen(port, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${port}/WebSite/`);
});
