'use strict';
// Ponte entre o jogo e o programa. O jogo continua usando localStorage; cada gravação vai também para o arquivo.
const { contextBridge, ipcRenderer } = require('electron');
const { dados, valido, cheia } = ipcRenderer.sendSync('dados'), prog = k => /^amazonia-(save|vaga|conquistas)/.test(k);
// o arquivo manda; se ele se perdeu, fica a cópia que o próprio jogo guarda
for (const k of Object.keys(localStorage)) if (/^amazonia-/.test(k) && !(k in dados) && (prog(k) ? valido.progresso : valido.ajustes)) localStorage.removeItem(k);
for (const k in dados) if (k !== 'amazonia-janela') localStorage.setItem(k, dados[k]);
for (const k of Object.keys(localStorage)) if (/^amazonia-/.test(k) && !(prog(k) ? valido.progresso : valido.ajustes)) ipcRenderer.sendSync('grava', k, localStorage.getItem(k)); // arquivo perdido: refaz por inteiro
let tela = cheia; const ouve = []; ipcRenderer.on('cheia', (e, v) => { tela = v; for (const f of ouve) f(v); });
contextBridge.exposeInMainWorld('Loja', { grava: (k, v) => ipcRenderer.sendSync('grava', k, v), sair: () => ipcRenderer.send('sair'), alterna: () => ipcRenderer.send('tela'), cheia: () => tela, aoMudar: f => { ouve.push(f); }, conquista: k => ipcRenderer.send('conquista', k) });
contextBridge.executeInMainWorld({ func: () => {
  const P = Storage.prototype, s = P.setItem, r = P.removeItem, meu = (q, k) => q === window.localStorage && /^amazonia-/.test(k);
  P.setItem = function (k, v) { s.call(this, k, v); if (meu(this, k)) { const ok = window.Loja.grava('' + k, '' + v); if (!ok) window.dispatchEvent(new Event('semgravar')); } }; P.removeItem = function (k) { r.call(this, k); if (meu(this, k)) window.Loja.grava('' + k, null); };
} });
