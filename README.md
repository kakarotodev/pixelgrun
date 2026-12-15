# Pixel Arena
Arena shooter offline em HTML5, CSS e JavaScript, sem dependências.

## Rodar no computador
Abra `index.html` no navegador (ou rode `python -m http.server` e acesse http://localhost:8000).

## Publicar no GitHub Pages
1. Crie um repositório público no GitHub.
2. Add file > Upload files: arraste `index.html`, `style.css`, `README.md` e a pasta `js` (descompactados). Commit.
3. Settings > Pages > Source: Deploy from a branch > `main` / `(root)` > Save.
4. Em alguns minutos o jogo estará em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Personalizar (js/config.js)
- Armas: `WEAPONS` (dano, cadência, pente, alcance...).
- Mapas: `MAPS` (um quadrante de obstáculos, espelhado automaticamente).
- Personagens: `SKINS` (cores e requisito). O desenho fica em `sprite()` de `js/render.js`.

## Incluído
3 modos, 4 mapas, 5 armas, itens, bots com estados, visão, desvio, cobertura e busca de caminho,
3 dificuldades, teclado/mouse/toque, pausa, placar, sons e música sintetizados, 6 skins, estatísticas e conquistas.

## Limitações
- Sem pasta `assets`: sprites e sons são gerados por código.
- Animações e transições simples; corrida aparece com o item de velocidade.
- Projéteis e partículas não usam pool de reutilização.
- Não há gerenciamento de salas nem remapeamento de teclas.
- Controles de toque e equilíbrio das armas precisam de teste em aparelhos reais.
