'use strict';
const ITEMS = {
  madeira: { n: 'Madeira' }, pedra: { n: 'Pedra', d: 'Também é munição do estilingue' }, cipo: { n: 'Cipó' }, couro: { n: 'Couro' }, escama: { n: 'Escama de jacaré', d: 'Dura como pedra. Serve para fazer couraça' }, pepita: { n: 'Pepita de ouro', d: 'Dona Jaci troca por suprimentos' },
  acai: { n: 'Açaí', eat: 12, drink: 6, hp: 2 }, banana: { n: 'Banana', eat: 14 }, castanha: { n: 'Castanha', eat: 18 }, carne: { n: 'Carne crua', eat: 10, hp: -6, d: 'Asse na fogueira antes de comer' }, assada: { n: 'Carne assada', eat: 42, hp: 8 },
  peixe: { n: 'Peixe cru', eat: 8, hp: -4, d: 'Asse na fogueira antes de comer' }, peixeassado: { n: 'Peixe assado', eat: 34, hp: 6 }, agua: { n: 'Cabaça de água', drink: 45, d: 'Encha no rio com E' },
  erva: { n: 'Erva medicinal', hp: 8 }, remedio: { n: 'Remédio da mata', hp: 55, cure: 1 }, veneno: { n: 'Veneno', d: 'Para fazer dardos' },
  flecha: { n: 'Flecha' }, dardo: { n: 'Dardo venenoso' }, cartucho: { n: 'Cartucho' },
  tacape: { n: 'Tacape', w: 1, d: 'Porrete de madeira. Dano 12' }, machado: { n: 'Machado de pedra', w: 1, d: 'Derruba árvores e quebra rochas. Dano 15' },
  facao: { n: 'Facão', w: 1 }, lanca: { n: 'Lança', w: 1 }, estilingue: { n: 'Estilingue', w: 1 }, arco: { n: 'Arco', w: 1 }, zarabatana: { n: 'Zarabatana', w: 1 }, espingarda: { n: 'Espingarda', w: 1 }, tocha: { n: 'Tocha', w: 1 },
  canoa: { n: 'Canoa', keep: 1, d: 'Usada sozinha quando você entra na água funda' },
  fibra: { n: 'Colete de fibra', keep: 1, d: 'Peito. Corta 12% do dano' }, armadura: { n: 'Colete de couro', keep: 1, d: 'Peito. Corta 30% do dano' }, couraca: { n: 'Couraça de jacaré', keep: 1, d: 'Peito. Corta 40% do dano' }, elmo: { n: 'Elmo de ouriço', keep: 1, d: 'Cabeça. Corta 7% do dano' }, escudo: { n: 'Escudo de madeira', keep: 1, d: 'Braço. Corta 9% do dano' }, botas: { n: 'Botas de couro', keep: 1, d: 'Pés. Corta 5% do dano e você anda mais rápido' },
  fogueira: { n: 'Fogueira', build: 1 }, rede: { n: 'Rede de dormir', build: 1 }, estacas: { n: 'Cerca de estacas', build: 1 }, armadilha: { n: 'Armadilha', build: 1 }
};
// vale a peça escolhida na mochila (p.eq, por mundo; '' = sem nada). Sem escolha, vale a melhor de cada parte do corpo
const ARMOR = { fibra: ['peito', .12], armadura: ['peito', .3], couraca: ['peito', .4], elmo: ['cabeca', .07], escudo: ['braco', .09], botas: ['pes', .05] };
const worn = (slot, inv = G.p.inv) => { const e = G.p && inv === G.p.inv && G.p.eq && G.p.eq[Dons.mapa()]; if (e && e[slot] !== undefined && (!e[slot] || inv[e[slot]] && ARMOR[e[slot]])) return e[slot] || undefined; return melhorPeca(slot, inv); };
const melhorPeca = (slot, inv) => Object.keys(ARMOR).filter(k => ARMOR[k][0] === slot && inv[k]).sort((a, b) => ARMOR[b][1] - ARMOR[a][1])[0];
let defMul = () => ['peito', 'cabeca', 'braco', 'pes'].reduce((m, s) => { const k = worn(s); return k ? m * (1 - ARMOR[k][1]) : m; }, G.p.inv.coracaopedra ? .9 : 1);
const KEEP = k => ITEMS[k].w || ITEMS[k].keep; // não se perde ao cair nem é roubado
const WEAPONS = {
  punhos: { dmg: 6, reach: 46, cd: .34, arc: 1, chop: 0, mine: 0 }, tacape: { dmg: 12, reach: 60, cd: .42, arc: 1.05, chop: 5, mine: 5 }, machado: { dmg: 15, reach: 60, cd: .46, arc: .9, chop: 21, mine: 19 },
  facao: { dmg: 17, reach: 66, cd: .36, arc: 1.05, chop: 20, mine: 9 }, lanca: { dmg: 30, reach: 98, cd: .58, arc: .42, chop: 8, mine: 8 },
  estilingue: { shot: 'pedrinha', ammo: 'pedra', dmg: 13, spd: 620, cd: .36 }, arco: { shot: 'flecha', ammo: 'flecha', dmg: 25, spd: 820, cd: .55 },
  zarabatana: { shot: 'dardo', ammo: 'dardo', dmg: 9, spd: 760, cd: .5, poison: 6 }, espingarda: { shot: 'chumbo', ammo: 'cartucho', dmg: 12, spd: 950, cd: 1, pellets: 6, spread: .3 },
  tocha: { dmg: 11, reach: 62, cd: .42, arc: .95, chop: 5, mine: 5, fire: 3 }
};
const WLIST = ['tacape', 'machado', 'facao', 'lanca', 'estilingue', 'arco', 'zarabatana', 'espingarda', 'tocha'];
const RECIPES = [
  { out: 'fogueira', need: { madeira: 4, pedra: 3 }, cat: 'Construir' }, { out: 'rede', need: { cipo: 6, madeira: 2 }, cat: 'Construir' }, { out: 'estacas', n: 2, need: { madeira: 4, cipo: 1 }, cat: 'Construir' }, { out: 'armadilha', need: { madeira: 3, cipo: 2 }, cat: 'Construir' }, { out: 'canoa', need: { madeira: 16, cipo: 6 }, once: 1, cat: 'Construir' },
  { out: 'tacape', need: { madeira: 3, cipo: 1 }, once: 1, cat: 'Armas' }, { out: 'machado', need: { madeira: 2, pedra: 3, cipo: 2 }, once: 1, cat: 'Armas' }, { out: 'tocha', need: { madeira: 2, cipo: 1 }, once: 1, cat: 'Armas' }, { out: 'estilingue', need: { madeira: 2, cipo: 2 }, once: 1, cat: 'Armas' }, { out: 'lanca', need: { madeira: 4, pedra: 2, cipo: 2 }, once: 1, cat: 'Armas' }, { out: 'arco', need: { madeira: 6, cipo: 5 }, once: 1, cat: 'Armas' }, { out: 'zarabatana', need: { madeira: 5, cipo: 3 }, once: 1, cat: 'Armas' }, 
  { out: 'fibra', need: { cipo: 6 }, once: 1, cat: 'Armaduras' }, { out: 'armadura', need: { couro: 6, cipo: 4 }, once: 1, cat: 'Armaduras' }, { out: 'couraca', need: { escama: 8, couro: 4, cipo: 4 }, once: 1, cat: 'Armaduras' }, { out: 'elmo', need: { castanha: 3, cipo: 3 }, once: 1, cat: 'Armaduras' }, { out: 'escudo', need: { madeira: 6, couro: 2, cipo: 2 }, once: 1, cat: 'Armaduras' }, { out: 'botas', need: { couro: 3, cipo: 2 }, once: 1, cat: 'Armaduras' },
  { out: 'flecha', n: 6, need: { madeira: 1, pedra: 1 }, cat: 'Munição' }, { out: 'dardo', n: 6, need: { madeira: 1, veneno: 1 }, cat: 'Munição' },
  { out: 'assada', need: { carne: 1 }, near: 'fogo', cat: 'Fogueira' }, { out: 'peixeassado', need: { peixe: 1 }, near: 'fogo', cat: 'Fogueira' }, { out: 'remedio', need: { erva: 3, castanha: 1 }, near: 'fogo', cat: 'Fogueira' },
  { out: 'facao', need: { couro: 4, madeira: 2 }, near: 'jaci', once: 1, cat: 'Trocas com Dona Jaci' }, { out: 'cartucho', n: 6, need: { pepita: 1 }, near: 'jaci', cat: 'Trocas com Dona Jaci' }, { out: 'cartucho', n: 4, need: { couro: 2 }, near: 'jaci', cat: 'Trocas com Dona Jaci' }, { out: 'remedio', n: 2, need: { pepita: 1 }, near: 'jaci', cat: 'Trocas com Dona Jaci' }, { out: 'cristal', n: 2, need: { pepita: 1 }, near: 'jaci', cat: 'Trocas com Dona Jaci' }, { out: 'espingarda', need: { pepita: 5 }, near: 'jaci', once: 1, cat: 'Trocas com Dona Jaci' }
];
// Sete lendas guardam os muiraquitãs. A Boiúna é a última.
const LEGENDS = {
  saci: { n: 'Saci-Pererê', hp: 320, r: 17, sub: 'O moleque do redemoinho', hint: 'O Saci mora no bambuzal, a sudeste daqui. Siga a trilha de terra. Ele rouba suas coisas no redemoinho. Bata quando ele parar para rir.', power: 'Pés de vento', pd: 'Correr e desviar gasta metade do fôlego.' },
  curupira: { n: 'Curupira', hp: 450, r: 18, sub: 'Guardião da mata, de pés virados', hint: 'O Curupira vigia a grande sumaúma, a sudoeste, onde a mata é tão fechada que o dia vira noite. Procure as pegadas dele. Os pés do Curupira são virados para trás: os dedos apontam para longe da toca, então siga para o lado do calcanhar.\n\nO assobio dele embaralha seus passos. Quando acontecer, ande ao contrário!', power: 'Amigo da mata', pd: 'Você colhe em dobro e as onças só atacam se provocadas.' },
  iara: { n: 'Iara', hp: 760, r: 20, sub: 'A mãe-d\'água', hint: 'A Iara canta na lagoa do oeste, no fim da trilha da beira do rio. O canto puxa para o fundo. Leve arma de longe e corra para a terra.', power: 'Fôlego do rio', pd: 'Você nada rápido, se cura na água e as piranhas fogem.' },
  boitata: { n: 'Boitatá', hp: 1350, r: 22, sub: 'A cobra de fogo', night: 1, hint: 'O Boitatá só aparece à noite, no campo queimado do sudeste. Não pise no rastro de fogo.', power: 'Fogo sagrado', pd: 'Seus ataques queimam os inimigos.' },
  matinta: { n: 'Matinta Pereira', hp: 850, r: 19, sub: 'A velha que vira pássaro', night: 1, hint: 'A Matinta Pereira assobia de noite na cabana do extremo sudoeste. No ar ninguém acerta; espere ela pousar.', power: 'Olhos da coruja', pd: 'Você enxerga muito melhor à noite.' },
  mula: { n: 'Mula sem Cabeça', hp: 1600, r: 26, sub: 'Galope de fogo', night: 1, hint: 'A Mula sem Cabeça galopa à noite em volta da capela em ruínas, ao sul. Saia da frente e ataque quando ela cansar.', power: 'Força da mula', pd: 'Você causa 30% mais dano.' },
  mapinguari: { n: 'Mapinguari', hp: 2700, r: 38, sub: 'O gigante de um olho só', hint: 'O Mapinguari dorme na caverna do noroeste. A boca na barriga é o ponto fraco: ataque quando ele rugir.', power: 'Couro de gigante', pd: 'Mais 50 de vida máxima.' },
  boiuna: { n: 'Boiúna, a Cobra Grande', hp: 5600, r: 34, sub: 'Senhora das águas escuras', hint: 'Você juntou os sete muiraquitãs! Vá ao altar do lago, no nordeste, e chame a Boiúna.', power: '', pd: '' }
};
const LORD = ['saci', 'curupira', 'iara', 'boitata', 'matinta', 'mula', 'mapinguari'];
const ANIMALS = {
  capivara: { n: 'Capivara', hp: 34, r: 16, spd: 125, ai: 'flee', drop: { carne: 2, couro: 1 } }, queixada: { n: 'Queixada', hp: 46, r: 15, spd: 185, ai: 'charge', dmg: 11, drop: { carne: 2, couro: 1 } },
  onca: { n: 'Onça-pintada', hp: 110, r: 18, spd: 200, ai: 'onca', dmg: 21, drop: { carne: 2, couro: 3 } }, jacare: { n: 'Jacaré-açu', hp: 120, r: 22, spd: 110, ai: 'jacare', dmg: 24, wet: 1, drop: { carne: 3, couro: 2, escama: 3 } },
  sucuri: { n: 'Sucuri', hp: 95, r: 16, spd: 95, ai: 'sucuri', dmg: 9, amph: 1, snake: 12, drop: { carne: 2, couro: 2 } }, sapo: { n: 'Sapo-flecha', hp: 6, r: 8, spd: 70, ai: 'sapo', dmg: 4, drop: { veneno: 2 } },
  aranha: { n: 'Aranha-golias', hp: 22, r: 12, spd: 175, ai: 'chase', dmg: 8, poison: 3, drop: { veneno: 1 } }, piranha: { n: 'Piranha', hp: 10, r: 9, spd: 170, ai: 'piranha', dmg: 6, water: 1, drop: { peixe: 1 } },
  pirarucu: { n: 'Pirarucu', hp: 26, r: 14, spd: 90, ai: 'fish', water: 1, drop: { peixe: 2 } }, garimpeiro: { n: 'Garimpeiro ilegal', hp: 75, r: 14, spd: 105, ai: 'gun', dmg: 13, drop: { cartucho: 2, pepita: 1 } }
};
