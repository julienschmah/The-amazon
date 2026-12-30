'use strict';
// Refaz as imagens de img/menu a partir da arte do jogo. Precisa de Chrome com placa de vídeo e do Playwright.
// Uso: PLAYWRIGHT=<pasta do pacote playwright> node ferramentas/pintar-menu.js [mata rata egito tumba grecia norte piratas navios]
const http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), S = path.join(R, 'img', 'menu'), quais = process.argv.slice(2), { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || 'text/html' }); r.end(d || ''); })); await new Promise(k => srv.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), J = path.join(R, 'js', 'menu-pecas.js'), M = fs.existsSync(J) ? JSON.parse(fs.readFileSync(J, 'utf8').split('PecasMenu = ')[1].replace(/;\s*$/, '')) : {};
  fs.mkdirSync(S, { recursive: true });
  const pagina = async () => { const p = await b.newPage(); p.on('pageerror', e => console.error(e.stack)); await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForFunction(() => Vol.ok === true, null, { timeout: 110000, polling: 200 }); await p.addScriptTag({ path: path.join(__dirname, 'menu-arte.js') }); await p.evaluate(() => { MobVivo.vale = false; G.mode = 'filme'; }); return p; };
  const grava = (n, u) => { if (!u.startsWith('data:image/webp')) throw new Error('O navegador não gravou em webp'); const d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(S, n + '.webp'), d); console.log(n, Math.round(d.length / 1024) + ' KB'); };
  const cena = async id => {
    const p = await pagina(), o = await p.evaluate(id => {
      const o = {}, meta = {}, T = {}, P = Pintor; for (const k of ['f', 'm', 'p']) { const [c, g] = P.tela(); CenasMenu[id][k](g); T[k] = c; } let q = mkCanvas(T.p.width / 2, T.p.height / 2); q.getContext('2d').drawImage(T.p, 0, 0, q.width, q.height); o.f = T.f.toDataURL('image/webp', .84); o.m = T.m.toDataURL('image/webp', .84); o.p = q.toDataURL('image/webp', .84);
      const [t, tg] = P.tela(); tg.setTransform(1, 0, 0, 1, 0, 0); for (const c of [T.f, T.m, ...Object.values(P.S).map(z => z[0]), T.p]) tg.drawImage(c, 0, 0); for (const k in P.S) { const z = P.recorta(P.S[k][0]); o[k] = z.c.toDataURL('image/webp', .88); meta[k] = [...z.r, ...P.S[k].pe]; }
      const m = mkCanvas(440, 248), K = P.K; q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(t, (640 + 66) * K, (190 + 40) * K, 960 * K, 541 * K, 0, 0, 440, 248); o.c = m.toDataURL('image/webp', .82); return { o, meta };
    }, id); for (const k in o.o) grava(id + '-' + k, o.o[k]); M[id] = o.meta; await p.close();
  };
  const L = quais.length ? quais.filter(q => q !== 'navios') : ['mata', 'rata', 'egito', 'tumba', 'grecia', 'norte', 'piratas'], anda = async () => { while (L.length) await cena(L.shift()); }; await Promise.all([anda(), anda(), anda()]); // três cenas por vez
  if (!quais.length || quais.includes('navios')) { const p = await pagina(), o = await p.evaluate(() => { const o = {}; for (const k in SoltosMenu) { const [w, h, ax, ay, fn] = SoltosMenu[k], c = mkCanvas(w, h), g = c.getContext('2d'); g.translate(ax, ay); fn(g); o[k] = c.toDataURL('image/webp', .86); } return o; }); for (const k in o) grava(k, o[k]); }
  fs.writeFileSync(J, "'use strict';\n// Gerado por ferramentas/pintar-menu.js: onde fica cada figura solta do menu [x, y, largura, altura, pé x, pé y]\nconst PecasMenu = " + JSON.stringify(M) + ';\n');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
