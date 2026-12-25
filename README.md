# Aquela Galera - The Fighting Game (PC)

Primeira versão **PC jogável** do *Aquela Galera - The Fighting Game*, feita para
testar a gameplay no computador. É um projeto **separado** das versões do Guigo
(Mobile / 3DS / R36S) — nada aqui altera aqueles repositórios.

> Estado atual: **protótipo inicial**, não é um port completo do jogo Mobile.
> Hoje tem uma luta 1v1 contra a CPU, com dois lutadores. A ideia é crescer a
> partir daqui, colaborando pelo GitHub.

## Como rodar

Opção 1 — abrir direto: dê dois cliques em `index.html` (abre no navegador).

Opção 2 — servidor local (recomendado):

```bash
cd aquela-galera-pc
python3 -m http.server 8000
# depois abra http://localhost:8000 no navegador
```

Não precisa instalar nada além de um navegador moderno. Os sprites e o cenário
vão embutidos em `assets-1.js` … `assets-11.js`, então o jogo roda mesmo sem a pasta `assets/`
(que guarda os arquivos originais usados para gerar esses arquivos).

## Controles

| Tecla | Ação |
|---|---|
| `Enter` | Começar / revanche |
| `A` / `D` | Mover para esquerda / direita |
| `W` | Pular |
| `S` | Agachar / defender (segure para bloquear golpes) |
| `J` | Soco (rápido, pouco dano) |
| `K` | Chute (mais alcance e dano, mais lento) |
| `L` | Especial (dano alto, tem tempo de recarga) |

A luta é **melhor de 3 rounds**, com 60 segundos por round.

## O que já funciona

- Tela de título com instruções
- Luta 1v1: **Darkness** (você) × **Batuta** (CPU)
- Cenário do bar e sprites reais dos personagens
- Animações: parado, andar, pular, agachar, soco, chute, especial,
  apanhar, bloquear, cair (K.O.) e vitória
- Barras de vida, timer, placar de rounds e tela de vitória com revanche
- CPU simples: se aproxima, ataca, defende às vezes e pula
- Hitboxes simples, dano, defesa com dano reduzido, empurrão entre os
  lutadores e limites do palco

## Estrutura

```
index.html      página do jogo
game.js         toda a lógica (Canvas + JavaScript puro, sem bibliotecas)
assets/
  bar.jpg       cenário
  darkness/     sprites do Darkness (frames usados, otimizados)
  batuta/       sprites do Batuta (frames usados, otimizados)
```

## Origem dos assets

Os sprites e o cenário vieram do repositório Mobile do Guigo
([DarknessMetal7/Aquela-Galera-The-Fighting-Game-Mobile](https://github.com/DarknessMetal7/Aquela-Galera-The-Fighting-Game-Mobile)),
extraídos dos arquivos `tools/sprites-guigo.zip`, `tools/sprites-rodolpho.zip`
e `app/src/main/assets/cenarios/bar.png`, redimensionados/comprimidos para a web.
O código desta versão PC foi escrito do zero para este protótipo.
Direitos do jogo e dos personagens: do Guigo e dos amigos retratados.

## Próximos passos

- [ ] Subir este projeto para um repositório PC no GitHub do Lucas e
      convidar o Guigo como colaborador
- [ ] Tela de seleção de personagem (os outros lutadores já têm sprites)
- [ ] Modo 2 jogadores no mesmo teclado
- [ ] Sons/música e narrador
- [ ] Mais golpes, combos e barra de energia
- [ ] Ajustar balanceamento (dano/alcance/velocidade) com o Guigo
