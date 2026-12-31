// Mở trang quản lý ngay trong link game. index.html của game gọi tệp này thay cho app.js khi có dấu mở trang quản lý.
import { laChu } from '../../game/js/noi-so.js';
const o = f => new URL('../' + f, import.meta.url).href;
globalThis.TRONG_GAME = true;
export const veGame = () => { try { sessionStorage.removeItem('mo-quan-ly'); } catch { /* không có dấu thì thôi */ } history.replaceState(null, '', location.pathname + location.search); location.reload(); };
try { sessionStorage.setItem('mo-quan-ly', '1'); } catch { /* tải lại trang thì sẽ về game */ }
const h = new DOMParser().parseFromString(await (await fetch(o('index.html'))).text(), 'text/html');
document.querySelectorAll('style,link[rel=stylesheet]').forEach(e => e.remove()); document.title = h.title;
const css = [...h.querySelectorAll('link[rel=stylesheet]')].map(e => { const l = document.createElement('link'), u = e.getAttribute('href'); l.rel = 'stylesheet'; l.href = /^https:/.test(u) ? u : o(u); document.head.append(l); return /^https:/.test(u) ? null : new Promise(r => { l.onload = l.onerror = r; }); });
document.body.removeAttribute('data-scr'); document.body.className = ''; document.body.replaceChildren(...[...h.body.children].filter(e => e.tagName !== 'SCRIPT').map(e => document.adoptNode(e))); await Promise.all(css);
if (await laChu() === false) { document.body.innerHTML = '<main id="app"><p class="pad">Trang này chỉ dành cho chủ game.</p><p class="pad"><button class="go">Về game</button></p></main>'; document.querySelector('button').onclick = veGame; }
else await import('./app.js');
