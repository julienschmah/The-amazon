'use strict';
// Teclas: troca de teclas e nomes certos na tela, no teclado ou no controle.
// O resto do jogo só conhece as teclas de fábrica. Este arquivo ouve antes de todos e traduz a tecla apertada.
const Teclas = {
  // código de fábrica, nome da ação, tecla escolhida pelo jogador (quando for outra)
  ACOES: [
    ['KeyW', 'Andar para cima'], ['KeyS', 'Andar para baixo'], ['KeyA', 'Andar para a esquerda'], ['KeyD', 'Andar para a direita'],
    ['ShiftLeft', 'Correr'], ['Space', 'Desviar'], ['KeyE', 'Usar, colher, conversar'], ['KeyC', 'Mochila e fabricação'],
    ['KeyQ', 'Comer'], ['KeyR', 'Beber'], ['KeyF', 'Curar'], ['KeyH', 'Construir'], ['KeyT', 'Outro Lado'],
    ['KeyM', 'Mapa'], ['KeyJ', 'Diário'], ['KeyK', 'Habilidades'], ['KeyL', 'Escolher poderes'],
    ['KeyZ', 'Magia 1'], ['KeyX', 'Magia 2'], ['KeyV', 'Magia 3'], ['KeyB', 'Magia 4'], ['KeyG', 'Magia 5'],
    ['KeyY', 'Poder de chefe 1'], ['KeyU', 'Poder de chefe 2'], ['KeyN', 'Poder de chefe 3']
  ],
  FIXAS: ['Escape', 'Enter', 'Tab', 'F11', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  de: {}, para: {}, espera: null, controle: false, sony: false,
  // o que cada ação é no controle
  PAD: { KeyE: 'A', Space: 'B', KeyC: 'Y', KeyQ: '↑', KeyR: '←', KeyF: '→', KeyH: '↓', KeyM: 'View', Escape: 'Menu', KeyT: 'R3', KeyK: 'LT+View', KeyL: 'LT+↓', KeyJ: 'Menu', KeyZ: 'LT+A', KeyX: 'LT+B', KeyV: 'LT+X', KeyB: 'LT+Y', KeyG: 'LT+RB', KeyY: 'LT+←', KeyU: 'LT+↑', KeyN: 'LT+→' },
  SONY: { A: '✕', B: '○', X: '□', Y: '△', LT: 'L2', RT: 'R2', LB: 'L1', RB: 'R1', View: 'Create', Menu: 'Options', R3: 'R3' },
  botao(n) { return this.sony ? n.split('+').map(q => this.SONY[q] || q).join('+') : n; },
  tecla(c) {
    if (/^Key/.test(c)) return c.slice(3); if (/^Digit/.test(c)) return c.slice(5); if (/^Numpad/.test(c)) return 'Num ' + c.slice(6);
    return { Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', AltRight: 'Alt dir.', Backquote: '\'', Semicolon: 'Ç', Comma: ',', Period: '.', Slash: ';', Quote: '~', Minus: '-', Equal: '=', CapsLock: 'Caps Lock' }[c] || c;
  },
  nome(c) { return this.controle ? this.botao(this.PAD[c] || '') : this.tecla(this.para[c] || c); },
  muda() { return this.controle || Object.keys(this.para).length > 0; },
  carrega() {
    try { this.para = JSON.parse(localStorage.getItem('amazonia-teclas')) || {}; } catch (e) { this.para = {}; }
    for (const k in this.para) if (!this.ACOES.some(a => a[0] === k) || typeof this.para[k] !== 'string') delete this.para[k]; this.liga();
  },
  liga() { this.de = {}; for (const [c] of this.ACOES) { const t = this.para[c]; if (t) { this.de[t] = c; if (!(c in this.de)) this.de[c] = ''; } } },
  define(c, t) { // se a tecla já era de outra ação, as duas trocam de lugar
    const era = this.para[c] || c, dono = this.ACOES.find(([k]) => k !== c && (this.para[k] || k) === t); this.para[c] = t; if (dono) this.para[dono[0]] = era;
    for (const k in this.para) if (this.para[k] === k) delete this.para[k]; this.liga(); this.guarda();
  },
  fabrica() { this.para = {}; this.liga(); this.guarda(); },
  guarda() { try { localStorage.setItem('amazonia-teclas', JSON.stringify(this.para)); } catch (e) { } this.repinta(); },
  // ---------- textos ----------
  // troca "aperte E", "[E]", "(C)" e os avisos de mouse pelo que a pessoa tem na mão
  RE: /W, A, S e D|Y, U e N|\[([A-Z])\]|\(([A-Z])\)|((?:[Aa]perte|[Tt]ecla|[Cc]om) )([A-Z])(?=[\s.:;]|$|,(?! [A-Z]\b))|(· )([A-Z])$|^([A-Z])(: | \w)|\bH fecha|Mire com o mouse e clique para bater|Clique e arraste para construir\. Botão direito retira|Clique onde quer colocar\. Botão direito cancela|Clique agora|Segure o clique|afundar, clique|Clique em outro abrigo/g,
  txt(s) {
    if (!this.muda()) return s; const N = k => this.nome('Key' + k), c = this.controle, b = q => this.botao(q);
    return s.replace(this.RE, (m, col, par, ver, le, pt, l2, l3, r3) => {
      if (m === 'W, A, S e D') return c ? 'o analógico esquerdo' : ['W', 'A', 'S'].map(N).join(', ') + ' e ' + N('D'); if (m === 'Y, U e N') return N('Y') + ', ' + N('U') + ' e ' + N('N');
      if (col) return '[' + N(col) + ']'; if (par) return '(' + N(par) + ')'; if (le) return ver + N(le); if (l2) return pt + N(l2); if (l3) return r3 === ': ' ? N(l3) + r3 : m; if (m === 'H fecha') return N('H') + ' fecha'; if (!c) return m;
      if (m[0] === 'M') return 'Mire com o analógico direito e aperte ' + b('RT') + ' para bater'; if (/arraste/.test(m)) return 'Mire com o analógico direito e segure ' + b('RT') + ' para construir. ' + b('LT') + ' retira';
      if (/colocar/.test(m)) return 'Mire com o analógico direito e aperte ' + b('RT') + '. ' + b('B') + ' cancela'; if (/agora/.test(m)) return b('RT') + ' agora'; if (/Segure/.test(m)) return 'Segure ' + b('RT'); if (/abrigo/.test(m)) return 'Leve a mira com o analógico esquerdo e aperte ' + b('A') + ' em outro abrigo'; return 'afundar, aperte ' + b('RT');
    });
  },
  // cada texto guarda o original, para poder ir e voltar entre teclado e controle
  no(n) {
    if (n._r !== n.data) n._o = n.data; const pai = n.parentElement; if (!pai || pai.closest('#ajT')) return; const o = n._o, q = pai.tagName; let r = o;
    if (this.muda()) { if (q === 'KBD' || q === 'U') { const k = { 'Espaço': 'Space', Shift: 'ShiftLeft' }[o] || (/^[A-Z]$/.test(o) ? 'Key' + o : ''); if (k) r = k === 'ShiftLeft' && this.controle ? 'L3' : this.nome(k); else if (o === 'Mouse' && this.controle) r = 'Analógico direito e ' + this.botao('RT'); else if (/^\d$/.test(o) && this.controle) r = q === 'KBD' ? o === '1' ? this.botao('LB') : this.botao('RB') : ''; } else r = this.txt(o); }
    n._r = r; if (n.data !== r) n.data = r;
  },
  anda(el) { if (el.nodeType === 3) return this.no(el); if (el.nodeType !== 1 || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return; const w = document.createTreeWalker(el, 4); const L = []; while (w.nextNode()) L.push(w.currentNode); for (const n of L) this.no(n); },
  repinta() { this.anda(document.body); },
  poeControle(v, id = '') { const s = /054c|dualsense|dualshock|wireless controller|playstation/i.test(id); if (v === this.controle && s === this.sony) return; this.controle = v; this.sony = s; document.body.classList.toggle('pad', v); this.repinta(); }
};
Teclas.carrega();
new MutationObserver(L => { if (!Teclas.muda()) return; for (const m of L) if (m.type === 'characterData') Teclas.no(m.target); else for (const n of m.addedNodes) Teclas.anda(n); }).observe(document.body, { childList: true, characterData: true, subtree: true });
for (const t of ['keydown', 'keyup']) addEventListener(t, e => {
  if (!e.isTrusted) return; // já traduzida, ou veio do controle
  if (Teclas.espera) { e.preventDefault(); e.stopImmediatePropagation(); if (t === 'keydown') Teclas.espera(e.code); return; }
  if (t === 'keydown') Teclas.poeControle(false); const q = Teclas.de[e.code]; if (q === undefined) return; if (e.target && /^(INPUT|SELECT)$/.test(e.target.tagName)) return;
  e.stopImmediatePropagation(); if (/^(Space|Alt|Tab|Slash|Quote)/.test(e.code)) e.preventDefault(); if (q) document.body.dispatchEvent(new KeyboardEvent(t, { code: q, repeat: e.repeat, bubbles: true, cancelable: true }));
}, true);
