// node shoot.cjs tên góc,cao,khung[,ngẩng,x] ...
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
(async () => {
  const [...views] = process.argv.slice(2);
  const srv = http.createServer((q, s) => { const f = path.join(__dirname, decodeURIComponent(q.url.split("?")[0])); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader-webgl", "--enable-unsafe-swiftshader"] }), p = await b.newPage();
  p.on("console", (m) => { const t = m.text(); if (m.type() === "error" || t.includes("ERROR")) console.log(t.slice(0, 1500)); }); p.on("pageerror", (e) => console.log(String(e)));
  await p.goto(`http://localhost:${srv.address().port}/studio.html?v=${process.env.V || "vua"}`);
  await p.waitForFunction(() => window.ready || window.error, null, { timeout: 120000 }); const e = await p.evaluate(() => window.error); if (e) { console.log(e); process.exit(1); }
  for (const v of views) { const [name, rest] = v.split("="); const d = await p.evaluate((a) => window.shot(...a), rest.split(",").map((x,i)=>i?Number(x):x)); fs.writeFileSync(`out/${name}.jpg`, Buffer.from(d.split(",")[1], "base64")); }
  await b.close(); srv.close();
})();
