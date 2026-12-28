'use strict';
// Só no programa de computador (Steam e Epic): sair do jogo, tela cheia da janela e textos sem celular
if (window.Loja) {
  document.body.classList.add('desk'); const C = $('#como'); C.innerHTML = C.innerHTML.replace(/ \((?:on a phone|or the|or Build)[^)]*\)/g, '').replace(' or the round buttons', ''); C.querySelector('.cel').remove(); C.querySelector('[data-menu]').onclick = () => UI.show('titulo');
  const s = document.createElement('button'); s.innerHTML = '<b>Quit game</b>'; s.onclick = () => Loja.sair(); $('#titulo nav').appendChild(s); $('#sair').textContent = 'Save and go to menu';
  const pinta = () => $$('.telaB').forEach(b => { b.textContent = Loja.cheia() ? 'Play in a window' : 'Full screen'; }); $$('.telaB').forEach(b => { b.onclick = () => Loja.alterna(); }); Loja.aoMudar(pinta); const sh = UI.show; UI.show = function (n) { sh.call(this, n); pinta(); }; pinta();
  let av = 0; addEventListener('semgravar', () => { if (performance.now() < av) return; av = performance.now() + 60000; UI.msg('Couldn\'t save to disk. Check if there\'s free space.', '#ff6b6b'); }); Som.init();
}
