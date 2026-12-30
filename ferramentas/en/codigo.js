'use strict';
// Trechos do código que leem frases em português: a versão em inglês precisa ler as frases em inglês. [antes, depois]
module.exports = {
  'teclas.js': [
    [String.raw`/W, A, S e D|Y, U e N|\[([A-Z])\]|\(([A-Z])\)|((?:[Aa]perte|[Tt]ecla|[Cc]om) )([A-Z])(?=[\s.:;]|$|,(?! [A-Z]\b))|(· )([A-Z])$|^([A-Z])(: | \w)|\bH fecha|Mire com o mouse e clique para bater|Clique e arraste para construir\. Botão direito retira|Clique onde quer colocar\. Botão direito cancela|Clique agora|Segure o clique|afundar, clique|Clique em outro abrigo/g`,
      String.raw`/W, A, S and D|Y, U and N|\[([A-Z])\]|\(([A-Z])\)|((?:[Pp]ress|[Kk]ey|[Ww]ith) )([A-Z])(?=[\s.:;]|$|,(?! [A-Z]\b))|(· )([A-Z])$|^([A-Z])(: | \w)|\bH closes|Aim with the mouse and click to hit|Click and drag to build\. Right-click removes|Click where you want to place it\. Right-click cancels|Click now|Hold the click|sinks, click|Click another shelter/g`],
    ["if (m === 'W, A, S e D') return c ? 'o analógico esquerdo' : ['W', 'A', 'S'].map(N).join(', ') + ' e ' + N('D'); if (m === 'Y, U e N') return N('Y') + ', ' + N('U') + ' e ' + N('N');",
      "if (m === 'W, A, S and D') return c ? 'the left stick' : ['W', 'A', 'S'].map(N).join(', ') + ' and ' + N('D'); if (m === 'Y, U and N') return N('Y') + ', ' + N('U') + ' and ' + N('N');"],
    ["if (m === 'H fecha') return N('H') + ' fecha'", "if (m === 'H closes') return N('H') + ' closes'"],
    ["if (m[0] === 'M') return 'Mire com o analógico direito e aperte ' + b('RT') + ' para bater'; if (/arraste/.test(m)) return 'Mire com o analógico direito e segure ' + b('RT') + ' para construir. ' + b('LT') + ' retira';",
      "if (m[0] === 'A') return 'Aim with the right stick and press ' + b('RT') + ' to hit'; if (/drag/.test(m)) return 'Aim with the right stick and hold ' + b('RT') + ' to build. ' + b('LT') + ' removes';"],
    ["if (/colocar/.test(m)) return 'Mire com o analógico direito e aperte ' + b('RT') + '. ' + b('B') + ' cancela'; if (/agora/.test(m)) return b('RT') + ' agora'; if (/Segure/.test(m)) return 'Segure ' + b('RT'); if (/abrigo/.test(m)) return 'Leve a mira com o analógico esquerdo e aperte ' + b('A') + ' em outro abrigo'; return 'afundar, aperte ' + b('RT');",
      "if (/place/.test(m)) return 'Aim with the right stick and press ' + b('RT') + '. ' + b('B') + ' cancels'; if (/now/.test(m)) return b('RT') + ' now'; if (/Hold/.test(m)) return 'Hold ' + b('RT'); if (/shelter/.test(m)) return 'Move the aim with the left stick and press ' + b('A') + ' on another shelter'; return 'sinks, press ' + b('RT');"],
    ["{ 'Espaço': 'Space', Shift: 'ShiftLeft' }[o]", "{ 'Space': 'Space', Shift: 'ShiftLeft' }[o]"],
    ["Semicolon: 'Ç', Comma: ',', Period: '.', Slash: ';', Quote: '~',", "Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: '\\'',"], ["Backquote: '\\''", "Backquote: '`'"]
  ],
  'inventario.js': [
    [String.raw`.replace(/(^|[ ,.])(Dano|dano) \d+(,? e )?/g, (m, a, b, e) => e ? a : a.trim()).replace(/^Arma\. |^Relíquia\. /, '').replace(/^(Cabeça|Peito|Braço|Pés|Escudo|Armadura para o peito|Armadura para a cabeça)(, |\. ?)/, '').replace(/(Corta|Protege) \d+%( do dano)?(,? (e|mas) |, |\. ?|$)/, '')`,
      String.raw`.replace(/(^|[ ,.])(Damage|damage) \d+(,? and )?/g, (m, a, b, e) => e ? a : a.trim()).replace(/^Weapon\. |^Relic\. /, '').replace(/^(Head|Chest|Arm|Feet|Shield|Chest armor|Head armor|Armor for the chest|Armor for the head)(, |\. ?)/, '').replace(/(Blocks) \d+%( of (the )?damage)?(,? (and|but) |, |\. ?|$)/, '')`],
    ["/^Relíquia/.test", "/^Relic/.test"]
  ],
  'loja.js': [[String.raw`/ \((?:no celular|ou o botão|ou Construir)[^)]*\)/g`, String.raw`/ \((?:on a phone|or the|or Build)[^)]*\)/g`], ["' ou com os botões redondos'", "' or the round buttons'"]],
  'mapachefes.js': [[String.raw`/ ?Verde: (?:fera|assombração) vencida\./`, String.raw`/ ?Green: beast defeated\./`], [String.raw`/Roxo: [^.]*\./, 'Selo verde: chefão derrotado.'`, String.raw`/Purple: [^.]*\./, 'Green seal: boss defeated.'`]],
  'dons.js': [["/no chão/.test", "/to the ground/.test"]],
  'ui.js': [["{ Armas: -.4, Armaduras: -.3, 'Munição': -.2 }", "{ Weapons: -.4, Armor: -.3, Ammo: -.2 }"]]
};
