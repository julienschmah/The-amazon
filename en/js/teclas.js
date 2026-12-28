'use strict';
// Teclas: troca de teclas e nomes certos na tela, no teclado ou no controle.
// O resto do jogo só conhece as teclas de fábrica. Este arquivo ouve antes de todos e traduz a tecla apertada.
const Teclas = {
  // código de fábrica, nome da ação, tecla escolhida pelo jogador (quando for outra)
  ACOES: [
    ['KeyW', 'Move up'], ['KeyS', 'Move down'], ['KeyA', 'Move left'], ['KeyD', 'Move right'],
    ['ShiftLeft', 'Run'], ['Space', 'Dodge'], ['KeyE', 'Use, gather, talk'], ['KeyC', 'Backpack and crafting'],
    ['KeyQ', 'Eat'], ['KeyR', 'Drink'], ['KeyF', 'Heal'], ['KeyH', 'Build'], ['KeyT', 'Other Side'],
    ['KeyM', 'Map'], ['KeyJ', 'Journal'], ['KeyK', 'Skills'], ['KeyL', 'Choose powers'],
    ['KeyZ', 'Spell 1'], ['KeyX', 'Spell 2'], ['KeyV', 'Spell 3'], ['KeyB', 'Spell 4'], ['KeyG', 'Spell 5'],
    ['KeyY', 'Boss power 1'], ['KeyU', 'Boss power 2'], ['KeyN', 'Boss power 3']
  ],
  FIXAS: ['Escape', 'Enter', 'Tab', 'F11', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  de: {}, para: {}, espera: null, controle: false, sony: false,
  // o que cada ação é no controle
  PAD: { KeyE: 'A', Space: 'B', KeyC: 'Y', KeyQ: '↑', KeyR: '←', KeyF: '→', KeyH: '↓', KeyM: 'View', Escape: 'Menu', KeyT: 'R3', KeyK: 'LT+View', KeyL: 'LT+↓', KeyJ: 'Menu', KeyZ: 'LT+A', KeyX: 'LT+B', KeyV: 'LT+X', KeyB: 'LT+Y', KeyG: 'LT+RB', KeyY: 'LT+←', KeyU: 'LT+↑', KeyN: 'LT+→' },
  SONY: { A: '✕', B: '○', X: '□', Y: '△', LT: 'L2', RT: 'R2', LB: 'L1', RB: 'R1', View: 'Create', Menu: 'Options', R3: 'R3' },
  botao(n) { return this.sony ? n.split('+').map(q => this.SONY[q] || q).join('+') : n; },
  tecla(c) {
    if (/^Key/.test(c)) return c.slice(3); if (/^Digit/.test(c)) return c.slice(5); if (/^Numpad/.test(c)) return 'Num ' + c.slice(6);
    return { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Alt', AltRight: 'Right Alt', Backquote: '`', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: '\'', Minus: '-', Equal: '=', CapsLock: 'Caps Lock' }[c] || c;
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
  RE: /W, A, S and D|Y, U and N|\[([A-Z])\]|\(([A-Z])\)|((?:[Pp]ress|[Kk]ey|[Ww]ith) )([A-Z])(?=[\s.:;]|$|,(?! [A-Z]\b))|(· )([A-Z])$|^([A-Z])(: | \w)|\bH closes|Aim with the mouse and click to hit|Click and drag to build\. Right-click removes|Click where you want to place it\. Right-click cancels|Click now|Hold the click|sinks, click|Click another shelter/g,
  txt(s) {
    if (!this.muda()) return s; const N = k => this.nome('Key' + k), c = this.controle, b = q => this.botao(q);
    return s.replace(this.RE, (m, col, par, ver, le, pt, l2, l3, r3) => {
      if (m === 'W, A, S and D') return c ? 'the left stick' : ['W', 'A', 'S'].map(N).join(', ') + ' and ' + N('D'); if (m === 'Y, U and N') return N('Y') + ', ' + N('U') + ' and ' + N('N');
      if (col) return '[' + N(col) + ']'; if (par) return '(' + N(par) + ')'; if (le) return ver + N(le); if (l2) return pt + N(l2); if (l3) return r3 === ': ' ? N(l3) + r3 : m; if (m === 'H closes') return N('H') + ' closes'; if (!c) return m;
      if (m[0] === 'A') return 'Aim with the right stick and press ' + b('RT') + ' to hit'; if (/drag/.test(m)) return 'Aim with the right stick and hold ' + b('RT') + ' to build. ' + b('LT') + ' removes';
      if (/place/.test(m)) return 'Aim with the right stick and press ' + b('RT') + '. ' + b('B') + ' cancels'; if (/now/.test(m)) return b('RT') + ' now'; if (/Hold/.test(m)) return 'Hold ' + b('RT'); if (/shelter/.test(m)) return 'Move the aim with the left stick and press ' + b('A') + ' on another shelter'; return 'sinks, press ' + b('RT');
    });
  },
  // cada texto guarda o original, para poder ir e voltar entre teclado e controle
  no(n) {
    if (n._r !== n.data) n._o = n.data; const pai = n.parentElement; if (!pai || pai.closest('#ajT')) return; const o = n._o, q = pai.tagName; let r = o;
    if (this.muda()) { if (q === 'KBD' || q === 'U') { const k = { 'Space': 'Space', Shift: 'ShiftLeft' }[o] || (/^[A-Z]$/.test(o) ? 'Key' + o : ''); if (k) r = k === 'ShiftLeft' && this.controle ? 'L3' : this.nome(k); else if (o === 'Mouse' && this.controle) r = 'Right stick and ' + this.botao('RT'); else if (/^\d$/.test(o) && this.controle) r = q === 'KBD' ? o === '1' ? this.botao('LB') : this.botao('RB') : ''; } else r = this.txt(o); }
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
