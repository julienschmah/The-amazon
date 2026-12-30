'use strict';
// Conquistas: olham o jogo uma vez por segundo, então também valem para jogos salvos antigos.
// O primeiro nome de cada uma é o "API Name" que vai no painel da Steam e da Epic.
const Conquistas = {
  L: [
    ['PRIMEIRA_ARMA', 'Mãos que fazem', 'Fabrique a sua primeira arma.', 'tacape', () => WEAPONS.tacape && inv0('tacape')],
    ['APRENDIZ', 'Gente da mata', 'Termine de aprender com a Dona Jaci.', 'machado', () => G.tut >= PASSOS.length && G.tut < 99],
    ['SACI', 'Rodamoinho', 'Acalme o Saci-Pererê.', 'd_saci', () => has('saci')],
    ['TRES_SAPOS', 'Três sapinhos', 'Junte três muiraquitãs.', 'muiraquita', () => LORD.filter(has).length >= 3],
    ['SETE_SAPOS', 'Os sete guardiões', 'Junte os sete muiraquitãs.', 'muiraquita', () => LORD.every(has)],
    ['RATANABA', 'A cidade que ninguém acha', 'Atravesse a porta de Ratanabá.', 'selo', () => G.done.viuRata],
    ['ARATA', 'Luara volta para casa', 'Vença Aratá e liberte a sua mãe.', 'd_arata', () => has('arata')],
    ['BOIUNA', 'O rio canta', 'Faça a Boiúna voltar a dormir.', 'd_boiuna', () => has('boiuna')],
    ['LENDAS_EXTRAS', 'Outras histórias da mata', 'Vença Anaconda, Boto, Cuca e Jacaré-açu.', 'd_cuca', () => EXTRAS.every(has)],
    ['ZYR', 'Visita de longe', 'Vença o Comandante Zyr.', 'd_comandante', () => has('comandante')],
    ['TEJU', 'Atrás da água', 'Um segredo da mata.', 'd_teju', () => has('teju'), 1],
    ['REGIOES', 'Conhece cada canto', 'Descubra todas as regiões da mata.', 'pagina', () => Object.keys(REGIOES).every(k => G.opened['rg_' + k])],
    ['DIARIO', 'O caderno de Luara', 'Ache as oito páginas do diário.', 'pagina', () => PAGES.every((_, i) => G.opened['p' + i])],
    ['ABRIGOS', 'Pé na trilha', 'Descubra dez abrigos.', 'rede', () => POUSOS.filter(q => G.opened[q[0]]).length >= 10],
    ['CASA', 'Teto e porta', 'Feche uma casa na sua base.', 'madeira', () => Metas.feitas.casa],
    ['AMIGO', 'Da sua turma', 'Conquiste a amizade de um bicho.', 'banana', () => Criacao.L.length > 0],
    ['PESCADOR', 'Seu Raimundo aprova', 'Pegue o seu primeiro peixe.', 'peixe', () => Metas.feitas.pescar || G.pesc],
    ['VAGALUMES', 'Luz que não apaga', 'Faça a tocha de vagalumes.', 'tochav', () => inv0('tochav')],
    ['OUTRO_LADO', 'Do outro lado', 'Veja uma lembrança do Outro Lado.', 'luzes', () => MEMO.some(m => G.opened['me_' + m.id])],
    ['LEMBRANCAS', 'Quem lembra não perde', 'Veja todas as 27 lembranças.', 'luzes', () => MEMO.every(m => G.opened['me_' + m.id])],
    ['EGITO', 'O barco que atravessa o tempo', 'Chegue ao Egito Antigo.', 'd_ra', () => G.opened.eg_veio],
    ['OBRAS', 'Ninguém é dono de ninguém', 'Liberte as cinco obras do Egito.', 'd_osiris', () => OBRAS.every((_, i) => G.opened['eg_l' + i])],
    ['DEUSES_EGITO', 'Sem coleiras', 'Liberte os nove deuses do Egito.', 'd_horus', () => DEUSES.every(has)],
    ['AMMIT', 'Mais leve que uma pena', 'Vença Ammit dentro da Grande Pirâmide.', 'd_ammit', () => has('ammit')],
    ['CLEOPATRA', 'A última rainha', 'Vença Cleópatra.', 'd_cleopatra', () => has('cleopatra')],
    ['GRECIA', 'A bordo da Argo', 'Chegue à Grécia Antiga.', 'd_poseidon', () => G.opened.gr_veio],
    ['FERAS', 'Trabalhos de herói', 'Vença as cinco feras da Grécia.', 'd_hidra', () => FERAG.every((_, i) => G.opened['gr_m' + i])],
    ['OLIMPO', 'Olimpo sem correntes', 'Liberte os treze deuses gregos.', 'd_zeus', () => OLIMPO.every(has)],
    ['CRONOS', 'O tempo é seu', 'Vença Cronos.', 'd_cronos', () => has('cronos')],
    ['NORTE', 'O inverno que não acaba', 'Chegue às terras do Norte.', 'd_skadi', () => G.opened.no_veio],
    ['SAGAS', 'Assunto para o escaldo', 'Vença as cinco feras das sagas.', 'd_fenrir', () => FERAN.every((_, i) => G.opened['no_m' + i])],
    ['ASGARD', 'Os fios do destino', 'Liberte os nove deuses do Norte.', 'd_odin', () => ASES.every(has)],
    ['SUBMUNDO', 'Descida aos infernos', 'Entre no Submundo pelo portão de Hades.', 'd_hades', () => !!G.opened.sub_veio],
    ['GUARDIOES', 'Dono das seis chaves', 'Vença os seis guardiões do Submundo.', 'd_cerbero', () => SUBB.every(has)],
    ['TIFAO', 'O pai dos monstros', 'Vença Tifão, no fundo do Tártaro.', 'd_tifao', () => has('tifao')],
    ['RAGNAROK', 'O dia depois do fim', 'Vença Surtur.', 'd_surtur', () => has('surtur')],
    ['PIRATAS', 'O mar sem dono', 'Chegue ao mar das Caraíbas.', 'd_calico', () => G.opened.pi_veio],
    ['ASSOMBROS', 'Histórias de convés', 'Vença as cinco assombrações do mar.', 'd_lusca', () => FERAP.every((_, i) => G.opened['pi_m' + i])],
    ['ROSA', 'A Rosa dos Ventos inteira', 'Junte os oito rumos dos capitães e das lendas.', 'd_kraken', () => PIRAS.every(has)],
    ['JONES', 'O nome fora do livro', 'Vença Davy Jones.', 'd_jones', () => has('jones')],
    ['PODERES', 'Colecionador de lendas', 'Tenha todos os 68 poderes dos chefes.', 'cristal', () => Object.keys(Dons.D).every(k => Dons.tem(k))],
    ['NIVEL_10', 'Já sabe andar', 'Chegue ao nível 10.', 'chama', () => G.p.lvl >= 10],
    ['NIVEL_30', 'Lenda viva', 'Chegue ao nível 30.', 'raio', () => G.p.lvl >= MAXLVL],
    ['DIA_30', 'Um mês na mata', 'Sobreviva até o dia 30.', 'fogueira', () => G.day >= 30],
    ['MIL', 'Mil batalhas', 'Vença mil criaturas.', 'espingarda', () => G.stats.kills >= 1000]
  ],
  tem: {}, t: 2, fila: [], ate: 0,
  carrega() { try { this.tem = JSON.parse(localStorage.getItem('amazonia-conquistas')) || {}; } catch (e) { this.tem = {}; } if (window.Loja) for (const k in this.tem) Loja.conquista(k); }, // a loja pode ter perdido alguma: manda de novo
  teste: () => typeof Provar !== 'undefined' && Provar.on, // nos mapas de teste nada conta
  tick(dt) {
    if ((this.t -= dt) > 0) { return; } this.t = 1; if (!G.p || G.mode === 'title' || this.teste()) return;
    for (const [k, n, , ic, ok] of this.L) { if (this.tem[k]) continue; let v = false; try { v = ok(); } catch (e) { console.warn('conquista', k, e); } if (v) { this.tem[k] = Date.now(); this.fila.push([n, ic]); try { localStorage.setItem('amazonia-conquistas', JSON.stringify(this.tem)); } catch (e) { } if (window.Loja) Loja.conquista(k); } }
    if (this.fila.length && performance.now() > this.ate && !UI.open && !G.boss) { const [n, ic] = this.fila.shift(), a = $('#conqA'); this.ate = performance.now() + 4600; a.innerHTML = `<img src="${this.ic(ic)}" alt=""><span><small>Conquista</small><b>${n}</b></span>`; a.classList.add('on'); Som.play('nivel'); setTimeout(() => a.classList.remove('on'), 4200); }
  },
  ic: k => icon(ICON[k] ? k : 'muiraquita'),
  abre() { this.de = UI.open; UI.show('conquistas'); const n = this.L.filter(q => this.tem[q[0]]).length; $('#cqN').textContent = n + ' de ' + this.L.length;
    $('#cqL').innerHTML = this.L.map(([k, nm, d, ic, , seg]) => { const t = this.tem[k], x = seg && !t; return `<div class="dc ${t ? 'on' : 'nao'}">${x ? '<u>?</u>' : `<img src="${this.ic(ic)}" alt="">`}<span><b>${x ? 'Conquista secreta' : nm}</b><i>${x ? 'Continue explorando.' : d}</i></span></div>`; }).join(''); $('#conquistas .cx').scrollTop = 0; },
  fecha() { UI.show(this.de === 'pausa' ? 'pausa' : 'titulo'); }
};
{ const S = document.createElement('section'); S.id = 'conquistas'; S.className = 'tela painel'; S.hidden = true; S.innerHTML = '<div class="cx"><header><h2>Conquistas</h2><span id="cqN"></span><button class="x" data-volta>Voltar</button></header><div id="cqL"></div></div>'; $('#ajustes').after(S); S.querySelector('.x').onclick = () => Conquistas.fecha();
  const a = document.createElement('div'); a.id = 'conqA'; a.setAttribute('role', 'status'); document.body.appendChild(a);
  const b = document.createElement('button'); b.innerHTML = '<b>Conquistas</b>'; b.onclick = () => Conquistas.abre(); $('#titulo nav').insertBefore(b, $('#comoB')); const c = document.createElement('button'); c.textContent = 'Conquistas'; c.onclick = () => Conquistas.abre(); $('#pausa .col').insertBefore(c, $('#sair'));
  const q = quadro; quadro = function (n) { q(n); Conquistas.tick(Math.min(.05, G.mode === 'title' ? 0 : 1 / 60)); };
  addEventListener('keydown', e => { if (e.code === 'Escape' && UI.open === 'conquistas') { e.stopImmediatePropagation(); Conquistas.fecha(); } }, true); }
Conquistas.carrega();
