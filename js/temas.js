'use strict';
// Um tema para cada chefe: melodia escrita para ele, instrumentos próprios, caminho de acordes e uma entrada. Tudo tocado na hora pelo navegador, sem nenhum arquivo de som.
// Melodia: quatro compassos de 16 passos. 0 a 9 e a até f são graus da escala, z y x ficam abaixo do zero, ponto segura a nota, hífen é silêncio.
const Temas = {
  // timbres: ondas [forma, múltiplo, força], a ataque, r soltura, vib vibrato, br sopro, lp filtro, pl corda dedilhada (segundos)
  I: {
    assobio: { o: [['sine', 1, 1], ['sine', 2, .05]], a: .03, r: .12, vib: .014, br: .3, v: 1.1, oi: 12 }, flauta: { o: [['sine', 1, 1], ['triangle', 2, .2]], a: .05, r: .14, vib: .008, br: .25, v: 1 }, ney: { o: [['triangle', 1, .8], ['sine', 3, .2]], a: .08, r: .2, vib: .013, br: .6, v: .95 },
    lira: { o: [['triangle', 1, 1], ['sine', 2, .4], ['sine', 3, .16]], pl: 1.1, v: 1.05 }, alaude: { o: [['sawtooth', 1, .7], ['triangle', 2, .3]], pl: .55, lp: 2400, v: 1 }, marimba: { o: [['sine', 1, 1], ['sine', 3.98, .28]], pl: .42, v: 1.35 }, viola: { o: [['sawtooth', 1, .6], ['sawtooth', 1.006, .5]], pl: .8, lp: 3200, v: .95 }, gelo: { o: [['sine', 1, 1], ['sine', 2.76, .3], ['sine', 5.4, .12]], pl: 1.5, v: 1 },
    rabeca: { o: [['sawtooth', 1, .8], ['sawtooth', 1.004, .4]], a: .05, r: .1, vib: .011, lp: 2600, v: .55 }, celo: { o: [['sawtooth', 1, .9], ['sawtooth', .997, .6]], a: .07, r: .16, vib: .009, lp: 1300, v: .8, oi: -12 }, trompa: { o: [['sawtooth', 1, .8], ['triangle', 1, .6]], a: .07, r: .16, lp: 1050, v: .8 }, trompete: { o: [['sawtooth', 1, .8], ['square', 1, .25]], a: .025, r: .08, vib: .005, lp: 3000, v: .5 }, tuba: { o: [['sawtooth', 1, 1], ['square', 1, .4]], a: .04, r: .1, lp: 620, v: 1.05, oi: -12 },
    orgao: { o: [['sine', 1, 1], ['sine', 2, .6], ['sine', 3, .3], ['sine', 4, .3]], a: .02, r: .1, v: .62 }, gaita: { o: [['sawtooth', 1, .5], ['square', 2, .2], ['sawtooth', 1.008, .4]], a: .015, r: .04, lp: 3400, v: .5 }, voz: { o: [['sawtooth', 1, .6], ['sawtooth', 1.007, .6]], a: .14, r: .25, vib: .012, bp: 900, v: 1.5 }, sinte: { o: [['square', 1, .5], ['square', 1.01, .4], ['sawtooth', .5, .3]], a: .008, r: .06, lp: 2200, v: .5 }, serra: { o: [['sawtooth', 1, .7], ['sawtooth', 1.02, .6], ['square', .5, .3]], a: .01, r: .06, lp: 1700, v: .62 }, sino: { o: [['sine', 1, 1], ['sine', 2, .45], ['sine', 3.01, .2], ['sine', 4.2, .1]], pl: 1.8, v: 1 }
  },
  // [quem canta, quem responde, acordes (um por compasso), acompanhamento, melodia, entrada]
  T: {
    // --- mata ---
    saci: ['assobio', 'marimba', '0230', 'danca', '4-5-7.5-4-2-4.--/4-5-7.9-7.5.4.--/9-7-9.7-5-4-2.--/0-2-4-2-0...----', 'assobio'],
    curupira: ['rabeca', 'marimba', '0340', 'galope', '0.0.3.2.0.0.4.3./5...4.3.2...0.--/0.0.3.2.5.4.3.2./3.2.0.z.0.....--', 'assobio'],
    iara: ['voz', 'lira', '0415', 'arpa', '4.....6.8...7.../6.....4.5......./4.....6.b...9.../8...7...6.......', 'lira'],
    boitata: ['gaita', 'serra', '0013', 'pulso', '0010001043104310/0010001057575434/7787778777654310/4310431001000---', 'fogo'],
    matinta: ['assobio', 'celo', '0350', 'vazio', '7.......8.7-----/5.......6.5-3.--/7.......a.8-----/6.5.3.1.0.......', 'assobio'],
    mula: ['trompete', 'serra', '0024', 'galope', '0-000-000-002.0-/0-000-000-004.3-/5-555-555-557.5-/4-432-320-000---', 'casco'],
    mapinguari: ['tuba', 'trompa', '0010', 'pisada', '0.......1......./3.....1.0......./7.......4......./3...1...0.......', 'rugido'],
    boiuna: ['voz', 'trompa', '0543', 'galope', '0...1.4...3.1.../0...1.4.5...4.../7...8.5...4.3.../4.3.1.0.........', 'braam'],
    anaconda: ['celo', 'marimba', '0021', 'pulso', '0..1..0..2..1.0./z..0..1..3..2.0./4..3..4..5..3.1./0..1..z..0......', 'braam'],
    boto: ['trompete', 'viola', '0415', 'danca', '--4.5.6.8..6.4--/--5.6.8.9..8.6--/--b.9.8.6..8.5--/4..5..3.2.4.0.--', 'viola'],
    cuca: ['orgao', 'marimba', '0143', 'danca', '0-3-1-4-3-1-0---/0-3-1-4-6-5-3---/7-6-5-4-3-4-5---/6-4-3-1-0-1-0---', 'riso'],
    jacareacu: ['tuba', 'rabeca', '0031', 'pisada', '0---0-1-3---1-0-/0---0-1-5---4-3-/7---7-5-4---3-1-/0---1---z---0---', 'rugido'],
    barao: ['trompete', 'orgao', '0400', 'marcha', '0.--0.--2.4.2.0-/4.--4.--5.7.5.4-/9.--9.--7.5.4.2-/4.5.4.2.0...--0-', 'ferro'],
    itaguacu: ['trompa', 'gelo', '0035', 'pisada', '0...4...3...0.../0...4...5...7.../9...7...5...4.../3...1...0.......', 'pedra'],
    arata: ['voz', 'sino', '0514', 'arpa', '4...6.7.8.....7./6...4.3.4......./b...a.9.8.....6./7...6.4.6.......', 'sino'],
    comandante: ['sinte', 'gelo', '0101', 'pulso', '0-7-0-7-1-8-1-8-/0-7-3-a-1-8-6-5-/7-e-7-e-8-f-8-f-/a-8-7-5-3-1-0-0-', 'nave'],
    teju: ['gaita', 'celo', '0342', 'galope', '0-2-3-0-2-3-5-4-/0-2-3-0-2-3-7-5-/7-5-7-8-7-5-4-2-/3-4-3-2-0-2-0---', 'rugido'],
    // --- Egito ---
    sobek: ['tuba', 'ney', '0013', 'pisada', '0...1...0.1.3.../4...3...1.3.0.../7...5...4.5.3.../1...3...0.......', 'braam'],
    bastet: ['alaude', 'flauta', '0143', 'danca', '7.87545.4345--4-/7.878a8.7545--4-/b.a8a87.8757--5-/4543134.0-0-0---', 'alaude'],
    tot: ['lira', 'marimba', '0246', 'arpa', '0-1-2-3-4-5-6-7-/8-6-7-5-6-4-5-3-/7-9-8-a-9-b-a-c-/b-a-9-8-7-4-7---', 'relogio'],
    anubis: ['ney', 'voz', '0045', 'vazio', '4.........5.4.../3.........4.1.../7.........8.7.../5...4.1.0.......', 'coracao'],
    horus: ['trompete', 'trompa', '0415', 'galope', '0..4..7...b.a.7./9..7..4...6.5.4./7..b..e...d.b.9./a..9..8...7.....', 'grito'],
    isis: ['voz', 'lira', '0326', 'arpa', '4...3.4.6...4.../2...1.2.4......./7...6.7.9...8.../6...4.3.4.......', 'lira'],
    osiris: ['orgao', 'ney', '0230', 'vazio', '2.....1.0......./3.....2.4......./7.....5.4.....3./2.....1.0.......', 'sino'],
    seth: ['serra', 'ney', '0101', 'galope', '0001000300010006/0001000365310---/7778777a7778777d/b.a.8.7.6.3.1.0.', 'trovao'],
    ra: ['trompa', 'sino', '0354', 'marcha', '4..4..5...7...../8..7..5...4...../b..b..c...a...../8..7..8...7.....', 'braam'],
    cleopatra: ['alaude', 'voz', '0341', 'danca', '4.5.4.3.4...1.../3.4.3.1.0...--1-/7.8.7.5.8.7.5.4./5.4.3.1.4.3.1.0.', 'relogio'],
    ammit: ['celo', 'tuba', '0110', 'pisada', '0--1--0-3--1--0-/0--1--4-6--5--4-/7--6--5-4--3--1-/0--0--1-0-------', 'coracao'],
    // --- Grécia ---
    hermes: ['flauta', 'lira', '0312', 'arpa', '5678789a9878565-/7565454342320-2-/5678789abcba9a9-/7898767545205---', 'flauta'],
    dioniso: ['gaita', 'viola', '0130', 'danca', '4..5..4.3..4..1./0..1..3.4......./7..8..7.5..4..3./4..3..1.0..-0-0-', 'riso'],
    demeter: ['rabeca', 'lira', '0354', 'arpa', '4...2...3...4.../6...5...4......./7...9...8...7.../5...3...4.......', 'lira'],
    artemis: ['lira', 'flauta', '0341', 'galope', '5-7-8---7-8-a---/5-7-8---9-8-7---/a-c-d---c-a-8---/7-8-7-5-4-5-----', 'arco'],
    apolo: ['lira', 'voz', '0415', 'arpa', '7.9.b.9.8.a.8.6./7.9.b.d.c...b.../e.d.b.9.a.b.8.6./7.4.6.5.4.......', 'lira'],
    hefesto: ['trompa', 'gelo', '0013', 'marcha', '0--0--1-3---1---/0--0--1-5---4---/7--7--5-4---3---/1--3--1-0---0---', 'ferro'],
    ares: ['trompete', 'tuba', '0010', 'marcha', '0-0000-0-3-1-0--/0-0000-0-4-3-1--/7-7777-7-8-7-5--/4-4431-1-0-0-0--', 'braam'],
    afrodite: ['voz', 'lira', '0514', 'arpa', '8.....7.6.....4./5.....6.4......./b.....a.9.....8./7...8.6.4.......', 'mar'],
    atena: ['trompa', 'flauta', '0364', 'marcha', '0.2.4...3.4.6.../5.4.3...2.3.4.../7.9.b...a.9.8.../9.7.6.4.7.......', 'trompa'],
    poseidon: ['trompa', 'voz', '0243', 'onda', '0.....3.5.....3./2.....4.7......./a.....8.7.....5./3...2...0.......', 'mar'],
    hades: ['orgao', 'voz', '0130', 'vazio', '0.......4...3.../1.......3......./7.......6...4.../3...1...0.......', 'sino'],
    caronte: ['celo', 'gelo', '0143', 'onda', '4.....3.1.....0./3.....1.0......./7.....5.4.....3./1.....z.0.......', 'mar'],
    cerbero: ['serra', 'tuba', '0034', 'galope', '0--0--0-3-3-1-1-/0--0--0-4-4-3-3-/7--5--4-7-5-4-3-/4--3--1-0-0-0---', 'rugido'],
    minos: ['orgao', 'trompete', '0341', 'marcha', '4...4.3.2...1.../3...3.2.1...0.../7...7.6.5...4.../5.4.3.2.0---0---', 'sino'],
    trivia: ['flauta', 'alaude', '0531', 'danca', '3-1-0-1-3-4-3---/5-4-3-1-4-3-1---/7-5-4-5-8-7-5---/4-3-1-3-0-0-0---', 'fogo'],
    megera: ['voz', 'serra', '0101', 'pulso', '7.6.7.6.8.....7./5.4.5.4.6.....5./b.a.b.a.c.....a./8.7.5.4.1...0...', 'grito'],
    tanatos: ['sino', 'celo', '0432', 'vazio', '5-------4-------/3-------2---1---/7-------5-------/4---2---0-------', 'relogio'],
    tifao: ['serra', 'trompa', '0143', 'galope', '0.1.0.4.0.1.0.5./0.1.0.7.8.7.5.4./7.8.7.b.7.8.7.c./b.8.7.5.4.3.1.0.', 'trovao'],
    hera: ['trompete', 'voz', '0341', 'marcha', '4.3.4.5.7.....5./4.3.1.3.4......./8.7.8.a.b.....8./7.5.4.3.4.......', 'trompa'],
    cronos: ['tuba', 'sino', '0143', 'pisada', '0...0...4...3.../1...1...5...4.../7...7...8...5.../4...3...1...0...', 'relogio'],
    zeus: ['trompete', 'voz', '0523', 'galope', '0.0.5...4.2.3.../2.0.7...5...4.../a.a.f...d.c.a.../7.8.7.5.a.......', 'trovao'],
    // --- Norte ---
    skadi: ['gelo', 'rabeca', '0342', 'galope', '7---5-7-8---7-5-/4---2-4-5-------/c---a-c-d---c-a-/8-7-5-4-5-------', 'gelo'],
    fenrir: ['celo', 'serra', '0014', 'galope', '0.....0.1.0.4.../0.....0.1.5.4.../7.....7.8.7.4.../3.1.0.z.0.......', 'uivo'],
    freia: ['voz', 'viola', '0364', 'danca', '4.6.7...6.4.5.../3.4.5...4......./9.b.a...9.7.8.../7.6.4.3.4.......', 'viola'],
    loki: ['viola', 'gaita', '0110', 'danca', '0-1-4-3-7-5--4--/1-3-0-5-4-8--7--/b-a-8-7-5-8-4-3-/5-1-4-0-3-0-0---', 'riso'],
    thor: ['trompa', 'trompete', '0243', 'marcha', '0...0.3.5...3.../4...3.2.0......./5...5.8.a...8.../7...5.3.5.......', 'trovao'],
    heimdall: ['trompa', 'gelo', '0415', 'arpa', '0...4...7......./8...7...4......./b...9...7...8.../6...4...7.......', 'trompa'],
    jorm: ['tuba', 'voz', '0131', 'onda', '0.1.3.1.0.z.0.../0.1.3.4.5.4.3.../7.8.a.8.7.5.4.../3.4.3.1.0.......', 'mar'],
    hel: ['gelo', 'voz', '0341', 'vazio', '4...3...0......./5...4...1......./7...6...3...4.../1...3...0.......', 'gelo'],
    odin: ['rabeca', 'trompa', '0356', 'galope', '4..5..4.3..1..0./3..4..5.7......./b..c..b.a..8..7./6..5..4.7.......', 'trompa'],
    // --- Mar das Caraíbas ---
    calico: ['rabeca', 'gaita', '0350', 'danca', '4-5-7-7-9-7-5-4-/5-7-9-9-b-9-7---/9-b-c-b-9-7-5-4-/5-4-2-4-0-------', 'viola'],
    anne: ['viola', 'rabeca', '0342', 'galope', '7.7.8.7.5.4.5.../4.4.5.4.2.0.2.../7.9.b.9.8.7.8.../5.4.2.4.0.......', 'ferro'],
    barba: ['trompa', 'serra', '0143', 'pisada', '0...0.1.4...1.../0...5.4.1...0.../7...7.8.b...8.../5.4.1...0.......', 'fogo'],
    souc: ['voz', 'marimba', '0110', 'danca', '4-1-0-1-4-5-7---/8-7-5-4-5-4-1---/b-8-7-8-b-c-b---/7-5-4-1-0-------', 'riso'],
    lusca: ['tuba', 'marimba', '0131', 'onda', '0.3.1.0...z.0.../0.3.5.4.3.1.0.../7.a.8.7...5.4.../3.1.0.z.0.......', 'mar'],
    bart: ['trompete', 'orgao', '0453', 'marcha', '4...7.7.9.7.5.../4...5.5.7.5.4.../b...b.c.b.9.7.../5.4.5.7.4.......', 'trompa'],
    decken: ['orgao', 'voz', '0341', 'vazio', '4...3...1...0.../5...4...3...1.../8...7...5...4.../3...1...0.......', 'sino'],
    kraken: ['celo', 'tuba', '0121', 'galope', '0.0.1.0.3.1.0.../0.0.1.3.4.3.1.../7.7.8.7.a.8.7.../5.4.3.1.0.......', 'rugido'],
    jones: ['orgao', 'trompete', '0164', 'marcha', '0.0.4.0.5.4.1.../0.0.4.7.8.7.4.../7.7.b.7.c.b.8.../9.8.7.4.5.1.0...', 'sino'],
    surtur: ['trompete', 'serra', '0154', 'marcha', '0.0.1.4.5.4.1.../0.0.1.7.8.7.5.../7.7.8.b.c.b.8.../a.8.7.5.4.1.0...', 'fogo']
  },
  // tom, escala e andamento de quem ainda não tinha
  NOVO: { barao: [41, 'menor', 104, [0, 0, 2, 0, 3, 0, 2, 0], 'D.T.D.T.D.T.DTTT'], itaguacu: [36, 'dorico', 84, [0, 0, 4, 0, 0, 3, 0, 1], 'D...D.T.D...D.TT'], arata: [48, 'lidio', 120, [0, 4, 0, 5, 1, 4, 6, 4], 'D.kTD.kTD.kTDkTT'], anaconda: [37, 'dorico', 98, [0, 1, 0, 2, 0, 1, 3, 1], 'D..k..T.D.k.T.k.'], boto: [48, 'lidio', 116, [0, 4, 1, 4, 0, 4, 5, 4], 'D.kkT.k.D.DkT.k.'], cuca: [43, 'negro', 128, [0, 4, 1, 4, 0, 3, 1, 5], 'D.kTk.D.TkD.T.k.'], jacareacu: [34, 'negro', 92, [0, 0, 1, 0, 0, 0, 3, 1], 'D...T.D.D..DT...'], comandante: [42, 'negro', 140, [0, 0, 7, 0, 0, 7, 1, 0], 'D.s.T.s.D.D.T.ss'] },
  // ---------- tocar ----------
  nota(nome, n, at, dur, vol) {
    const I = this.I[nome], M = Musica, c = Som.ctx, f = M.hz(n + (I.oi || 0)), t = M.t0 + at, d = I.pl ? I.pl : dur; let g;
    if (I.pl) { g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * I.v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d); } else g = M.env(at, d, vol * I.v, Math.min(I.a, d * .4), Math.min(I.r, d * .4));
    let s = g; if (I.lp || I.bp) { s = M.filtro(I.bp ? 'bandpass' : 'lowpass', I.bp || I.lp, I.bp ? 1.6 : .8); if (I.lp && I.pl) { s.frequency.setValueAtTime(I.lp, t); s.frequency.exponentialRampToValueAtTime(I.lp * .3, t + d); } s.connect(g); } g.connect(M.b); const O = [];
    for (const [w, k, v] of I.o) { let q = s; if (v !== 1) { q = c.createGain(); q.gain.value = v; q.connect(s); } O.push(M.osc(w, f * k, at, d, q)); }
    if (I.vib && d > .22) { const vb = c.createOscillator(), vg = c.createGain(); vb.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * I.vib, t + Math.min(.7, d)); vb.connect(vg); for (const o of O) vg.connect(o.frequency); vb.start(t); vb.stop(t + d); } if (I.br) M.sopro(at, d, f * 2, vol * I.br * .5, 3);
  },
  // muitas notas curtas seguidas com um só oscilador por voz: soa igual e pesa bem menos no celular
  linha(V, N, dur, lp) {
    const M = Musica, c = Som.ctx, l = M.filtro('lowpass', lp), g = c.createGain(); g.gain.setValueAtTime(0, M.t0); l.connect(g).connect(M.b);
    for (const [n, at, d, v] of N) { const t = M.t0 + at; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v, t + d * .45); g.gain.linearRampToValueAtTime(0, t + d); }
    for (const [w, k, det, v] of V) { let q = l; if (v !== 1) { q = c.createGain(); q.gain.value = v; q.connect(l); } const o = M.osc(w, M.hz(N[0][0]) * k, 0, dur, q, det); for (const [n, at] of N) o.frequency.setValueAtTime(M.hz(n) * k, M.t0 + at); }
  },
  le(s) { // compasso escrito -> [grau, início, duração]
    const L = []; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '.') { if (L.length && L[L.length - 1][3] === i) { L[L.length - 1][2]++; L[L.length - 1][3]++; } } else if (c !== '-') L.push([c >= 'x' ? 'zyx'.indexOf(c) * -1 - 1 : parseInt(c, 16), i, 1, i + 1]); } return L;
  },
  ENTRA: {
    assobio() { Temas.nota('assobio', 74, 0, .3, .12); Temas.nota('assobio', 81, .3, .5, .12); }, fogo() { Musica.sopro(0, 1.1, 300, .3, .7, 3200); Musica.batida(0, .8, 1400, .3); }, casco() { for (let i = 0; i < 8; i++) Musica.batida(i * .11, .05, i % 2 ? 1500 : 1100, .1 + i * .035, 'bandpass'); },
    rugido() { Musica.sub(0, 1.2, 95, 34, .5); Musica.batida(0, 1, 420, .4); }, braam() { Musica.braam(0, .24, 26); }, lira(r) { [0, 7, 12, 16, 19, 24].forEach((n, i) => Temas.nota('lira', r + 12 + n, i * .07, 1, .08)); }, viola(r) { [0, 7, 12, 14, 19].forEach((n, i) => Temas.nota('viola', r + 12 + n, i * .05, 1, .08)); }, alaude(r) { for (let i = 0; i < 7; i++) Temas.nota('alaude', r + 24 + i % 2, i * .08, .3, .05 + i * .01); },
    riso() { for (let i = 0; i < 6; i++) Temas.nota('marimba', 79 - i * 2 + i % 2 * 3, i * .09, .2, .09); }, ferro() { for (const t of [0, .28]) { Temas.nota('gelo', 71, t, .5, .1); Musica.batida(t, .12, 3400, .3, 'bandpass'); } }, pedra() { Musica.batida(0, 1.1, 240, .6); Musica.tambor(0, .5, 54); Musica.tambor(.4, .5, 48); }, sino(r) { Musica.sino(r + 12, 0, .16, 4); Musica.sino(r + 19, .04, .08, 3); },
    nave() { Musica.sobe(0, 1, .06); Musica.zumbido(0, 1.4, .02); }, relogio() { for (let i = 0; i < 6; i++) Musica.batida(i * .2, .03, i % 2 ? 4200 : 3000, .22, 'bandpass'); }, coracao() { Musica.coracao([0, .7], .55); }, grito() { Musica.sopro(0, .8, 2600, .2, 5, 1100); Temas.nota('trompete', 84, 0, .5, .05); }, trovao() { Musica.trovao(0, .45); }, flauta(r) { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => Temas.nota('flauta', r + 12 + n, i * .055, .09, .1)); },
    arco() { Temas.nota('alaude', 50, 0, .3, .16); Musica.sopro(.05, .4, 3000, .14, 2, 900); }, mar() { Musica.sopro(0, 2, 300, .24, .6, 1500); }, trompa(r) { Temas.nota('trompa', r + 12, 0, .5, .13); Temas.nota('trompa', r + 19, .45, 1, .14); }, gelo() { for (let i = 0; i < 7; i++) Temas.nota('gelo', 96 - i * 3, i * .06, 1, .05); }, uivo() { const M = Musica, g = M.env(0, 1.9, .13, .3, .7), o = M.osc('triangle', 220, 0, 1.9, g), t = M.t0; g.connect(M.b); o.frequency.setValueAtTime(220, t); o.frequency.linearRampToValueAtTime(440, t + .6); o.frequency.linearRampToValueAtTime(300, t + 1.9); }
  },
  // acompanhamento: a = acorde do compasso, p = duração de um passo, f = fase da luta
  AC: {
    arpa(a, p, f) { const L = [0, 1, 2, 3, 2, 1, 2, 3]; L.forEach((i, j) => Temas.nota('lira', i === 3 ? a[0] + 12 : a[i], j * p * 2, .5, .034)); }, danca(a, p) { for (const i of [2, 6, 10, 14]) for (const n of a) Temas.nota('viola', n, i * p, .2, .024); }, galope(a, p) { const N = []; for (let i = 0; i < 16; i++) if (i % 4 !== 1) N.push([a[0] - 12 + (i % 8 === 6 ? 7 : 0), i * p, p * .85, i % 4 ? .035 : .055]); Temas.linha([['sawtooth', 1, 0, 1], ['sawtooth', 1.004, 0, .6]], N, p * 16, 1300); },
    marcha(a, p) { for (const i of [0, 4, 8, 12]) for (const n of a) Temas.nota('trompa', n, i * p, p * 1.6, .03); for (const i of [2, 3, 6, 7, 10, 11, 14, 15]) Musica.batida(i * p, .05, 2200, .05, 'bandpass'); }, pulso(a, p) { const N = []; for (let i = 0; i < 16; i += 2) N.push([a[0] - (i % 4 ? 0 : 12), i * p, p * 1.4, .03]); Temas.linha([['sawtooth', 1, 0, 1], ['square', .5, 6, .4]], N, p * 16, 1700); }, pisada(a, p) { for (const i of [0, 8]) { Musica.tambor(i * p, .32, 58); for (const n of a) Temas.nota('trompa', n - 12, i * p, p * 5, .04); } },
    onda(a, p) { [0, 1, 2, 3, 4, 3, 2, 1].forEach((i, j) => Temas.nota('gelo', a[i % 3] + (i > 2 ? 12 : 0), j * p * 2, .7, .022 + i * .003)); Musica.sopro(0, p * 15, 260, .07, .6, 900); }, vazio(a, p) { Musica.cordas(a.map(n => n - 12), 0, p * 16, .06, { f0: 240, f1: 620, sobe: p * 6, cai: p * 4 }); }
  },
  toca(k, b) {
    const M = Musica, q = M.CHEFE[k], T = this.T[k], n = M.n, E = M.ESC[q[1]], hp = b && b.maxhp ? b.hp / b.maxhp : 1, f = hp < .33 ? 2 : hp < .66 ? 1 : 0, r = q[0] + (f > 1 ? 2 : 0), p = 15 / (q[2] * (1 + f * .05)), C = p * 16, c = n % 4, [cor, cor2, pg, est, mel, ent] = T, h = +pg[c], g = i => M.g(r, E, i), v = this.G[k] || 1, m0 = M.b;
    const sai = Som.ctx.createGain(); sai.gain.value = v; sai.connect(m0); M.b = sai; try {
      if (!n) this.ENTRA[ent](r); const B = q[3];
      const bx = []; for (let i = 0; i < 8; i++) bx.push([g(B[i] + h) - (h > 3 && r > 40 ? 12 : 0), i * p * 2, p * 1.8, .15]); this.linha([['sawtooth', 1, -6, 1], ['square', .5, 5, 1]], bx, C, 480 + f * 320);
      M.derbake(q[4], 0, p, .19); M.tambor(0, .32, 76); if (f) { M.tambor(p * 8, .26, 76); M.derbake('kskskskskskskskT', 0, p, .09); } if (f > 1) { M.tambor(p * 12, .28, 90); M.tambor(p * 14, .32, 90); } if (c === 3 && n) for (const i of [12, 13, 14, 15]) M.batida(i * p, .08, 900 + i * 60, .1 + (i - 12) * .04);
      const base = g(h) > 45 ? 0 : 12, a = [g(h) + base, g(h + (E.length === 5 ? 1 : 2)) + base, g(h + (E.length === 5 ? 3 : 4)) + base]; this.AC[est](a, p, f);
      const volta = (n / 4 | 0), L = this.le(mel.split('/')[c]), alto = r < 42 ? 24 : 12, dobra = f > 1 || volta % 3 === 2;
      if (n > 0 || L.length < 5) for (const [i, at, d] of L) { const N = g(i) + alto; this.nota(volta % 2 && !f ? cor2 : cor, N, at * p, d * p * .96, .1); if (dobra) this.nota(cor2, N + (this.I[cor2].oi === -12 ? 12 : -12), at * p, d * p * .96, .055); else if (f && d > 1) this.nota(cor2, g(i + (E.length === 5 ? 1 : 2)) + alto, at * p, d * p * .9, .045); }
      if (volta % 2 && !f) M.cordas(a, 0, C, .045, { f0: 500, f1: 1400, sobe: .3, cai: .4 }); if (f > 1) M.cordas(a.map(x => x + 12), 0, C, .05, { f0: 900, f1: 2400, sobe: .2, cai: .3 });
    } finally { M.b = m0; } return C;
  },
  G: {} // volume de cada tema, medido para todos soarem com a mesma força
};
for (const k in Temas.NOVO) Musica.CHEFE[k] = Temas.NOVO[k];
{ const l = Musica.luta; Musica.luta = function (k, b) { return Temas.T[k] && this.CHEFE[k] ? Temas.toca(k, b) : l.call(this, k, b); }; }
