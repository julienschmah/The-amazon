'use strict';
// Faz a versão em inglês do jogo: lê index.html e js/, troca cada texto pela tradução de ferramentas/en/*.json e grava en.html e en/js/.
// Uso: node ferramentas/ingles.js            gera tudo e diz o que ainda está sem tradução
//      node ferramentas/ingles.js --falta    só lista o que falta traduzir (texto, arquivo)
// Precisa do acorn: rode "npm install" dentro de desktop/ uma vez. Nunca edite en.html nem en/js: mude o português ou a tradução e rode de novo.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
let acorn; for (const p of ['acorn', path.join(R, 'desktop', 'node_modules', 'acorn'), process.env.ACORN]) try { if (p && !acorn) acorn = require(p); } catch (e) { }
if (!acorn) { console.error('Falta o acorn: rode "npm install" dentro de desktop/.'); process.exit(1); }
const DIC = {}, NAO = new Set(), DE = path.join(__dirname, 'en');
for (const f of fs.readdirSync(DE).sort()) if (f.endsWith('.json')) { const j = JSON.parse(fs.readFileSync(path.join(DE, f), 'utf8')); if (f === 'nao.json') for (const t of j) NAO.add(t); else Object.assign(DIC, j); }
const COD = require('./en/codigo.js'), feitos = Object.values(COD).flat().map(q => q[1]);
const FALTA = new Map(), USOU = new Set(), CODIGO = /gl_|uniform |\bvec[234]\b|void main|\bfloat |precision |^use strict$|^(Key|Digit|Arrow|Numpad)[A-Z0-9]|^[A-Z0-9_]+_[A-Z0-9_]+$|^#[0-9a-f]{3,8}$|^(rgba?|hsla?|url|calc|clamp|min|max|var)\(|^M-?\d/;
const texto = s => /[A-Za-zÀ-ú]{2}/.test(s.replace(/⟦\d+⟧/g, '')) || /[À-ú]/.test(s);
// um pedaço sem etiquetas de html: tira os espaços das pontas e procura a tradução
function pedaco(s, f) {
  const m = s.match(/^([\s]*)([\s\S]*?)([\s]*)$/), k = m[2]; if (!texto(k) && DIC[f + '::' + k] === undefined || NAO.has(k) || CODIGO.test(k)) return s; const t = DIC[f + '::' + k] !== undefined ? DIC[f + '::' + k] : DIC[k];
  if (t === undefined) { if (feitos.some(q => q.includes(k))) return s; if (!FALTA.has(k)) FALTA.set(k, f); return s; } USOU.add(k); return (t === '' ? '' : m[1]) + t + m[3];
}
function traduz(s, f) {
  if (!/<[a-z!/]/i.test(s)) return pedaco(s, f); if (/^\s*<svg/.test(s) || CODIGO.test(s)) return s;
  return s.split(/(<[^>]*>|^[^<]*?>)/).map((q, i, A) => /^<|>$/.test(q) && i % 2 ? q.replace(/(aria-label|placeholder|title|alt)="([^"]+)"/g, (x, a, v) => a + '="' + pedaco(v, f) + '"') : pedaco(q, f)).join('');
}
function script(s, f) {
  for (const [a, b] of COD[f] || []) { if (!s.includes(a)) { console.error('codigo.js: não achei em ' + f + ': ' + a.slice(0, 80)); process.exitCode = 1; } s = s.replace(a, () => b); }
  s = s.replaceAll(".replace('.', ',')", '');
  const troca = [], arv = acorn.parse(s, { ecmaVersion: 'latest' });
  const candidato = t => !CODIGO.test(t) && (/[À-ú]/.test(t) || /\s/.test(t) || /^[A-Z]/.test(t) || /<[a-z]/i.test(t) || DIC[f + '::' + t] !== undefined);
  function anda(n, pai, ch) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Literal' && typeof n.value === 'string') { if ((pai.type === 'Property' && ch === 'key') || (pai.type === 'MemberExpression' && ch === 'property') || pai.type === 'SwitchCase' && ch === 'test' || (pai.type === 'BinaryExpression' && /^(===?|!==?|in)$/.test(pai.operator) && (DIC[n.value] === undefined || !/^[A-ZÀ-Ú]/.test(n.value))) || !candidato(n.value)) return; const t = traduz(n.value, f); if (t !== n.value) troca.push([n.start, n.end, () => "'" + t.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'"]); return; }
    if (n.type === 'TemplateLiteral' && pai.type !== 'TaggedTemplateExpression') {
      const j = n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? '⟦' + i + '⟧' : '')).join(''); for (const e of n.expressions) anda(e, n, 'e'); if (!candidato(j)) return; const t = traduz(j, f);
      if (t !== j) { const ini = troca.filter(q => q[0] >= n.start && q[1] <= n.end); for (const q of ini) troca.splice(troca.indexOf(q), 1); troca.push([n.start, n.end, () => '`' + t.split(/(⟦\d+⟧)/).map(p => { const m = p.match(/^⟦(\d+)⟧$/); if (!m) return p.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${'); const e = n.expressions[+m[1]]; return '${' + aplica(s, ini.filter(q => q[0] >= e.start && q[1] <= e.end), e.start, e.end) + '}'; }).join('') + '`']); } return;
    }
    for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) for (const x of v) anda(x, n, k); else if (v && typeof v === 'object') anda(v, n, k); }
  }
  anda(arv, {}, ''); return aplica(s, troca, 0, s.length);
}
function aplica(s, T, a, b) { let o = '', p = a; for (const [i, f, g] of T.slice().sort((x, y) => x[0] - y[0])) { o += s.slice(p, i) + g(); p = f; } return o + s.slice(p, b); }
module.exports = { DIC, FALTA, script, traduz };
if (require.main === module) {
  const so = process.argv.includes('--falta'), DEST = path.join(R, 'en', 'js'), mudou = new Set(); if (!so) { fs.rmSync(DEST, { recursive: true, force: true }); fs.mkdirSync(DEST, { recursive: true }); }
  let h = fs.readFileSync(path.join(R, 'index.html'), 'utf8').replace(/\r/g, ''); const usa = [...h.matchAll(/src="js\/([\w-]+\.js)/g)].map(m => m[1]);
  for (const f of usa) { const s = fs.readFileSync(path.join(R, 'js', f), 'utf8').replace(/\r/g, ''), t = script(s, f); if (t !== s) { mudou.add(f); if (!so) fs.writeFileSync(path.join(DEST, f), t); } }
  h = h.replace(/(<svg[\s\S]*?<\/svg>)|(?<=>)([^<]+)(?=<)/g, (x, svg, t) => svg ? x : pedaco(t, 'index.html')).replace(/(aria-label|placeholder|title|content)="([^"]+)"/g, (x, a, v) => /^[A-ZÀ-Ú]\S* ?[^=]*$/.test(v) && !/=|^#/.test(v) ? a + '="' + pedaco(v, 'index.html') + '"' : x).replace('lang="pt-BR"', 'lang="en"').replace(/src="js\/([\w-]+\.js)/g, (x, f) => mudou.has(f) ? 'src="en/js/' + f : x);
  if (!so) fs.writeFileSync(path.join(R, 'en.html'), h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- feito por ferramentas/ingles.js, não edite aqui -->'));
  if (so) for (const [t, f] of FALTA) console.log(f + '\t' + JSON.stringify(t)); else { console.log(mudou.size + ' arquivos em inglês, ' + USOU.size + ' textos traduzidos, ' + FALTA.size + ' sem tradução'); }
}
