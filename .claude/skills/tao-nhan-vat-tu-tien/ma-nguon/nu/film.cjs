// Quay từng khung: node film.cjs phần/tổng
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [k, n] = process.argv[2].split("/").map(Number), F = 24, D = 7.5; fs.mkdirSync("out/f", { recursive: true });
const cam = (t) => t < 4.5 ? ["dung", t, 20 + t * 80, .74, 2.08, .03, 720, 1280, 1, 22] : ["kiem", t, 65 - (t - 4.5) * 14, .72, 2.55, .02, 720, 1280, 1, 24];
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(__dirname, q.url.split("?")[0]); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": f.endsWith("html") ? "text/html" : f.endsWith("js") ? "text/javascript" : "application/octet-stream" }); fs.createReadStream(f).pipe(s); }).listen(0);
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader-webgl", "--enable-unsafe-swiftshader"] }), p = await b.newPage();
  await p.goto(`http://localhost:${srv.address().port}/studio.html?v=${process.env.V || "vua"}`); await p.waitForFunction(() => window.ready || window.error);
  const all = F * D; for (let i = Math.floor(all * k / n); i < Math.floor(all * (k + 1) / n); i++) { const d = await p.evaluate((a) => window.shot(...a), cam(i / F)); fs.writeFileSync(`out/f/${String(i).padStart(4, "0")}.jpg`, Buffer.from(d.split(",")[1], "base64")); }
  await b.close(); srv.close();
})();
