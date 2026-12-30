# Muiraquitã: Lendas da Amazônia

Jogo de sobrevivência em português que roda direto no navegador, sem instalar nada.

Jogar: https://julienschmah.github.io/The-amazon/

Sua mãe, a pesquisadora Luara, sumiu procurando Ratanabá. Colha, cace, fabrique armas e abrigos, suba de nível e acalme os guardiões do folclore: Saci-Pererê, Curupira, Iara, Boitatá, Matinta Pereira, Mula sem Cabeça e Mapinguari. Com três muiraquitãs, a porta de Ratanabá se abre. Com os sete, a Boiúna acorda no altar do lago.

## Português e inglês

`index.html` é o jogo em português e `en.html` é o mesmo jogo em inglês. O inglês é gerado: nunca edite `en.html` nem `en/js/` na mão. Depois de mudar qualquer texto, o `index.html` ou um arquivo de `js/`:

1. `node ferramentas/ingles.js --falta` mostra os textos novos sem tradução. Ponha a tradução em `ferramentas/en/textos.json` (ou em `nao.json`, se não for para traduzir).
2. `node ferramentas/ingles.js` refaz a versão em inglês. Precisa do pacote `acorn` (`npm install` dentro de `desktop/`, ou a variável `ACORN` com o caminho dele).

## O que tem no jogo

- Menu inicial que passeia pelos sete mundos (Amazônia, Ratanabá, Egito, Grande Pirâmide, Grécia, Norte e Caraíbas), com uma faixa que mostra os chefes já vencidos em cada um. As cenas ficam em `img/menu` e são refeitas com `node ferramentas/pintar-menu.js`.
- Você começa sem nada. A história abre com a queda de um teco-teco na mata, com avião, nuvens e floresta em três dimensões, e um tutorial de 14 passos ensina a fazer armas, armadura e comida.
- Segunda fase, o Egito Antigo: quando a Amazônia fica em paz, um barco resgata você e atravessa o tempo até a época em que as pirâmides estavam subindo. Cinco obras com capatazes para libertar, nove deuses com coleira de ouro (Sobek, Bastet, Tot, Anúbis, Hórus, Ísis, Osíris, Set e Rá) e Cleópatra no fim.
- O Egito começa do zero: nível 0, mochila vazia, e só materiais, receitas, comidas, armas e armaduras de lá. As coisas da Amazônia ficam guardadas no barco e voltam com você.
- Terceira fase, a Grécia Antiga: depois de Cleópatra, Jasão espera no cais do Egito com a nau Argo. Doze deuses acorrentados por Cronos (Hermes, Dioniso, Deméter, Ártemis, Apolo, Hefesto, Ares, Afrodite, Atena, Poseidon, Hades e Hera), cada um com morada, clima, chegada e golpes próprios. Depois vem Cronos, no Tártaro, e por último Zeus, no alto do Olimpo, com os deuses assistindo.
- Antes de cada um dos doze deuses há um caminho sagrado, um portal, uma estátua gigante e três selos com guardiões. A arena só abre com os três selos quebrados.
- Cidades de época no Egito e na Grécia: casas de tijolo cru com terraço, celeiro, padaria, oficinas e lago; casas de telha, pórtico, fonte, lagar, tear e teatro. Moram ali 16 pessoas com 32 pedidos: trazer, caçar, procurar, responder charadas e correr contra o tempo.
- **O Submundo**: um mapa inteiro debaixo da Grécia, que se abre no santuário de Hades. Tem cinco rios, o Elísio de Perséfone, almas famosas e oito chefões, cada um com a sua arena: Caronte, Cérbero, Minos, Hécate, Megera, Tânatos, Hades no palácio dele e, no fundo do Tártaro, Tifão. Só Hades é obrigatório.
- A Grécia também começa do zero, com 51 receitas novas, cinco magias gregas e cinco feras das lendas: Minotauro, Medusa, Hidra, Leão de Nemeia e Ciclope. Héstia, Pã e outros divinos ajudam pelo caminho.
- Quarta fase, as Terras do Norte: depois de Cronos, Sigrun espera no porto da Grécia com um navio de cabeça de dragão. Nove deuses e monstros guardam os fios do destino (Skadi, Fenrir, Freia, Loki, Thor, Heimdall, Jörmungandr, Hel e Odin), e no fim vem o Ragnarök, contra Surtur.
- No Norte existe o **frio**: a barra de calor cai na neve, na água e nas nevascas, e você precisa de fogo e roupa quente. São 58 receitas novas, 25 bichos e inimigos, cinco feras das sagas (Hrolf, o troll da ponte, Fáfnir, Garm e Nidhogg), 13 pessoas com 26 pedidos, 15 poderes e a árvore Yggdrasil.
- Quinta fase, as Caraíbas dos piratas (1718): depois de Surtur, Zefa do Leme espera no porto do Norte com um saveiro. Um mapa de mar e ilhas, com Nassau, Tortuga, Palenque e a aldeia taína. Nove chefes guardam as pontas da Rosa dos Ventos (Calico Jack, Anne Bonny, Barba Negra, Soucouyant, Lusca, Bartholomew Roberts, o Holandês Voador, Kraken e Davy Jones), e há cinco assombrações, escorbuto, barco com canhões, árvore própria, cinco lojas e 38 missões.
- Na Amazônia, três mapas: uma floresta de 960 por 960 blocos, com seis regiões próprias, dois rios, cachoeira, vila ribeirinha, trilhas e abrigos, a cidade perdida de Ratanabá e um lugar secreto, que nenhum mapa mostra. Dizem que a cachoeira grande esconde mais do que água.
- Construção livre: paredes, portas, janelas, telhado, móveis e casas prontas, em qualquer lugar da mata.
- Fazenda: seis plantações, rega, adubo, galinhas, cabras, capivaras e abelhas.
- Bancada, forno e fogão, com ferramentas de ferro e pratos que dão força.
- Tochas que se gastam: cada uma dura três minutos na mão. Só a tocha de vagalumes, apanhados à noite, nunca apaga.
- Vila Boa Esperança: pedidos, trocas, pesca e futebol.
- Centenas de lugares pequenos para descobrir por toda a mata, de 31 tipos: malocas, torres, pedras com lendas, carrancas que fazem charadas, uma locomotiva perdida, mesas da Caipora, mastros de desafio e mais. Os pontos lilases no mapa pequeno mostram os que estão perto.
- 12 encontros pelo caminho: redemoinho de Saci, Mãe-do-ouro, estouro de manada, correição de formigas, bichos feridos, corrida de vaga-lumes e outros.
- **O Outro Lado**: um segundo mundo por baixo de cada mapa. Na Amazônia é o Encante, no Egito é o Duat, na Grécia são os campos de Asfódelo. Lá ficam 22 lembranças animadas, 116 tesouros de luz, sombras que caçam você e um bicho de luz que mostra o caminho.
- **A Grande Pirâmide por dentro**: liberte a obra, entre pela porta e procure três penas de Maat. Os enigmas só se resolvem olhando pelo Duat. Na câmara do rei espera Ammit, a Devoradora.
- **Heka**: no Egito as cinco magias são outras (Raio de sol, Boca de areia, Sopro do ankh, Escaravelhos de ouro e Obeliscos do céu).
- **Cada lenda tem a sua chegada**: o vapor fantasma da Boiúna, os olhos do Boitatá no escuro, o chapéu do Boto na água e mais nove.
- **Combate com peso**: combo de três golpes com o último mais forte, pausa no impacto, bicho que desequilibra, contador de golpes e esquiva perfeita (desvie no último instante para o tempo ficar lento e o próximo golpe bater mais).
- **Imagem de cinema**: tochas e fogueiras que fazem sombra, água viva nos quatro mapas, sombra do sol no formato de cada personagem, vento que passa em ondas pelo capim, folhas perto da câmera e cor própria para cada mundo. Num aparelho mais fraco, o jogo baixa os efeitos sozinho. Dá para desligar em Ajustes.
- Som com direção: cada bicho soa do lado em que está, os passos mudam com o chão e tudo abafa quando a vida está no fim.
- Trilha sonora tocada na hora: muda com o lugar, o dia e a noite, e cada chefe tem a sua música, que cresce conforme ele perde vida.
- 11 inimigos com ataques só deles, como Capelobo, Corpo-seco, visagens, gavião-real, tocandiras e caçadores de peles.
- Mais 33 bichos, muitos deles amigáveis. Dá para montar numa anta e adotar um caramelo.
- Todos os bichos e inimigos comuns dos quatro mapas são esculpidos em volume (músculos, pelo, escamas, penas, metal), com luz e sombra, e têm poses próprias para andar, correr, preparar o golpe, atacar, cansar e cair. Em aparelho sem placa de vídeo compatível o jogo usa os desenhos antigos.
- Eventos raros: tempestade, tornado, terremoto e queimada. A mata avisa antes, e dá tempo de achar abrigo.
- Uma invasão alienígena, com nave caída e um comandante ligado a Ratanabá.
- Itens caem no chão e brilham conforme a raridade. Cada chefe deixa um item único.
- Cogumelos e frutas que fazem delirar: mostram segredos, mas cobram depois.
- Pegadas invertidas que levam à toca do Curupira: os dedos apontam para o lado contrário.
- Armaduras em quatro partes: cabeça, peito, braço e pés.
- **Chefes em volume**: os chefes dos quatro mapas têm corpo esculpido em 3D (`js/bichos3d.js`, `js/deuses3d.js` e `js/lendas3d.js`), com uma pose para cada golpe. Sem placa de vídeo, o jogo usa os desenhos antigos.
- 27 chefes, cada um com ataques próprios. Além dos guardiões: Anaconda, Boto, Cuca, Jacaré-açu Ancião e o Comandante Zyr.
- Ratanabá por dentro: cinco bairros, praças de mosaico, pontes, fontes que curam, moradores feitos de luz, quatro braseiros e um cofre com a Máscara do Sol.
- Os três chefes da cidade lutam cada um do seu jeito. O Barão usa gancho, trilhos, dinamite e broca por baixo da terra. Itaguaçu ergue pilares, solta a própria mão e rola feito bola. Aratá queima partes do mosaico, cega quem não se esconde na sombra e cria sóis falsos.
- **Uma árvore por mapa**: Sumaúma na Amazônia (24 habilidades), Árvore de Ished no Egito (25) e Oliveira de Atena na Grécia (25), cada uma com três galhos próprios.
- **Troféus que evoluem**: na aba Chefões, as essências melhoram em três graus o poder e o item de cada chefe vencido. No grau 3 eles despertam um efeito novo.
- **28 criaturas novas**, com jeito próprio de lutar: jaguatirica, morcego-vampiro, besouro-titã, surucucu, grileiro, fogo-fátuo e mutum na mata; hienas, leoas, abutres, ushabtis, hipopótamos, ladrões de tumbas e outros no Egito; sátiros, grifos, sereias, empusas, autômatos de bronze e outros na Grécia. Líderes de bando deixam essência.
- **Lugares vivos**: bandos que levantam voo quando você chega, peixes que saltam, vaga-lumes, luz que passa pela copa, areia que corre no vento, entardecer próprio e sons de cada mapa.
- **Poderes dos chefes**: os chefes dos quatro mapas deixam, cada um, um item e um poder só dele. São três por vez (Y, U, N ou botões redondos; L troca), e cada mapa tem os seus.
- Cinco magias: Bola de fogo, Cipó vivo, Canto das águas, Vaga-lumes e Raio de Tupã.
- 34 conquistas dentro do jogo, três jogos salvos separados e três dificuldades (História, Aventura e Lenda).
- **Arenas de cinema**: cada chefe dos quatro mapas tem o seu clima, com círculo de luz no chão, partículas, raios, calor e sombras gigantes. A entrada, a troca de fase e a derrota têm câmera própria e câmera lenta. Em aparelho fraco o jogo diminui os efeitos sozinho, e a opção "Efeitos dos chefes" deixa tudo leve.
- Ajustes de volume, tamanho dos textos, clarões, tremor da câmera, nitidez, vibração e teclas.
- Cenas ilustradas e um diário com oito páginas para achar.

Ratanabá é uma lenda moderna, sem comprovação científica. O jogo trata a cidade como lenda.

## Jogar com amigos

Até 4 jogadores no mesmo mundo, cada um no seu aparelho (computador ou celular).

1. Quem chama abre o próprio jogo, entra na pausa e toca em **Jogar com amigos**, **Criar partida** e **Enviar convite**.
2. O amigo abre o convite, ou toca em **Jogar com amigos** no menu e escreve o código de 6 letras.

- Mobs, chefes, construções, baús, árvores derrubadas e horário são os mesmos para todos. Cada um tem a sua mochila, e a vitória, a experiência e o item do chefe valem para todos que estão perto.
- Chefe fica mais resistente com mais gente por perto. Quem cai pode ser levantado por um amigo.
- O amigo entra com a mesma força de quem chamou, e o jogo salvo dele não muda. Se voltar à mesma partida, continua com o herói que tinha.
- Com amigos o jogo não pausa: a mochila aberta não para o mundo.
- Os aparelhos se ligam direto um no outro (WebRTC). Para se acharem, usam quadros de recado públicos (MQTT), com tudo cifrado pelo código da partida. Algumas redes muito fechadas não deixam ligar; nesse caso, tentar no Wi-Fi.
- Código: `js/fio.js` (ligação), `js/rede.js` (partida) e `css/rede.css`.

## Controles

| Tecla | Ação |
| --- | --- |
| W A S D | Andar |
| Mouse | Mirar e atacar |
| Espaço | Desviar |
| Shift | Correr |
| E | Colher, pegar do chão, beber, abrir, conversar |
| 1 a 0 | Trocar de arma |
| Z, X, V, B, G | Magias |
| Q, R, F | Comer, beber, curar |
| K | Habilidades |
| J | Diário |
| C | Mochila e fabricação |
| M | Mapa |
| H | Construir |
| T | Atravessar para o Outro Lado |
| Y, U, N | Poderes dos chefes (L troca) |

As teclas podem ser trocadas em Opções, Ajustes. O jogo também funciona inteiro com controle: as ações aparecem na tela quando ele é usado, e segurar LT mostra os atalhos.

No celular, os controles aparecem na tela, e o melhor é jogar deitado. Se a rotação do aparelho estiver travada, o próprio jogo gira a tela (muda em Opções ou Pausa). O polegar esquerdo anda em qualquer ponto da parte esquerda, e os botões ficam à direita.

## Rodar no computador

Abra o arquivo `index.html` no navegador. O progresso fica salvo no próprio navegador.

## Versão de computador (Steam e Epic)

Fica na pasta `desktop`. É o mesmo jogo dentro de um programa próprio, sem os botões de teste e com "Sair do jogo" no menu. O progresso fica em `%APPDATA%/Muiraquita/salvos`.

1. Instale o Node.js e, dentro de `desktop`, rode `npm install`.
2. `npm run testar` abre o jogo. `npm run windows` monta a pasta `desktop/saida/Muiraquita-win32-x64`, que é a que vai para as lojas.
3. A ligação com a Steam é opcional e ainda não foi testada com a loja: precisa do número do aplicativo em `loja.json` e do SDK da Steam em `desktop/steamworks_sdk`.

A letra do título é a Cinzel Decorative, de Natanael Gama, com licença OFL (`fontes/OFL.txt`).
