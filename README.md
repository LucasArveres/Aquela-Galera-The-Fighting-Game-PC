# Aquela Galera - The Fighting Game (PC)

Versão **PC jogável** do *Aquela Galera - The Fighting Game*, para jogar no
computador pelo navegador. A **v2** foi desenvolvida a partir do fork completo
do projeto Mobile do Guigo
([LucasArveres/Aquela-Galera-The-Fighting-Game-Mobile](https://github.com/LucasArveres/Aquela-Galera-The-Fighting-Game-Mobile),
branch `pc-version`, pasta `pc/`), reaproveitando sprites, cenários e logo
reais do projeto original. Nada aqui altera os repositórios do Guigo
(Mobile / 3DS / R36S).

> Estado atual: **v2 jogável**, ainda não é um port completo do jogo Mobile.
> Tem intro, seleção de personagem com 4 lutadores, 3 cenários e luta 1v1
> contra a CPU. A ideia é crescer a partir daqui, colaborando pelo GitHub.

## Como rodar

Opção 1 — abrir direto: dê dois cliques em `index.html` (abre no navegador).

Opção 2 — servidor local (recomendado):

```bash
cd aquela-galera-pc
python3 -m http.server 8000
# depois abra http://localhost:8000 no navegador
```

Não precisa instalar nada além de um navegador moderno. Sprites, cenários e
logo vão embutidos em `assets-1.js` … `assets-6.js`, então o jogo roda mesmo
sem a pasta `assets/` (que guarda os arquivos otimizados usados para gerar
esses arquivos).

## Fluxo do jogo

1. **Intro** — logo real do projeto com os lutadores entrando; `Enter` avança.
2. **Seleção de personagem** — escolha entre **Darkness, Batuta, Alex e Piu**
   com `A`/`D` ou setas, troque o cenário com `C` e confirme com `Enter`/`J`.
   A CPU sorteia um lutador diferente do seu.
3. **Luta** — melhor de 3 rounds, 60 segundos por round.
4. **Vitória** — `Enter` para revanche com os mesmos lutadores/cenário, ou
   `Esc`/`T` para voltar à seleção e trocar de lutador.

## Cenários

Os 3 cenários reais do projeto Mobile: **Bar**, **Terror** e **Treino**
(tecla `C` na tela de seleção para alternar; o nome aparece na tela).

## Controles

| Tecla | Ação |
|---|---|
| `Enter` | Avançar na intro / confirmar seleção / revanche |
| `A` / `D` ou `←` / `→` | Escolher lutador (seleção) · mover (luta) |
| `C` | Trocar cenário (na seleção) |
| `W` | Pular |
| `S` | Agachar / defender (segure para bloquear golpes) |
| `J` | Soco (rápido, pouco dano) · confirmar (seleção) |
| `K` | Chute (mais alcance e dano, mais lento) |
| `L` | Especial (dano alto, tem tempo de recarga) |
| `Esc` / `T` | Voltar à seleção (na tela de vitória) |

## O que já funciona

- Intro animada com a logo real e lutadores entrando
- Seleção de personagem: **Darkness, Batuta, Alex e Piu** (sprites reais),
  CPU sorteia o oponente
- 3 cenários reais (bar, terror, treino), escolhíveis na seleção
- Animações: parado, andar, pular, agachar, soco, chute, especial,
  apanhar, bloquear, cair (K.O.) e vitória
- Barras de vida, timer, placar de rounds e tela de vitória com revanche
  ou volta à seleção
- CPU simples: se aproxima, ataca, defende às vezes e pula
- Hitboxes simples, dano, defesa com dano reduzido, empurrão entre os
  lutadores e limites do palco

## Estrutura

```
index.html      página do jogo
game.js         toda a lógica (Canvas + JavaScript puro, sem bibliotecas)
assets-1.js … assets-6.js   assets embutidos (base64), gerados de assets/
assets/
  logo.png      logo do projeto
  cenarios/     bar.jpg, terror.jpg, treino.jpg
  darkness/     sprites do Darkness (frames usados, otimizados)
  batuta/       sprites do Batuta
  alex/         sprites do Alex
  piu/          sprites do Piu
```

## Origem dos assets

Sprites, cenários e logo vieram do fork completo do repositório Mobile do
Guigo ([DarknessMetal7/Aquela-Galera-The-Fighting-Game-Mobile](https://github.com/DarknessMetal7/Aquela-Galera-The-Fighting-Game-Mobile)):
sprites extraídos de `tools/sprites-*.zip` (guigo, rodolpho, alex, piu),
cenários de `app/src/main/assets/cenarios/` e logo de
`app/src/main/assets/logo.png`, redimensionados/comprimidos para a web.
O código desta versão PC foi escrito para o navegador (Canvas + JS puro).
Direitos do jogo e dos personagens: do Guigo e dos amigos retratados.

## Próximos passos

- [ ] Mais lutadores na seleção (Nuscas, Mushi, Sombra… já têm sprites)
- [ ] Modo 2 jogadores no mesmo teclado
- [ ] Sons/música e narrador
- [ ] Mais golpes, combos e barra de energia
- [ ] Modo arcade e intro mais completa
- [ ] Ajustar balanceamento (dano/alcance/velocidade) com o Guigo
