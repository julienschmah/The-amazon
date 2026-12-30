'use strict';
// Conquistas: olham o jogo uma vez por segundo, então também valem para jogos salvos antigos.
// O primeiro nome de cada uma é o "API Name" que vai no painel da Steam e da Epic.
const Conquistas = {
  L: [
    ['PRIMEIRA_ARMA', 'Hands that make', 'Craft your first weapon.', 'tacape', () => WEAPONS.tacape && inv0('tacape')],
    ['APRENDIZ', 'Forest folk', 'Finish learning with Dona Jaci.', 'machado', () => G.tut >= PASSOS.length && G.tut < 99],
    ['SACI', 'Whirlwind', 'Calm Saci-Pererê.', 'd_saci', () => has('saci')],
    ['TRES_SAPOS', 'Three little frogs', 'Gather three muiraquitãs.', 'muiraquita', () => LORD.filter(has).length >= 3],
    ['SETE_SAPOS', 'The seven guardians', 'Gather all seven muiraquitãs.', 'muiraquita', () => LORD.every(has)],
    ['RATANABA', 'The city nobody can find', 'Go through the door of Ratanabá.', 'selo', () => G.done.viuRata],
    ['ARATA', 'Luara comes home', 'Defeat Aratá and free your mother.', 'd_arata', () => has('arata')],
    ['BOIUNA', 'The river sings', 'Put Boiúna back to sleep.', 'd_boiuna', () => has('boiuna')],
    ['LENDAS_EXTRAS', 'Other forest tales', 'Defeat Anaconda, Boto, Cuca and the Black Caiman.', 'd_cuca', () => EXTRAS.every(has)],
    ['ZYR', 'Visitor from afar', 'Defeat Commander Zyr.', 'd_comandante', () => has('comandante')],
    ['TEJU', 'Behind the water', 'A secret of the forest.', 'd_teju', () => has('teju'), 1],
    ['REGIOES', 'Knows every corner', 'Discover every region of the forest.', 'pagina', () => Object.keys(REGIOES).every(k => G.opened['rg_' + k])],
    ['DIARIO', 'Luara\'s notebook', 'Find the eight journal pages.', 'pagina', () => PAGES.every((_, i) => G.opened['p' + i])],
    ['ABRIGOS', 'On the trail', 'Discover ten shelters.', 'rede', () => POUSOS.filter(q => G.opened[q[0]]).length >= 10],
    ['CASA', 'Roof and door', 'Close off a house at your base.', 'madeira', () => Metas.feitas.casa],
    ['AMIGO', 'One of the crew', 'Win an animal\'s friendship.', 'banana', () => Criacao.L.length > 0],
    ['PESCADOR', 'Seu Raimundo approves', 'Catch your first fish.', 'peixe', () => Metas.feitas.pescar || G.pesc],
    ['VAGALUMES', 'The light that never dies', 'Make the firefly torch.', 'tochav', () => inv0('tochav')],
    ['OUTRO_LADO', 'On the other side', 'See a memory from the Other Side.', 'luzes', () => MEMO.some(m => G.opened['me_' + m.id])],
    ['LEMBRANCAS', 'What\'s remembered is never lost', 'See all 27 memories.', 'luzes', () => MEMO.every(m => G.opened['me_' + m.id])],
    ['EGITO', 'The boat that crosses time', 'Reach Ancient Egypt.', 'd_ra', () => G.opened.eg_veio],
    ['OBRAS', 'No one owns anyone', 'Free Egypt\'s five sites.', 'd_osiris', () => OBRAS.every((_, i) => G.opened['eg_l' + i])],
    ['DEUSES_EGITO', 'No collars', 'Free Egypt\'s nine gods.', 'd_horus', () => DEUSES.every(has)],
    ['AMMIT', 'Lighter than a feather', 'Defeat Ammit inside the Great Pyramid.', 'd_ammit', () => has('ammit')],
    ['CLEOPATRA', 'The last queen', 'Defeat Cleopatra.', 'd_cleopatra', () => has('cleopatra')],
    ['GRECIA', 'Aboard the Argo', 'Reach Ancient Greece.', 'd_poseidon', () => G.opened.gr_veio],
    ['FERAS', 'Labors of a hero', 'Defeat the five beasts of Greece.', 'd_hidra', () => FERAG.every((_, i) => G.opened['gr_m' + i])],
    ['OLIMPO', 'Olympus unchained', 'Free the thirteen Greek gods.', 'd_zeus', () => OLIMPO.every(has)],
    ['CRONOS', 'Time is yours', 'Defeat Cronus.', 'd_cronos', () => has('cronos')],
    ['NORTE', 'The winter that won\'t end', 'Reach the lands of the North.', 'd_skadi', () => G.opened.no_veio],
    ['SAGAS', 'One for the skald', 'Defeat the five saga beasts.', 'd_fenrir', () => FERAN.every((_, i) => G.opened['no_m' + i])],
    ['ASGARD', 'The threads of fate', 'Free the nine gods of the North.', 'd_odin', () => ASES.every(has)],
    ['SUBMUNDO', 'Descent into the underworld', 'Enter the Underworld through the gate of Hades.', 'd_hades', () => !!G.opened.sub_veio],
    ['GUARDIOES', 'Keeper of the six keys', 'Defeat the six guardians of the Underworld.', 'd_cerbero', () => SUBB.every(has)],
    ['TIFAO', 'The father of monsters', 'Defeat Typhon, in the depths of Tartarus.', 'd_tifao', () => has('tifao')],
    ['RAGNAROK', 'The day after the end', 'Defeat Surtr.', 'd_surtur', () => has('surtur')],
    ['PIRATAS', 'The sea with no owner', 'Reach the Caribbean Sea.', 'd_calico', () => G.opened.pi_veio],
    ['ASSOMBROS', 'Tales from the deck', 'Beat the five terrors of the sea.', 'd_lusca', () => FERAP.every((_, i) => G.opened['pi_m' + i])],
    ['ROSA', 'The whole Compass Rose', 'Bring together the eight bearings of the captains and the legends.', 'd_kraken', () => PIRAS.every(has)],
    ['JONES', 'The name not in the book', 'Beat Davy Jones.', 'd_jones', () => has('jones')],
    ['PODERES', 'Collector of legends', 'Own all 68 boss powers.', 'cristal', () => Object.keys(Dons.D).every(k => Dons.tem(k))],
    ['NIVEL_10', 'Finding your feet', 'Reach level 10.', 'chama', () => G.p.lvl >= 10],
    ['NIVEL_30', 'Living legend', 'Reach level 30.', 'raio', () => G.p.lvl >= MAXLVL],
    ['DIA_30', 'A month in the forest', 'Survive until day 30.', 'fogueira', () => G.day >= 30],
    ['MIL', 'A thousand battles', 'Defeat a thousand creatures.', 'espingarda', () => G.stats.kills >= 1000]
  ],
  tem: {}, t: 2, fila: [], ate: 0,
  carrega() { try { this.tem = JSON.parse(localStorage.getItem('amazonia-conquistas')) || {}; } catch (e) { this.tem = {}; } if (window.Loja) for (const k in this.tem) Loja.conquista(k); }, // a loja pode ter perdido alguma: manda de novo
  teste: () => typeof Provar !== 'undefined' && Provar.on, // nos mapas de teste nada conta
  tick(dt) {
    if ((this.t -= dt) > 0) { return; } this.t = 1; if (!G.p || G.mode === 'title' || this.teste()) return;
    for (const [k, n, , ic, ok] of this.L) { if (this.tem[k]) continue; let v = false; try { v = ok(); } catch (e) { console.warn('conquista', k, e); } if (v) { this.tem[k] = Date.now(); this.fila.push([n, ic]); try { localStorage.setItem('amazonia-conquistas', JSON.stringify(this.tem)); } catch (e) { } if (window.Loja) Loja.conquista(k); } }
    if (this.fila.length && performance.now() > this.ate && !UI.open && !G.boss) { const [n, ic] = this.fila.shift(), a = $('#conqA'); this.ate = performance.now() + 4600; a.innerHTML = `<img src="${this.ic(ic)}" alt=""><span><small>Achievement</small><b>${n}</b></span>`; a.classList.add('on'); Som.play('nivel'); setTimeout(() => a.classList.remove('on'), 4200); }
  },
  ic: k => icon(ICON[k] ? k : 'muiraquita'),
  abre() { this.de = UI.open; UI.show('conquistas'); const n = this.L.filter(q => this.tem[q[0]]).length; $('#cqN').textContent = n + ' of ' + this.L.length;
    $('#cqL').innerHTML = this.L.map(([k, nm, d, ic, , seg]) => { const t = this.tem[k], x = seg && !t; return `<div class="dc ${t ? 'on' : 'nao'}">${x ? '<u>?</u>' : `<img src="${this.ic(ic)}" alt="">`}<span><b>${x ? 'Secret achievement' : nm}</b><i>${x ? 'Keep exploring.' : d}</i></span></div>`; }).join(''); $('#conquistas .cx').scrollTop = 0; },
  fecha() { UI.show(this.de === 'pausa' ? 'pausa' : 'titulo'); }
};
{ const S = document.createElement('section'); S.id = 'conquistas'; S.className = 'tela painel'; S.hidden = true; S.innerHTML = '<div class="cx"><header><h2>Achievements</h2><span id="cqN"></span><button class="x" data-volta>Back</button></header><div id="cqL"></div></div>'; $('#ajustes').after(S); S.querySelector('.x').onclick = () => Conquistas.fecha();
  const a = document.createElement('div'); a.id = 'conqA'; a.setAttribute('role', 'status'); document.body.appendChild(a);
  const b = document.createElement('button'); b.innerHTML = '<b>Achievements</b>'; b.onclick = () => Conquistas.abre(); $('#titulo nav').insertBefore(b, $('#comoB')); const c = document.createElement('button'); c.textContent = 'Achievements'; c.onclick = () => Conquistas.abre(); $('#pausa .col').insertBefore(c, $('#sair'));
  const q = quadro; quadro = function (n) { q(n); Conquistas.tick(Math.min(.05, G.mode === 'title' ? 0 : 1 / 60)); };
  addEventListener('keydown', e => { if (e.code === 'Escape' && UI.open === 'conquistas') { e.stopImmediatePropagation(); Conquistas.fecha(); } }, true); }
Conquistas.carrega();
