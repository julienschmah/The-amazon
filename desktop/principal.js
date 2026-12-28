'use strict';
// Programa de computador: abre o jogo numa janela própria e guarda o progresso em arquivo.
const { app, BrowserWindow, ipcMain, protocol, net, Menu, dialog, session } = require('electron');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const LOJA = (() => { try { return require('./loja.json'); } catch (e) { return {}; } })();
const JOGO = path.join(__dirname, 'jogo');
app.setName('Muiraquita'); app.setPath('userData', process.env.MUIRAQUITA_DADOS || path.join(app.getPath('appData'), 'Muiraquita'));
if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('disable-component-update');

// ---------- progresso ----------
// salvos/progresso.json vai para a nuvem da loja; ajustes.json é só deste computador
const DIR = path.join(app.getPath('userData'), 'salvos'), DADOS = { progresso: {}, ajustes: {} }, VALIDO = { progresso: false, ajustes: false };
const arq = (n, f = '') => path.join(DIR, n + f + '.json'), DE = k => /^amazonia-(save|vaga|conquistas)/.test(k) ? 'progresso' : 'ajustes';
const le = f => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('arquivo inválido'); return d; };
function carrega() {
  fs.mkdirSync(DIR, { recursive: true });
  for (const n of ['progresso', 'ajustes']) for (const f of ['', '-copia']) { try { DADOS[n] = le(arq(n, f)); VALIDO[n] = true; if (!f) fs.copyFileSync(arq(n), arq(n, '-copia')); break; } catch (e) { if (e.code !== 'ENOENT') { registra('Não li ' + n + f + ': ' + e.message); try { fs.copyFileSync(arq(n, f), arq(n, f + '-estragado')); } catch (_) { } } } }
}
function grava(n) { // escreve ao lado e troca: se a luz cair no meio, o arquivo antigo continua inteiro
  const t = arq(n) + '.tmp', h = fs.openSync(t, 'w'); try { fs.writeSync(h, JSON.stringify(DADOS[n])); fs.fsyncSync(h); } finally { fs.closeSync(h); } fs.renameSync(t, arq(n));
}
function registra(s) { try { const f = path.join(app.getPath('userData'), 'erros.txt'); if (fs.existsSync(f) && fs.statSync(f).size > 5e5) fs.unlinkSync(f); fs.appendFileSync(f, new Date().toISOString() + ' ' + s + '\n'); } catch (e) { } }

// ---------- Steam (só quando loja.json tiver o número do aplicativo) ----------
let steam = null;
function ligaSteam() {
  const id = +LOJA.steamAppId; if (!id) return true;
  try { const S = require('steamworks-ffi-node').default.getInstance(); S.setSdkPath(path.join(process.resourcesPath, 'steamworks_sdk')); if (S.restartAppIfNecessary(id)) return false; if (S.init({ appId: id })) { steam = S; setInterval(() => S.runCallbacks(), 200); } } catch (e) { registra('Steam: ' + e.message); } return true;
}

// ---------- janela ----------
let jan = null;
protocol.registerSchemesAsPrivileged([{ scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
function abre() {
  const cheia = DADOS.ajustes['amazonia-janela'] !== 'janela';
  jan = new BrowserWindow({ width: 1280, height: 720, minWidth: 960, minHeight: 540, fullscreen: cheia, show: false, backgroundColor: '#0d2418', icon: path.join(__dirname, 'icone.png'), title: 'Muiraquitã: Lendas da Amazônia', webPreferences: { preload: path.join(__dirname, 'ponte.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged } });
  jan.once('ready-to-show', () => jan.show()); jan.on('closed', () => { jan = null; });
  for (const [e, v] of [['enter-full-screen', true], ['leave-full-screen', false]]) jan.on(e, () => { DADOS.ajustes['amazonia-janela'] = v ? 'cheia' : 'janela'; try { grava('ajustes'); } catch (x) { registra(x.message); } jan.webContents.send('cheia', v); });
  const w = jan.webContents; w.setWindowOpenHandler(() => ({ action: 'deny' })); w.on('will-navigate', e => { if (!/^jogo:\/\/app\/(index|en)\.html$/.test(e.url)) e.preventDefault(); }); // só a troca de língua
  w.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11' || i.alt && i.key === 'Enter') { e.preventDefault(); jan.setFullScreen(!jan.isFullScreen()); } if ((i.control || i.meta) && ['r', 'w', '+', '-', '=', '0'].includes(i.key.toLowerCase()) || i.key === 'F5') e.preventDefault(); });
  w.on('render-process-gone', (e, d) => { registra('A tela caiu: ' + d.reason); if (d.reason !== 'clean-exit' && jan) w.reload(); }); w.on('console-message', e => { if (e.level === 'error') registra(e.message); });
  jan.loadURL('jogo://app/' + (DADOS.ajustes['amazonia-lingua'] === 'en' ? 'en' : 'index') + '.html');
}
ipcMain.on('dados', e => { e.returnValue = { dados: { ...DADOS.ajustes, ...DADOS.progresso }, valido: VALIDO, cheia: !!jan && jan.isFullScreen() }; });
ipcMain.on('grava', (e, k, v) => { let ok = true; if (typeof k === 'string' && /^amazonia-[\w-]+$/.test(k) && (v === null || typeof v === 'string')) { const n = DE(k); if (v === null) delete DADOS[n][k]; else DADOS[n][k] = v; try { grava(n); VALIDO[n] = true; } catch (x) { ok = false; registra('Não gravei: ' + x.message); } } e.returnValue = ok; });
ipcMain.on('sair', () => app.quit()); ipcMain.on('tela', () => jan && jan.setFullScreen(!jan.isFullScreen()));
ipcMain.on('conquista', (e, k) => { if (steam && /^[A-Z0-9_]+$/.test(k)) Promise.resolve(steam.achievements.unlockAchievement(k)).catch(x => registra('Conquista: ' + x.message)); });
app.on('second-instance', () => { if (jan) { if (jan.isMinimized()) jan.restore(); jan.focus(); } }); app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  if (!ligaSteam()) return app.quit(); Menu.setApplicationMenu(null); try { carrega(); } catch (e) { dialog.showErrorBox('Muiraquitã', 'Não consegui abrir a pasta dos jogos salvos:\n' + DIR + '\n\n' + e.message); }
  protocol.handle('jogo', async r => { const u = new URL(r.url), f = path.normalize(path.join(JOGO, decodeURIComponent(u.pathname))); if (u.host !== 'app' || !f.startsWith(JOGO + path.sep)) return new Response('', { status: 404 }); try { const a = await net.fetch(pathToFileURL(f).toString()), h = new Headers(a.headers); h.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; worker-src 'self' blob:; connect-src 'self' wss://broker.emqx.io:8084 wss://broker.hivemq.com:8884 wss://test.mosquitto.org:8081"); return new Response(a.body, { status: a.status, headers: h }); } catch (e) { return new Response('', { status: 404 }); } });
  session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(false)); abre();
});
