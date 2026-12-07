# Coruja Analítica: formato de conteúdo

Definido pelo dono da página em 06/12/2026. Vale a partir de 08/12/2026.
Estilo e voz iguais aos da página Traço de Fé (@tracodefe9).

## Frequência: 5 posts por dia (3 Reels + 2 posts estáticos)

| Horário (Brasília) | Formato |
|---|---|
| 07h | Post estático (simples) |
| 12h | Reel animado |
| 17h | Post estático (carrossel de 7 imagens) |
| 19h | Reel animado |
| 21h | Reel animado |

A ordem dos estáticos alterna entre os dias (simples às 07h e carrossel às 17h, e vice-versa).

## Reels animados
- Duração: cerca de 60 a 75 segundos.
- Roteiro narrativo: uma pequena história com começo, virada e lição. Exemplos: um filósofo, um personagem do dia a dia, um conceito de psicologia contado como cena.
- Abre com uma frase de impacto nos primeiros 2 segundos.
- Termina com uma pergunta ou reflexão para o espectador.
- Narração gerada no **Dark Planner** (API de áudio) com a voz **Guilherme - Brazilian Narrator** (id `6b4612bb-7f3a-40fc-8a0a-3a22eea91283`), escolhida pelo dono em 07/12/2026. Voz masculina, brasileira, madura e calma.
- Visual em ilustração vetorial plana e colorida:
  - personagens em estilo cartoon;
  - céu em degradê, raios de luz e colinas em camadas;
  - cenas que mudam a cada frase, com movimento suave de câmera.
- Legenda sincronizada palavra por palavra, em fonte condensada branca, com a palavra-chave em laranja (`#F2B45A`).
- Referência (autor e obra) em texto pequeno no topo, quando houver citação.
- Formato 1080x1920, 30 fps.

## Posts estáticos
- Mesmo universo visual dos Reels: ilustração, degradê e título em fonte condensada com destaque em laranja.
- Carrossel: 7 imagens (capa, 5 itens e fechamento com pergunta).
- Simples: 1 imagem com lista ou frase forte.
- Formato 1080x1350.

## Regras de conteúdo
- Nicho: psicologia, comportamento, ansiedade e filosofia (estoicos e outros pensadores).
- Tom: filosófico e reflexivo, acolhedor e sem promessas de cura.
- Citações só quando forem confiáveis. Na dúvida, apresentar como "ideia de" e não como frase literal.
- Temas sobre sofrimento intenso indicam ajuda profissional ou o CVV (188).
- Divulgação do ebook "Manual da Mente Ansiosa" (Kiwify) entra quando o link estiver disponível.

## Publicação
- Fila em `fila/<data>-<hora>.json`. Só é publicado o post com `"aprovado": true`.
- Tarefa agendada roda às 06h57, 11h57, 16h57, 18h57 e 20h57 e executa `node publish.js`.

## Produção (passo a passo)
1. Roteiro do Reel em `roteiros/<data>-<hora>.json` (cenas com `*destaque*`, personagens fixos de `anim/elenco.js`).
2. Post estático em `posts/<data>-<hora>.json`.
3. `tools/narrar-todos.sh`: gera no Dark Planner a narração e a legenda palavra por palavra de cada roteiro (em `build/`).
4. `tools/render-reels.sh`: monta os Reels em `media/<id>/video.mp4` e `capa.jpg`.
5. `node anim/estatico.js posts/<id>.json media/<id>`: gera as imagens dos estáticos.
6. `node tools/fila.js`: cria os itens da fila com `"aprovado": true`.
