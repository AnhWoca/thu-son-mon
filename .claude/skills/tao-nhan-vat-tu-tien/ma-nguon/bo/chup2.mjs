// node chup.mjs nam|nu tệp.mjs-biểu-thức : chạy các lệnh, lưu ảnh
const AP = decodeURIComponent(new URL('..', import.meta.url).pathname).replace(/\/$/, ''), GAME = `${AP}/../../../../game`;
import http from 'node:http';import fs from 'node:fs';import {createRequire} from 'node:module';const {chromium}=createRequire(`${AP}/nam/`)('playwright');
const [d,viec,them='']=process.argv.slice(2),L={'/three':`${GAME}/js/lib`,'/dong-tac.js':`${GAME}/js/dong-tac.js`,'/ra':`${AP}/bo/ra`,'/full':`${AP}/${d}/out/web`};
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];let f=u==='/'?`${AP}/bo/thu2.html`:null;for(const k in L)if(u.startsWith(k))f=L[k]+u.slice(k.length);if(!f||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('LỖI',e.stack?.slice(0,900)));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,1800)));
await p.goto(`http://localhost:${s.address().port}/?d=${d}&${them}`);await p.waitForFunction('window.ok',null,{timeout:60000});fs.mkdirSync(`${AP}/bo/anh`,{recursive:true});
const o=await p.evaluate(viec);for(const k in o)fs.writeFileSync(`${AP}/bo/anh/${d}-${k}.jpg`,Buffer.from(o[k].split(',')[1],'base64'));await b.close();s.close();
