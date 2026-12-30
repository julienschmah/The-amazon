'use strict';
// Inventário: o herói vestido, os espaços de equipamento, a comparação das armas com os números de verdade e a barra de armas.
// Nenhum número é escrito à mão: tudo sai de WEAPONS, ARMOR, dmgMul e da árvore, do mesmo jeito que o golpe calcula.
const Inv = {
  pag: 'e', aba: 'arma', sel: '', tecla: 0, ult: 'e', vira: null, golpe: 0, t0: 0,
  SLOT: [['cabeca', 'Cabeça'], ['peito', 'Peito'], ['braco', 'Braço'], ['pes', 'Pés']],
  ABAS: [['arma', 'Armas'], ['armadura', 'Armaduras'], ['reliquia', 'Relíquias'], ['comida', 'Comida'], ['material', 'Materiais']],
  VAZIO: { arma: 'Você ainda não tem armas. Abra Fabricar para fazer a primeira.', armadura: 'Você ainda não tem armaduras. Abra Fabricar para fazer uma.', reliquia: 'Os chefes deixam relíquias quando caem. Vença um para ganhar a primeira.', comida: 'Sem comida nem remédio. Colha frutas ou asse carne no fogo.', material: 'Junte madeira, pedra e fibras pelo caminho.' },
  tipo(k) { const d = ITEMS[k]; return d.w ? 'arma' : ARMOR[k] ? 'armadura' : d.eat || d.drink || d.hp || d.mana || d.sonho || d.bf ? 'comida' : d.keep ? 'reliquia' : 'material'; },
  tenho(a) { const i = G.p.inv; return Object.keys(ITEMS).filter(k => i[k] > 0 && this.tipo(k) === a); },
  pc: v => pcA(v) + '%',
  // o texto do item sem os números de fábrica, porque os de verdade aparecem ao lado
  frase(k) { return (ITEMS[k].d || '').replace(/(^|[ ,.])(Dano|dano) \d+(,? e )?/g, (m, a, b, e) => e ? a : a.trim()).replace(/^Arma\. |^Relíquia\. /, '').replace(/^(Cabeça|Peito|Braço|Pés|Escudo|Armadura para o peito|Armadura para a cabeça)(, |\. ?)/, '').replace(/(Corta|Protege) \d+%( do dano)?(,? (e|mas) |, |\. ?|$)/, '').replace(/\.\s*\./g, '.').replace(/^[.,\s]+|[.,\s]+$/g, '').replace(/\. [a-zà-ú]/g, c => c.toUpperCase()).replace(/^./, c => c.toUpperCase()); },
  // ---------- armas ----------
  bate() { return (poder('mula') ? 1.3 : 1) * (tem('penamaat') ? 1.12 : 1) * (tem('coracaotifao') ? 1.15 : 1); }, // o que hitEnt soma em todo golpe
  critico: () => .06 * sk('m8') + .07 * sk('d8'),
  arma(k) {
    const w = WEAPONS[k], L = !w.shot, u = w.dmg * dmgMul(L ? 'm' : 'p') * this.bate(), n = w.pellets || (w.shot === 'ondag' || w.shot === 'chaman' ? 3 : 1), c = 1 + this.critico();
    // corpo a corpo: três golpes seguidos valem 1 + 1 + 1,35, e a pausa do terceiro é 25% maior (sensacao.js)
    const comb = L && k !== 'vara' ? 3.35 / 3.25 : 1, giro = L ? 1 + (sk('f3') ? .125 : 0) + (sk('g6') ? (.4 + .3 * sk('g6')) / 5 : 0) : 1;
    const onda = this.bate() * ((w.wave || 0) * dmgMul('m') + (k === 'espadasurtur' ? 26 : k === 'remocaronte' ? 20 : k === 'tochashecate' ? 15 : k === 'cetrominos' ? 74 / 3 : 0)); // a onda, as chamas e o raio também acertam quem está perto
    return { k, L, n, um: u, dano: u * n, dps: (u * n * giro + onda) / w.cd * comb * c, vel: 1 / w.cd * (L && k !== 'vara' ? 3 / 3.25 : 1), alc: (L ? w.reach : w.pellets ? w.spd * .42 : w.shot === 'mjoln' ? w.spd * .46 : w.spd * 1.05) / T, larg: L ? Math.min(360, w.arc * 360 / Math.PI) : 0, arv: L ? w.chop : 0, roc: L ? w.mine : 0 };
  },
  LINHAS: [['dano', 'Dano por golpe', v => Math.round(v)], ['dps', 'Dano por segundo', v => Math.round(v)], ['vel', 'Golpes por segundo', v => pcA(v)], ['alc', 'Alcance', v => pcA(v) + ' m'], ['larg', 'Largura do golpe', v => Math.round(v) + '°'], ['arv', 'Cortar árvore', v => Math.round(v)], ['roc', 'Quebrar rocha', v => Math.round(v)]],
  habil(k) { // o que a arma faz além do dano
    const w = WEAPONS[k], m = dmgMul(w.shot ? 'p' : 'm'), b = this.bate(), N = v => Math.round(v), o = [], s = w.shot; if (k === 'vara') return ['Serve para pescar: mire na água e ataque para lançar a linha'];
    if (!s) o.push(`O terceiro golpe seguido é o forte: ${N(w.dmg * m * b * 1.35)} de dano`);
    if (w.pellets) o.push(`Solta ${w.pellets} chumbos de ${N(w.dmg * m * b)}. De perto todos acertam o mesmo alvo`);
    if (s === 'ondag') o.push(`Lança três ondas de ${N(w.dmg * m * b)}`); if (s === 'chaman') o.push(`Solta três chamas de ${N(w.dmg * m * b)} que procuram o inimigo`); if (s === 'gungnirn') o.push('Procura o inimigo sozinha');
    if (w.fire && !s) o.push(`Põe fogo por ${pcA(w.fire)} s: 4 de dano a cada 0,6 s`);
    const ven = w.poison || (k === 'chicotemegera' ? 4 : 0); if (ven) o.push(`Envenena por ${ven} s: 7 de dano por segundo, e o inimigo anda mais devagar`);
    if (['trovao', 'luarg', 'raiog', 'gelon', 'gungnirn', 'mjoln'].includes(s) || k === 'besta') o.push('Atravessa e acerta a fila inteira'); if (s === 'mjoln') o.push('Volta para a mão e pode acertar de novo na volta'); if (s === 'gelon') o.push('Deixa o inimigo lento por 1,6 s');
    if (w.blast) o.push(`Explode e causa ${N(w.dmg * .7 * m * b)} em quem está em volta`); if (s === 'uvag') o.push(`Estoura e causa ${N(w.dmg * .5 * m * b)} em quem está em volta`); if (s === 'selominos') o.push(`Três selos no mesmo inimigo chamam um raio de ${N(74 * b)}`);
    if (w.wave) o.push(`Cada golpe solta uma onda de ${N(w.wave * m * b)}`); if (k === 'espadasurtur') o.push(`Cada golpe solta uma onda de fogo de ${N(26 * b)}`); if (k === 'remocaronte') o.push(`Cada golpe solta uma onda de ${N(20 * b)} que empurra longe`); if (k === 'tochashecate') o.push(`A cada quatro golpes solta três chamas de ${N(20 * b)}`);
    if (k === 'presafenrir') o.push('Cada acerto devolve 2,4 de vida'); if (k === 'tyrfing') o.push('Cada acerto devolve 3 de vida'); if (k === 'foiceanubis' || k === 'lancaares') o.push('Cada inimigo vencido devolve 6 de vida'); if (k === 'espadatanatos') o.push('Criatura comum com menos de 30% da vida cai na hora, e você ganha 6 de vida');
    if (/^tocha[egnv]?$/.test(k)) o.push('Ilumina a noite'); return o;
  },
  junto(k) { // o que relíquias, poderes e habilidades acrescentam a esta arma
    const w = WEAPONS[k], s = w.shot, o = [], c = this.critico(); if (k === 'vara') return o; if (c) o.push(`${Math.round(c * 100)}% de chance de dano em dobro (árvore)`); if (!s && sk('f3')) o.push('Todo quarto golpe gira e vale 1,5 vez (árvore)');
    if (poder('boitata')) o.push('Todo acerto queima (Fogo sagrado)'); if (!s && naGrecia() && tem('venenohidra')) o.push('Envenena por 3 s (Frasco de sangue da Hidra)'); if (!s && naNorte() && tem('coleiragarm')) o.push('Deixa o inimigo lento (Coleira de Garm)'); if (!s && tem('coleiracerbero')) o.push(`A cada três acertos, uma mordida de ${Math.round(30 * this.bate())} (Coleira de Cérbero)`); return o;
  },
  conta(k) { // de onde vem o dano
    const w = WEAPONS[k], b = Arvore.W0[k] ? Arvore.W0[k].dmg : w.dmg, m = dmgMul(w.shot ? 'p' : 'm'), o = [`${b} da arma`], P = v => '+' + Math.round((v - 1) * 100) + '%'; if (w.dmg > b) o.push(P(w.dmg / b) + ' da melhoria'); if (m > 1.004) o.push(P(m) + ' de nível, habilidades e efeitos'); if (poder('mula')) o.push('+30% da Força da mula'); if (tem('penamaat')) o.push('+12% da Pena de Maat'); if (tem('coracaotifao')) o.push('+15% do Coração de Tifão'); return o.join(', ');
  },
  // ---------- armaduras ----------
  corta() { let m = defMul() * (1 - .04 * sk('f7') - .05 * sk('g5')) * (1 - Math.min(.3, ((Arvore.rel || {}).def || 0) / 100)) * (1 - .02 * sk('n4')); if (tem('cintoaf')) m *= .92; return (1 - m) * 100; },
  com(s, k, f) { const p = G.p, e = p.eq, m = Dons.mapa(); p.eq = { [m]: Object.assign({}, e && e[m], { [s]: k }) }; try { return f(); } finally { p.eq = e; } },
  VEL: { ferradura: 12, sandaliab: 9, grevas: 9, botaferron: 9, botas: 6, sandalia: 6, sandaliag: 6, sandaliahermes: 6, botaspele: 6, galocha: 4 },
  // ---------- escolhas ----------
  escolhe(s, k) { const p = G.p, m = Dons.mapa(); p.eq = p.eq || {}; const e = p.eq[m] = p.eq[m] || {}; if (k === null) delete e[s]; else e[s] = k; Som.play('pick'); UI.dirty = true; save(); },
  melhores() { const p = G.p; if (p.eq) delete p.eq[Dons.mapa()]; let b = null, v = 0; for (const k of this.tenho('arma')) { if (k === 'vara') continue; const w = WEAPONS[k]; if (w.shot && !w.mana && !p.inv[w.ammo]) continue; const d = this.arma(k).dps; if (d > v) { v = d; b = k; } } if (b) p.w = this.sel = b; this.aba = 'arma'; Som.play('nivel'); UI.dirty = true; save(); },
  barra(k) { const p = G.p; p.fora = p.fora || {}; if (naMao().includes(k)) p.fora[k] = 1; else { p.fora[k] = 0; if (!naMao().includes(k)) { p.fora[k] = 1; UI.msg('A barra cabe dez armas. Tire uma antes.', '#ffd9a0'); } } Som.play('pick'); UI.dirty = true; save(); },
  acao(k) { // o botão principal de cada item
    const t = this.tipo(k), p = G.p; if (t === 'arma') { p.w = p.w === k ? 'punhos' : k; G.placing = null; this.golpe = 1; Som.play('pick'); UI.dirty = true; save(); } else if (t === 'armadura') { const s = ARMOR[k][0]; this.escolhe(s, worn(s) === k ? '' : k); } else { useItem(k); UI.dirty = true; }
  },
  verbo(k) { const d = ITEMS[k], t = this.tipo(k); return t === 'arma' ? G.p.w === k ? 'Guardar' : 'Pôr na mão' : t === 'armadura' ? worn(ARMOR[k][0]) === k ? 'Tirar' : 'Vestir' : d.build ? 'Colocar' : d.sonho ? 'Provar' : d.eat ? 'Comer' : d.drink ? 'Beber' : d.hp || d.mana ? 'Usar' : ''; },
  novas() { // peça nova e mais forte entra no corpo sozinha, mesmo que o lugar tivesse uma escolha antiga
    const p = G.p, m = Dons.mapa(), L = Object.keys(ARMOR).filter(k => p.inv[k]), a = this.vi; this.vi = { p, m, L }; const e = p.eq && p.eq[m]; if (!a || a.p !== p || a.m !== m || !e) return; for (const k of L) { const s = ARMOR[k][0]; if (!a.L.includes(k) && e[s] !== undefined && (!e[s] || !p.inv[e[s]] || ARMOR[k][1] > ARMOR[e[s]][1])) delete e[s]; }
  },
  chefe(k) { return Dons.lista().find(b => Dons.tem(b) && Dons.item(b) === k); },
  // ---------- a tela ----------
  pinta() {
    const a = document.activeElement, id = a && a.closest && a.closest('#invE') ? a.id : ''; this.monta(); const q = id && !touch.on && document.getElementById(id); if (q && q !== document.activeElement) q.focus({ preventScroll: true }); // quem usa setas ou controle não perde o lugar
  },
  monta() {
    const p = G.p; for (const b of $$('#invN button')) b.classList.toggle('on', b.dataset.pg === this.pag); $('#invE').hidden = this.pag !== 'e'; $('#invF').hidden = this.pag !== 'f'; if (this.pag !== 'e') return;
    let L = this.tenho(this.aba); this.st = {}; for (const k of this.tenho('arma')) this.st[k] = this.arma(k); this.st.punhos = this.arma('punhos'); this.ref = this.st[p.w] || this.st.punhos;
    if (this.aba === 'arma') L.sort((a, b) => this.st[b].dps - this.st[a].dps); else if (this.aba === 'armadura') { const o = this.SLOT.map(s => s[0]); L.sort((a, b) => o.indexOf(ARMOR[a][0]) - o.indexOf(ARMOR[b][0]) || ARMOR[b][1] - ARMOR[a][1]); } else if (this.aba === 'reliquia') L.sort((a, b) => raro(b) - raro(a));
    if (!L.includes(this.sel)) this.sel = this.aba === 'arma' && L.includes(p.w) ? p.w : L[0] || '';
    this.heroi(); $('#invT').innerHTML = this.ABAS.map(([a, n]) => `<button data-ab="${a}" id="ivT-${a}" class="${a === this.aba ? 'on' : ''}">${n} <small>${this.tenho(a).length}</small></button>`).join(''); this.lista(L); this.detalhe();
  },
  heroi() {
    const p = G.p, V = KITR().veste, a = this.ref, mao = Dons.mao();
    $('#invA').innerHTML = this.SLOT.map(([s, n], i) => { const k = worn(s); return `<button class="eq ${k ? '' : 'nao'} ${k && k === this.sel ? 'sel' : ''}" id="ivS-${s}" data-sl="${s}" title="${k ? ITEMS[k].n : n + ' sem proteção'}"><img src="${icon(k || V[i])}" alt=""><span><small>${n}</small><b>${k ? this.pc(ARMOR[k][1] * 100) : 'vazio'}</b></span></button>`; }).join('');
    $('#invB').innerHTML = `<button class="eq mao ${p.w === this.sel ? 'sel' : ''}" id="ivS-arma" data-sl="arma" title="${p.w === 'punhos' ? 'Mãos vazias' : ITEMS[p.w].n}"><img src="${icon(p.w === 'punhos' ? 'mao' : p.w)}" alt=""><span><small>Na mão</small><b>${Math.round(a.dano)}</b></span></button>` + mao.map((k, i) => `<button class="eq pod ${k ? '' : 'nao'}" id="ivS-p${i}" data-sl="dons" title="${k ? Dons.D[k].n : 'Espaço de poder vazio'}">${k ? `<img src="${icon('d_' + k)}" alt="">` : '<i>+</i>'}<span><small>Poder ${touch.on ? i + 1 : Teclas.nome('Key' + Dons.TECLA[i])}</small><b>${k ? Dons.D[k].cd + ' s' : 'vazio'}</b></span></button>`).join('');
    const vel = Math.round((ligeiro() + .05 * sk('m1')) * 100), bf = p.bf ? Object.keys(p.bf).filter(k => Oficina.EF[k]) : [];
    $('#invS').innerHTML = [['Vida', Math.ceil(p.hp) + ' / ' + Math.round(p.maxhp)], ['Encanto', Math.floor(p.mana) + ' / ' + Math.round(p.maxmana)], ['Proteção', this.pc(Math.round(this.corta()))], ['Velocidade', (vel >= 0 ? '+' : '') + vel + '%'], [touch.on ? 'Golpe' : 'Dano por golpe', Math.round(a.dano)], [touch.on ? 'Dano/s' : 'Dano por segundo', Math.round(a.dps)]].map(([n, v]) => `<div><small>${n}</small><b>${v}</b></div>`).join('') + (bf.length ? `<p>${bf.map(k => `${Oficina.EF[k][0]}: ${Oficina.EF[k][1]}, mais ${Math.ceil(p.bf[k] / 60)} min`).join('<br>')}</p>` : '') + '<button class="b2" id="ivMelhor">Equipar o melhor</button>';
  },
  lista(L) {
    const p = G.p, B = naMao(), top = this.aba === 'arma' && L.length > 1 ? L[0] : '', ref = this.ref; let slot = '';
    const H = L.map(k => {
      const d = ITEMS[k], r = raro(k), t = this.aba; let c = '', st = '', on = '', h = '';
      if (t === 'arma') { const s = this.st[k], w = WEAPONS[k], i = B.indexOf(k), q = s.dps - ref.dps; on = p.w === k; c = `<b>${Math.round(s.dano)}</b><small>${Math.round(s.dps)} por s ${on || Math.abs(q) < .5 ? '' : q > 0 ? '<u class="up">▲</u>' : '<u class="dn">▼</u>'}</small>`; st = on ? 'na mão' : i >= 0 ? touch.on ? 'na barra' : 'tecla ' + (i + 1) % 10 : 'guardada'; if (w.shot && !w.mana) st += ' · ' + (p.inv[w.ammo] || 0); }
      else if (t === 'armadura') { const s = ARMOR[k][0], u = worn(s), q = ARMOR[k][1] - (u ? ARMOR[u][1] : 0); on = u === k; c = `<b>${this.pc(ARMOR[k][1] * 100)}</b><small>proteção ${on || Math.abs(q) < .001 ? '' : q > 0 ? '<u class="up">▲</u>' : '<u class="dn">▼</u>'}</small>`; st = on ? 'vestida' : 'guardada'; if (s !== slot) { slot = s; h = `<h3>${this.SLOT.find(q => q[0] === s)[1]}</h3>`; } }
      else { if (p.inv[k] > 1 || t !== 'reliquia') c = `<em>${p.inv[k]}</em>`; if (t === 'reliquia') st = this.passiva(k) ? 'sempre ativa' : 'utilidade'; else st = this.verbo(k).toLowerCase(); }
      return h + `<button class="ic r${r} ${on ? 'on' : ''} ${k === this.sel ? 'sel' : ''} ${t}" id="iv-${k}" data-k="${k}" style="--r:${RAROS[r][1]}">${k === top ? '<i class="top">mais forte</i>' : ''}<img src="${icon(k)}" alt=""><span class="nm">${d.n}</span>${c ? `<span class="nu">${c}</span>` : ''}<span class="st">${st}</span></button>`;
    }).join(''); let ex = ''; const pw = this.aba === 'reliquia' ? LORD.filter(poder) : []; if (pw.length) ex = '<h3>Poderes dos muiraquitãs</h3><div class="mq">' + pw.map(k => `<p><b>${LEGENDS[k].power}.</b> ${LEGENDS[k].pd}</p>`).join('') + '</div>';
    $('#invG').innerHTML = (H || `<p class="vz">${this.VAZIO[this.aba]}</p>`) + ex;
  },
  passiva: k => /^Relíquia/.test(ITEMS[k].d || ''),
  melhora(k) { // o grau do item do chefe na árvore
    const b = this.chefe(k); if (!b || !Arvore.DE[b]) return ''; const id = 'I:' + b, r = sk(id), q = Arvore.podeC(id); return `<h4>Melhoria na árvore <span class="gr3">${[0, 1, 2].map(i => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span></h4>` + (r ? `<p>${Arvore.textoC(id, r)}</p>` : '') + (r < 3 ? `<p class="px"><b>Próximo grau:</b> ${Arvore.textoC(id, r + 1)}</p>${q ? `<p class="px">${q}. Custa ${Arvore.preco(r)} de essência, e você tem ${Arvore.livre()}.</p>` : `<button class="b2" id="ivSobe" data-id="${id}">Melhorar por ${Arvore.preco(r)} de essência (você tem ${Arvore.livre()})</button>`}` : '');
  },
  linha(n, v, u, max, dif, bom) { return `<div class="ln"><span>${n}</span><b>${v}</b><em class="${dif ? bom ? 'up' : 'dn' : ''}">${dif || ''}</em><i><s style="width:${clamp(u / (max || 1), 0, 1) * 100}%"></s></i></div>`; },
  detalhe() {
    const E = $('#invD'), k = this.sel, p = G.p; if (this.dk !== k) { E.scrollTop = 0; this.dk = k; } if (!k) { E.innerHTML = ''; return; } const d = ITEMS[k], t = this.tipo(k), r = raro(k), vb = this.verbo(k), UL = L => L.length ? '<ul>' + L.map(x => `<li>${x}.</li>`).join('') + '</ul>' : '', fr = this.frase(k); let h = '', sub = RAROS[r][0], bt = vb ? `<button id="ivAcao">${vb}</button>` : '';
    if (t === 'arma') {
      const s = this.st[k], w = WEAPONS[k], ref = this.ref, eu = p.w === k, T1 = Object.values(this.st), ju = this.junto(k); sub += s.L ? ' · corpo a corpo' : ' · de longe'; bt += `<button class="b2" id="ivBarra">${naMao().includes(k) && !(p.fora && p.fora[k] === 1) ? 'Tirar da barra' : 'Pôr na barra'}</button>`;
      h += `<p class="cmp">${eu ? 'Esta é a arma que está na sua mão.' : 'Comparada com ' + (p.w === 'punhos' ? 'as mãos vazias' : ITEMS[p.w].n) + ':'}</p>`;
      for (const [c, n, f] of this.LINHAS) { if (!s[c] && (eu || !ref[c])) continue; const R = c === 'vel' || c === 'alc' ? 10 : 1, q = (Math.round(s[c] * R) - Math.round(ref[c] * R)) / R, z = eu || f(s[c]) === f(ref[c]) ? '' : (q > 0 ? '+' : '−') + f(Math.abs(q)); h += this.linha(n, s[c] ? f(s[c]) : 'não', s[c], Math.max(...T1.map(x => x[c])), z, q > 0); }
      h += `<p class="px">O dano varia 10% para mais ou para menos. ${w.mana ? `Gasta ${w.mana} de encanto por disparo.` : w.shot ? `Usa ${ITEMS[w.ammo].n.toLowerCase()}: você tem ${p.inv[w.ammo] || 0}.` : ''}</p><h4>Habilidades</h4>${UL(this.habil(k).concat(ju))}${this.melhora(k)}<h4>De onde vem o dano</h4><p>${this.conta(k)}.</p>`;
    } else if (t === 'armadura') {
      const s = ARMOR[k][0], u = worn(s), a = this.corta(), b = this.com(s, k, () => this.corta()), q = Math.round((ARMOR[k][1] - (u ? ARMOR[u][1] : 0)) * 1000) / 10, D = v => v ? (v > 0 ? '+' : '−') + this.pc(Math.abs(v)) : '', tt = Math.round(b) - Math.round(a); sub += ' · ' + this.SLOT.find(x => x[0] === s)[1].toLowerCase();
      h += `<p class="cmp">${u === k ? 'Você está usando esta peça.' : u ? 'Comparada com ' + ITEMS[u].n + ':' : 'Este lugar está sem proteção.'}</p>` + this.linha('Proteção da peça', this.pc(ARMOR[k][1] * 100), ARMOR[k][1], .8, D(q), q > 0) + this.linha('Proteção total com ela', this.pc(Math.round(b)), b, 100, D(tt), tt > 0);
      if (naNorte()) { const c = v => Math.round((CALOR[v] || 0) * 100), y = c(k) - c(u); h += this.linha('Segura o frio', c(k) + '%', c(k), 30, D(y), y > 0); }
      const L = fr ? [fr] : []; if (this.VEL[k]) L.push(`+${this.VEL[k]}% de velocidade${(k === 'botas' || k === 'galocha') && tem('ferradura') || k === 'galocha' && tem('botas') || k === 'sandalia' && tem('sandaliab') || k === 'sandaliag' && tem('grevas') || k === 'botaspele' && tem('botaferron') ? ', mas não soma com a peça mais rápida que você já tem' : ', só de ter na mochila'}`); if (k === 'gorro') L.push('+6% de velocidade enquanto está vestido'); if (L.length) h += '<h4>Habilidades</h4>' + UL(L); h += this.melhora(k);
      if (p.eq && p.eq[Dons.mapa()] && p.eq[Dons.mapa()][s] !== undefined) bt += '<button class="b2" id="ivAuto">Usar sempre a melhor</button>';
    } else {
      if (t !== 'reliquia') sub += ' · você tem ' + p.inv[k]; const L = []; if (d.eat) L.push(`Mata ${d.eat} de fome`); if (d.drink) L.push(`Mata ${d.drink} de sede`); if (d.hp) L.push(d.hp > 0 ? `Devolve ${d.hp} de vida` : `Tira ${-d.hp} de vida`); if (d.mana) L.push(`Devolve ${d.mana} de encanto`); if (d.cure) L.push('Cura veneno'); if (fr) L.push(fr); if (t === 'reliquia' && this.passiva(k)) L.push('Funciona sozinha: basta ter na mochila');
      if (L.length) h += '<h4>O que faz</h4>' + UL(L); if (t === 'reliquia') h += this.melhora(k); const m = noMar() ? 4 : naNorte() ? 3 : naGrecia() ? 2 : noNilo() ? 1 : 0, U = [...new Set(RECIPES.filter(q => (q.pi ? 4 : q.no ? 3 : q.gr ? 2 : q.eg ? 1 : 0) === m && q.need[k]).map(q => ITEMS[q.out].n))], ar = WLIST.filter(q => WEAPONS[q].ammo === k && p.inv[q]).map(q => ITEMS[q].n);
      if (ar.length) h += `<h4>Munição de</h4><p>${ar.join(', ')}.</p>`; if (U.length) h += `<h4>Serve para fazer</h4><p>${U.slice(0, 12).join(', ')}${U.length > 12 ? ' e mais ' + (U.length - 12) : ''}.</p>`;
    }
    if (t === 'arma' && fr && k !== 'vara') h += `<p class="fr">${fr}.</p>`;
    E.innerHTML = `<div class="tt" style="--r:${RAROS[r][1]}"><img src="${icon(k)}" alt=""><span><b>${d.n}</b><small>${sub}</small></span></div>${bt ? `<div class="ac">${bt}</div>` : ''}${h}`;
  },
  // ---------- o herói vivo ----------
  quadro(n) {
    if (UI.open !== 'mochila' || this.pag !== 'e' || !G.p) { this.roda = 0; return; } requestAnimationFrame(q => this.quadro(q)); if (touch.on && (this.par = !this.par)) return;
    const c = $('#invCv'), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; const z = Math.min(2, window.devicePixelRatio || 1), w = Math.round(W * z), h = Math.round(H * z), m = Dons.mapa(); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d'), id = m + w + 'x' + h; if (this.fid !== id) { this.fid = id; this.fundo = mkCanvas(w, h); const f = this.fundo.getContext('2d'); try { f.save(); f.scale(z, z); Copa.cena(f, W, H, m); f.restore(); } catch (e) { f.restore(); f.fillStyle = '#12382a'; f.fillRect(0, 0, w, h); } const q = f.createRadialGradient(w / 2, h * .55, h * .1, w / 2, h * .55, h * .75); q.addColorStop(0, 'rgba(6,18,14,.12)'); q.addColorStop(1, 'rgba(6,18,14,.82)'); f.fillStyle = q; f.fillRect(0, 0, w, h); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(this.fundo, 0, 0);
    const p = G.p, t = n / 1000, dt = Math.min(.1, t - this.t0); this.t0 = t; const k = this.sel, tp = k && this.tipo(k), arma = tp === 'arma' ? k : p.w, W1 = WEAPONS[arma]; if (this.mos !== arma) { this.mos = arma; this.prox = t + .5; } if (this.golpe || t > this.prox) { this.golpe = 0; this.prox = t + 2.6; this.sw = 1; } this.sw = Math.max(0, (this.sw || 0) - dt * 3.2);
    let eq = p.eq; if (tp === 'armadura') { const M = p.eq && p.eq[m]; eq = { [m]: Object.assign({}, M, { [ARMOR[k][0]]: k }) }; } const aim = this.vira === null ? .12 : this.vira, eu = Object.assign({}, p, { x: 0, y: 0, w: arma, eq, aim, f: Math.cos(aim) >= 0 ? 1 : -1, swing: this.sw, cd: W1.shot ? this.sw * .5 : 0, inv_t: 0, flash: 0, dash: 0, conf: 0, moving: false, deep: false, boat: false, monta: null, nu: 0, walk: 0, spin: 0 });
    const s = Math.min(H * .7 / 88, W / 116) * z, cx = w * (.5 - .1 * eu.f), t1 = G.t, a = [p.hx, p.hy]; g.setTransform(s, 0, 0, s, cx, h * .88); ell(g, 0, 1, 34, 9, 'rgba(0,0,0,.4)'); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,212,71,.55)'; g.beginPath(); g.ellipse(0, 0, 34, 9, 0, 0, TAU); g.stroke(); G.p = eu; G.t = t; try { drawHeroi(g); } catch (e) { if (!this.err) { this.err = 1; console.warn('inventário', e); } } finally { G.p = p; G.t = t1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    const x = tp === 'arma' && p.w !== k || tp === 'armadura' && worn(ARMOR[k][0]) !== k ? (touch.on ? 'Provando: ' : 'Experimentando: ') + ITEMS[k].n : 'Nível ' + p.lvl, X = $('#invX'); if (X.textContent !== x) X.textContent = x;
  },
  liga() { if (!this.roda && this.pag === 'e') { this.roda = 1; this.t0 = performance.now() / 1000; requestAnimationFrame(q => this.quadro(q)); } },
  abre(pg) { this.pag = this.ult = pg; UI.bag(); this.liga(); }
};
{
  const bag = UI.bag; UI.bag = function () {
    if (Inv.pag === 'f') { bag.call(this); for (const b of $$('#itens .it')) if (!['comida', 'material'].includes(Inv.tipo(b.dataset.i))) b.remove(); const c = $('#corpo'); if (c) { c.previousElementSibling.remove(); c.remove(); } for (const h of $$('#poderes h3')) if (/muiraquit/.test(h.textContent)) { while (h.nextElementSibling && h.nextElementSibling.tagName === 'P') h.nextElementSibling.remove(); h.remove(); } }
    Inv.pinta();
  };
  // pela tecla ou pelo botão abre no equipamento; perto do fogo, da bancada, numa troca ou no tutorial abre em Fabricar
  const tg = toggle; toggle = function (n) { Inv.tecla = n === 'mochila'; try { tg(n); } finally { Inv.tecla = 0; } };
  const sh = UI.show; UI.show = function (n) { if (n === 'mochila' && this.open !== n) { const q = Tuto.cur(); Inv.pag = Inv.tecla && !(q && q.craft) && Inv.tenho('arma').length + Inv.tenho('armadura').length ? Inv.ult : 'f'; if (Inv.pag === 'e') { Inv.aba = 'arma'; Inv.sel = G.p.w; if (Controle.on) Controle.foco = { C: $('#mochila'), m: 'iv-' + G.p.w, i: 0 }; } } sh.call(this, n); if (n === 'mochila') Inv.liga(); };
  const sl = UI.slots; UI.slots = function () { Inv.novas(); sl.call(this); };
  $('#invN').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) Inv.abre(b.dataset.pg); });
  // com setas ou controle, passar por cima de um item já mostra a comparação; apertar escolhe
  $('#invG').addEventListener('focusin', e => { const b = e.target.closest('.ic'); if (!b || b.dataset.k === Inv.sel || !(document.body.classList.contains('foco') || Controle.on)) return; Inv.sel = b.dataset.k; Inv.golpe = 1; for (const q of $$('#invG .ic')) q.classList.toggle('sel', q === b); Inv.detalhe(); });
  $('#invE').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, k = Inv.sel;
    if (d.ab) { Inv.aba = d.ab; Inv.sel = ''; $('#invG').scrollTop = 0; } else if (d.sl === 'dons') return UI.show('dons'); else if (d.sl) { Inv.aba = d.sl === 'arma' ? 'arma' : 'armadura'; Inv.sel = d.sl === 'arma' ? G.p.w : worn(d.sl) || Inv.tenho('armadura').find(q => ARMOR[q][0] === d.sl) || ''; }
    else if (d.k) { if (d.k === k && ['arma', 'armadura'].includes(Inv.tipo(k)) && (Inv.tipo(k) === 'arma' ? G.p.w !== k : worn(ARMOR[k][0]) !== k)) Inv.acao(k); else { Inv.sel = d.k; Inv.golpe = 1; } }
    else if (b.id === 'ivAcao') Inv.acao(k); else if (b.id === 'ivBarra') Inv.barra(k); else if (b.id === 'ivAuto') Inv.escolhe(ARMOR[k][0], null); else if (b.id === 'ivMelhor') Inv.melhores(); else if (b.id === 'ivSobe') Arvore.sobe(d.id);
    if (UI.open === 'mochila') Inv.pinta(); if (d.sl) { const q = $('#invG .sel'); if (q) q.scrollIntoView({ block: 'nearest' }); }
  });
  const cv2 = $('#invCv'); cv2.addEventListener('pointermove', e => { const [x, y] = Tela.fr(cv2, e); Inv.vira = Math.atan2(y - .6, x - .5); }); cv2.addEventListener('pointerleave', () => { Inv.vira = null; }); cv2.addEventListener('click', () => { Inv.golpe = 1; });
}
