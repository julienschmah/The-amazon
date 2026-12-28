'use strict';
// Monta a versão das lojas: copia o jogo sem os botões de teste e gera a pasta que vai para a Steam e a Epic.
// Uso: npm install, depois "npm run windows" (ou "npm run linux").
const fs = require('fs'), path = require('path');
const AQUI = __dirname, RAIZ = path.join(AQUI, '..'), JOGO = path.join(AQUI, 'jogo'), alvo = process.argv[2];
fs.rmSync(JOGO, { recursive: true, force: true }); fs.mkdirSync(JOGO);
for (const d of ['css', 'js', 'img', 'fontes', 'vozes']) fs.cpSync(path.join(RAIZ, d), path.join(JOGO, d), { recursive: true });
fs.rmSync(path.join(JOGO, 'js', 'provar.js'));
// português e inglês: refaz o inglês antes, para nunca sair com texto velho
require('child_process').execFileSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'ingles.js')], { stdio: 'inherit' }); fs.rmSync(path.join(JOGO, 'en'), { recursive: true, force: true }); fs.cpSync(path.join(RAIZ, 'en'), path.join(JOGO, 'en'), { recursive: true }); fs.rmSync(path.join(JOGO, 'en/js/provar.js'), { force: true });
for (const a of ['index.html', 'en.html']) {
  let h = fs.readFileSync(path.join(RAIZ, a), 'utf8'); const n = h.length; h = h.replace(/<script src="(?:en\/)?js\/provar\.js[^>]*><\/script>\s*/, '').replace(/<link rel="manifest"[^>]*>\s*/, ''); if (/provar/.test(h) || h.length === n) throw new Error('Os botões de teste ainda estão em ' + a);
  fs.writeFileSync(path.join(JOGO, a), h);
}
fs.copyFileSync(path.join(RAIZ, 'img', 'icone-512.png'), path.join(AQUI, 'icone.png')); console.log('Jogo copiado, sem os botões de teste.');
if (alvo === '--so-copiar') return;
(async () => {
  const { packager } = await import('@electron/packager'), { flipFuses, FuseVersion, FuseV1Options: F } = await import('@electron/fuses'), id = require('./loja.json').steamAppId, sdk = path.join(AQUI, 'steamworks_sdk');
  if (id && !fs.existsSync(sdk)) throw new Error('Com steamAppId preenchido, falta a pasta desktop/steamworks_sdk (baixe o SDK no painel da Steam).');
  const [pasta] = await packager({ dir: AQUI, out: path.join(AQUI, 'saida'), overwrite: true, platform: alvo || 'win32', arch: 'x64', name: 'Muiraquita', executableName: 'Muiraquita', icon: path.join(AQUI, 'icone'), asar: id ? { unpack: '**/*.node' } : true, extraResource: id ? [sdk] : [], electronZipDir: process.env.ELECTRON_ZIPS, ignore: [/^\/saida/, /^\/montar\.js/, /^\/steamworks_sdk/, /^\/lojas/, /^\/LEIAME/, /^\/icone\.ico/], win32metadata: { CompanyName: 'julien', FileDescription: 'Muiraquitã: Lendas da Amazônia', ProductName: 'Muiraquitã: Lendas da Amazônia' } });
  await flipFuses(path.join(pasta, 'Muiraquita' + (alvo === 'linux' ? '' : '.exe')), { version: FuseVersion.V1, [F.RunAsNode]: false, [F.EnableNodeOptionsEnvironmentVariable]: false, [F.EnableNodeCliInspectArguments]: false, [F.OnlyLoadAppFromAsar]: true }); console.log('Pronto: ' + pasta);
})().catch(e => { console.error(e); process.exit(1); });
