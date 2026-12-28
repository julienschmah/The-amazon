'use strict';
const ITEMS = {
  madeira: { n: 'Wood' }, pedra: { n: 'Stone', d: 'Also slingshot ammo' }, cipo: { n: 'Vine' }, couro: { n: 'Leather' }, escama: { n: 'Caiman scale', d: 'Hard as rock. Used to make body armor' }, pepita: { n: 'Gold nugget', d: 'Dona Jaci trades supplies for it' },
  acai: { n: 'Açaí', eat: 12, drink: 6, hp: 2 }, banana: { n: 'Banana', eat: 14 }, castanha: { n: 'Brazil nut', eat: 18 }, carne: { n: 'Raw meat', eat: 10, hp: -6, d: 'Roast it over a campfire before eating' }, assada: { n: 'Roast meat', eat: 42, hp: 8 },
  peixe: { n: 'Raw fish', eat: 8, hp: -4, d: 'Roast it over a campfire before eating' }, peixeassado: { n: 'Roast fish', eat: 34, hp: 6 }, agua: { n: 'Water gourd', drink: 45, d: 'Fill it at the river with E' },
  erva: { n: 'Healing herb', hp: 8 }, remedio: { n: 'Forest medicine', hp: 55, cure: 1 }, veneno: { n: 'Poison', d: 'For making darts' },
  flecha: { n: 'Arrow' }, dardo: { n: 'Poison dart' }, cartucho: { n: 'Cartridge' },
  tacape: { n: 'War club', w: 1, d: 'Wooden cudgel. Damage 12' }, machado: { n: 'Stone axe', w: 1, d: 'Fells trees and breaks rocks. Damage 15' },
  facao: { n: 'Machete', w: 1 }, lanca: { n: 'Spear', w: 1 }, estilingue: { n: 'Slingshot', w: 1 }, arco: { n: 'Bow', w: 1 }, zarabatana: { n: 'Blowgun', w: 1 }, espingarda: { n: 'Shotgun', w: 1 }, tocha: { n: 'Torch', w: 1 },
  canoa: { n: 'Canoe', keep: 1, d: 'Used automatically when you enter deep water' },
  fibra: { n: 'Fiber vest', keep: 1, d: 'Chest. Blocks 12% of damage' }, armadura: { n: 'Leather vest', keep: 1, d: 'Chest. Blocks 30% of damage' }, couraca: { n: 'Caiman armor', keep: 1, d: 'Chest. Blocks 40% of damage' }, elmo: { n: 'Porcupine helm', keep: 1, d: 'Head. Blocks 7% of damage' }, escudo: { n: 'Wooden shield', keep: 1, d: 'Arm. Blocks 9% of damage' }, botas: { n: 'Leather boots', keep: 1, d: 'Feet. Blocks 5% of damage and you walk faster' },
  fogueira: { n: 'Campfire', build: 1 }, rede: { n: 'Sleeping hammock', build: 1 }, estacas: { n: 'Stake fence', build: 1 }, armadilha: { n: 'Trap', build: 1 }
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
  { out: 'fogueira', need: { madeira: 4, pedra: 3 }, cat: 'Build' }, { out: 'rede', need: { cipo: 6, madeira: 2 }, cat: 'Build' }, { out: 'estacas', n: 2, need: { madeira: 4, cipo: 1 }, cat: 'Build' }, { out: 'armadilha', need: { madeira: 3, cipo: 2 }, cat: 'Build' }, { out: 'canoa', need: { madeira: 16, cipo: 6 }, once: 1, cat: 'Build' },
  { out: 'tacape', need: { madeira: 3, cipo: 1 }, once: 1, cat: 'Weapons' }, { out: 'machado', need: { madeira: 2, pedra: 3, cipo: 2 }, once: 1, cat: 'Weapons' }, { out: 'tocha', need: { madeira: 2, cipo: 1 }, once: 1, cat: 'Weapons' }, { out: 'estilingue', need: { madeira: 2, cipo: 2 }, once: 1, cat: 'Weapons' }, { out: 'lanca', need: { madeira: 4, pedra: 2, cipo: 2 }, once: 1, cat: 'Weapons' }, { out: 'arco', need: { madeira: 6, cipo: 5 }, once: 1, cat: 'Weapons' }, { out: 'zarabatana', need: { madeira: 5, cipo: 3 }, once: 1, cat: 'Weapons' }, 
  { out: 'fibra', need: { cipo: 6 }, once: 1, cat: 'Armor' }, { out: 'armadura', need: { couro: 6, cipo: 4 }, once: 1, cat: 'Armor' }, { out: 'couraca', need: { escama: 8, couro: 4, cipo: 4 }, once: 1, cat: 'Armor' }, { out: 'elmo', need: { castanha: 3, cipo: 3 }, once: 1, cat: 'Armor' }, { out: 'escudo', need: { madeira: 6, couro: 2, cipo: 2 }, once: 1, cat: 'Armor' }, { out: 'botas', need: { couro: 3, cipo: 2 }, once: 1, cat: 'Armor' },
  { out: 'flecha', n: 6, need: { madeira: 1, pedra: 1 }, cat: 'Ammo' }, { out: 'dardo', n: 6, need: { madeira: 1, veneno: 1 }, cat: 'Ammo' },
  { out: 'assada', need: { carne: 1 }, near: 'fogo', cat: 'Campfire' }, { out: 'peixeassado', need: { peixe: 1 }, near: 'fogo', cat: 'Campfire' }, { out: 'remedio', need: { erva: 3, castanha: 1 }, near: 'fogo', cat: 'Campfire' },
  { out: 'facao', need: { couro: 4, madeira: 2 }, near: 'jaci', once: 1, cat: 'Trades with Dona Jaci' }, { out: 'cartucho', n: 6, need: { pepita: 1 }, near: 'jaci', cat: 'Trades with Dona Jaci' }, { out: 'cartucho', n: 4, need: { couro: 2 }, near: 'jaci', cat: 'Trades with Dona Jaci' }, { out: 'remedio', n: 2, need: { pepita: 1 }, near: 'jaci', cat: 'Trades with Dona Jaci' }, { out: 'cristal', n: 2, need: { pepita: 1 }, near: 'jaci', cat: 'Trades with Dona Jaci' }, { out: 'espingarda', need: { pepita: 5 }, near: 'jaci', once: 1, cat: 'Trades with Dona Jaci' }
];
// Sete lendas guardam os muiraquitãs. A Boiúna é a última.
const LEGENDS = {
  saci: { n: 'Saci-Pererê', hp: 320, r: 17, sub: 'The whirlwind kid', hint: 'Saci lives in the bamboo grove, southeast of here. Follow the dirt trail. He steals your things from inside his whirlwind. Hit him when he stops to laugh.', power: 'Feet of wind', pd: 'Running and dodging cost half the stamina.' },
  curupira: { n: 'Curupira', hp: 450, r: 18, sub: 'Backward-footed guardian of the forest', hint: 'Curupira watches over the great kapok tree to the southwest, where the forest is so thick that day turns to night. Look for his footprints. Curupira\'s feet are turned backward: the toes point away from his lair, so follow the heels.\n\nHis whistle scrambles your steps. When it happens, walk the opposite way!', power: 'Friend of the forest', pd: 'You gather double, and jaguars only attack if provoked.' },
  iara: { n: 'Iara', hp: 760, r: 20, sub: 'The Mother of Waters', hint: 'Iara sings in the western lagoon, at the end of the riverside trail. Her song pulls you toward the deep. Bring a ranged weapon and run for dry land.', power: 'River breath', pd: 'You swim fast, heal in water, and piranhas flee from you.' },
  boitata: { n: 'Boitatá', hp: 1350, r: 22, sub: 'The serpent of fire', night: 1, hint: 'Boitatá only appears at night, in the burned field to the southeast. Don\'t step on the trail of fire.', power: 'Sacred fire', pd: 'Your attacks set enemies on fire.' },
  matinta: { n: 'Matinta Pereira', hp: 850, r: 19, sub: 'The old woman who turns into a bird', night: 1, hint: 'Matinta Pereira whistles at night by the hut in the far southwest. Nobody can hit her in the air; wait for her to land.', power: 'Owl eyes', pd: 'You see much better at night.' },
  mula: { n: 'Headless Mule', hp: 1600, r: 26, sub: 'Gallop of fire', night: 1, hint: 'The Headless Mule gallops at night around the ruined chapel to the south. Get out of her way and attack when she tires.', power: 'Mule\'s strength', pd: 'You deal 30% more damage.' },
  mapinguari: { n: 'Mapinguari', hp: 2700, r: 38, sub: 'The one-eyed giant', hint: 'Mapinguari sleeps in the northwest cave. The mouth on his belly is the weak spot: attack when he roars.', power: 'Giant\'s hide', pd: '50 more maximum health.' },
  boiuna: { n: 'Boiúna, the Great Serpent', hp: 5600, r: 34, sub: 'Lady of the dark waters', hint: 'You have gathered all seven muiraquitãs! Go to the lake altar in the northeast and call Boiúna.', power: '', pd: '' }
};
const LORD = ['saci', 'curupira', 'iara', 'boitata', 'matinta', 'mula', 'mapinguari'];
const ANIMALS = {
  capivara: { n: 'Capybara', hp: 34, r: 16, spd: 125, ai: 'flee', drop: { carne: 2, couro: 1 } }, queixada: { n: 'Peccary', hp: 46, r: 15, spd: 185, ai: 'charge', dmg: 11, drop: { carne: 2, couro: 1 } },
  onca: { n: 'Jaguar', hp: 110, r: 18, spd: 200, ai: 'onca', dmg: 21, drop: { carne: 2, couro: 3 } }, jacare: { n: 'Black caiman', hp: 120, r: 22, spd: 110, ai: 'jacare', dmg: 24, wet: 1, drop: { carne: 3, couro: 2, escama: 3 } },
  sucuri: { n: 'Anaconda snake', hp: 95, r: 16, spd: 95, ai: 'sucuri', dmg: 9, amph: 1, snake: 12, drop: { carne: 2, couro: 2 } }, sapo: { n: 'Poison dart frog', hp: 6, r: 8, spd: 70, ai: 'sapo', dmg: 4, drop: { veneno: 2 } },
  aranha: { n: 'Goliath spider', hp: 22, r: 12, spd: 175, ai: 'chase', dmg: 8, poison: 3, drop: { veneno: 1 } }, piranha: { n: 'Piranha', hp: 10, r: 9, spd: 170, ai: 'piranha', dmg: 6, water: 1, drop: { peixe: 1 } },
  pirarucu: { n: 'Arapaima', hp: 26, r: 14, spd: 90, ai: 'fish', water: 1, drop: { peixe: 2 } }, garimpeiro: { n: 'Illegal miner', hp: 75, r: 14, spd: 105, ai: 'gun', dmg: 13, drop: { cartucho: 2, pepita: 1 } }
};
