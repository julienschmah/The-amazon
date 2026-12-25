'use strict';
// Só no programa de computador (Steam e Epic): sair do jogo, tela cheia da janela e textos sem celular
if (window.Loja) {
  document.body.classList.add('desk'); const C = $('#como'); C.innerHTML = C.innerHTML.replace(/ \((?:no celular|ou o botão|ou Construir)[^)]*\)/g, '').replace(' ou com os botões redondos', ''); C.querySelector('.cel').remove(); C.querySelector('[data-menu]').onclick = () => UI.show('titulo');
  const s = document.createElement('button'); s.innerHTML = '<b>Sair do jogo</b>'; s.onclick = () => Loja.sair(); $('#titulo nav').appendChild(s); $('#sair').textContent = 'Salvar e ir ao menu';
  const pinta = () => $$('.telaB').forEach(b => { b.textContent = Loja.cheia() ? 'Jogar em janela' : 'Tela cheia'; }); $$('.telaB').forEach(b => { b.onclick = () => Loja.alterna(); }); Loja.aoMudar(pinta); const sh = UI.show; UI.show = function (n) { sh.call(this, n); pinta(); }; pinta();
  let av = 0; addEventListener('semgravar', () => { if (performance.now() < av) return; av = performance.now() + 60000; UI.msg('Não consegui salvar em disco. Veja se há espaço livre.', '#ff6b6b'); }); Som.init();
}
