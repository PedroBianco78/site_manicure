# Site Andrea Bianco — Especificação

Site profissional de **Andrea Bianco, manicure e cabeleireira**. O objetivo é **encantar desde o primeiro contato**: o site deve ser bonito mesmo parado, reagir ao cursor no computador e ao toque no celular, e levar a cliente até o pedido de horário pelo WhatsApp com o mínimo de esforço.

Tem as mesmas funcionalidades do site do Fernando Werner (serviços, portfólio do Instagram, avaliações do Google, agendamento pelo WhatsApp), mas **identidade visual e layout próprios**, para não parecer uma cópia.

---

## 1. Identidade visual

### Paleta do logo oficial (rosa claro, rosa do AB, malva, rosé dourado)

| Token | Cor | Uso |
|---|---|---|
| `--c-cream` | `#FFF8F7` | fundo principal (fundo do emblema) |
| `--c-nude` | `#F3D5D8` | fundos suaves, cartões (aquarela do logo) |
| `--c-blush` | `#FDE8EA` | destaques suaves, formas do fundo vivo |
| `--c-rose` | `#B0566B` | rosa do "AB" fechado: destaques, links, ícones (contraste AA sobre o creme) |
| `--c-rose-soft` | `#EE9EAA` | rosa do "AB": detalhes, brilhos |
| `--c-plum` | `#5F3A46` | malva escuro (linhas do logo): botão principal, seção escura |
| `--c-gold` | `#DCAB9D` | rosé dourado: brilhos, detalhes |
| `--c-ink` | `#4A3338` | texto |

### Tipografia

- **Bodoni Moda**: títulos. É uma serifa de alto contraste, com itálico glamoroso, bem art déco.
- **Poiret One**: rótulos e menus em caixa alta espaçada. É uma geométrica clássica dos anos 20.
- **Manrope**: textos corridos e botões.
- **Allura**: assinatura cursiva no logo ("Andréa Bianco").

### Estilo art déco

- **Cantos chanfrados** (cortados em ângulo) com **filete dourado**, inclusive nas diagonais. Valem para botões, cartões, cabeçalho, seletor Unhas/Cabelo, horários e formulários. Utilitários: `chamfer`, `chamfer-sm/lg/xl`, `deco-border`, `deco-shadow`.
- **Raios de sol (sunburst)** dourados girando devagar no topo, atrás da foto da Andréa (que fica num círculo com anel duplo) e na chamada final.
- **Ornamentos:**
  - divisores com losangos;
  - leque no topo do rodapé;
  - cantoneiras douradas;
  - ícones e marcadores em **losango**.
- **Diferença em relação ao site do Fernando:** lá o estilo é editorial, com linhas retas. Aqui é geométrico e ornamentado, sem cantos arredondados.

---

## 2. Efeitos e movimento

| Efeito | Onde | Como funciona |
|---|---|---|
| **Fundo vivo** | topo da página inicial e chamada final | Formas em degradê rosé, nude e dourado que flutuam e mudam de forma devagar. O site fica bonito parado. |
| **Título animado** | topo da página inicial | As palavras do título surgem uma a uma, subindo com desfoque. |
| **Faixa de serviços** | logo abaixo do topo | Nomes dos serviços rolando sem parar. A faixa pausa quando o cursor passa por cima. |
| **Efeito de cursor** | computador | O cursor do sistema continua igual (seta e mãozinha). Por trás dele segue um **brilho rosado suave**, que fica mais intenso e dourado sobre botões e links, e o cursor deixa um **rastro de brilhos**. |
| **Brilho ao tocar/clicar** | celular e computador | Cada toque ou clique solta uma pequena explosão de brilhos e pétalas no ponto tocado. |
| **Botões magnéticos** | computador | Os botões principais são "puxados" levemente na direção do cursor. |
| **Cartões com inclinação** | computador | Os cartões de especialidade inclinam em 3D acompanhando o cursor, com um reflexo de luz. |
| **Revelar ao rolar** | todas as páginas | Seções, cartões e fotos surgem com movimento ao entrar na tela, em sequência. |
| **Parallax** | fotos e formas | Imagens e formas se movem em velocidades diferentes ao rolar. |
| **Linha do tempo desenhada** | "Como funciona" | A linha que liga as etapas se desenha conforme a página é rolada. |

### Regras de acessibilidade e desempenho

- **Menos movimento:** se o sistema da visitante estiver configurado para "reduzir movimento", as animações são desligadas ou trocadas por versões discretas, e o site continua completo.
- **Efeito de cursor:** só aparece em dispositivos com mouse e nunca substitui o cursor do sistema.
- **Desempenho:**
  - todos os efeitos de partículas usam uma única camada `<canvas>`, que só anima enquanto há partículas;
  - as animações usam apenas `transform` e `opacity`, que não pesam no navegador.
- **Os efeitos nunca bloqueiam cliques nem a leitura.**

---

## 3. Páginas

### 3.1 Início

1. **Topo:**
   - fundo vivo;
   - selo "Manicure & Cabeleireira · [cidade]";
   - título animado "Das unhas aos fios, *beleza que encanta.*";
   - texto curto;
   - botões **Agendar horário** (magnético) e **Ver serviços**.
2. **Faixa de serviços** rolando.
3. **Dois mundos: Unhas / Cabelo:** um seletor alterna entre as especialidades de unhas e de cabelo. Cada uma mostra cartões com inclinação, ícone, descrição e preço inicial.
4. **Sobre a Andrea:** foto em formato de arco com parallax, texto de apresentação e destaques.
5. **Como funciona o atendimento:** etapas ligadas por uma linha que se desenha ao rolar.
6. **Instagram:** posts recentes. Só aparece quando houver posts cadastrados.
7. **Avaliações do Google:** widget e botão "Avaliar no Google". Só aparece quando configurado.
8. **Visite / contato:** endereço, WhatsApp, Instagram e horário de funcionamento, com uma chamada final "Vamos marcar?" sobre o fundo vivo.

### 3.2 Serviços

- Seletor **Unhas / Cabelo** no topo.
- Lista por categoria, com nome, descrição, duração e preço ("a partir de" quando for o caso).
- Bloco de **exemplos** (fotos) por categoria, quando houver fotos.

### 3.3 Portfólio

- Posts do Instagram incorporados.
- Enquanto não houver posts, aparece um convite para seguir o perfil.

### 3.4 Agendar (agenda do Google + WhatsApp)

1. **Serviços:** escolher um ou mais, de unhas e/ou cabelo.
2. **Data:** só dias de funcionamento, sem datas passadas.
3. **Horário:** só horários em que o atendimento **termina até o fechamento**. Com a agenda conectada, **só os horários livres na agenda do Google da Andréa**.
4. **Enviar:**
   - **com a agenda conectada:** nome, WhatsApp e observações. O pedido entra na agenda dela como **⏳ PEDIDO** (amarelo), bloqueando o horário. A Andréa **aceita** (o evento vira ✅, verde) ou **recusa** (o evento é apagado) por links no próprio evento. A cliente avisa pelo WhatsApp com a mensagem pronta;
   - **sem a agenda conectada:** abre o WhatsApp da Andréa com a mensagem pronta, perguntando se o horário está disponível.

Como conectar: veja **AGENDA-SETUP.md**. Tudo é gratuito: Cloudflare Workers, Google Calendar API e Turnstile.

---

## 4. Conteúdo

Tudo fica centralizado em `src/data/site.ts`.

**Enquanto o conteúdo real não chega, o site usa conteúdo provisório,** e uma faixa "Prévia" no topo avisa isso. Para retirar a faixa, mude `preview` para `false`, **depois** de trocar todo o conteúdo.

| Item | Situação | O que enviar |
|---|---|---|
| Nome | **real**: Andréa Passos Bianco (exibido como "Andréa Bianco") | — |
| Endereço | **real**: Rua Vicente Leporace, 91 — Osasco, SP | — |
| WhatsApp / telefone | **real**: (11) 98403-0763 | — |
| E-mail | **real**: andrea_bianco@outlook.com | — |
| Instagram | **real**: @dea_bianco | links de posts para o portfólio |
| Serviços, preços e durações | provisório | lista real de unhas e cabelo |
| Horário de funcionamento | 8h às 20h (confirmado); dias: terça a sábado (a confirmar) | dias da semana |
| Foto da Andrea | ausente (há um monograma no lugar) | 1 foto vertical |
| Fotos de trabalhos | ausentes | fotos por categoria |
| Posts do Instagram | ausentes | links dos posts |
| Avaliações do Google | não configurado | código do widget (Trustindex) e link de avaliação |
| Logo | oficial (emblema AB — src/assets/logo-emblema.webp; ícone da aba em public/favicon.png) | — |

Se o número do WhatsApp for removido de `site.ts`, o agendamento avisa que ele não está configurado e não envia a mensagem.

---

## 5. Tecnologia

- **Base:** React 19, TypeScript, Vite, TanStack Router (rotas por arquivo) e Tailwind CSS v4.
- **Efeitos:** feitos sem bibliotecas extras de animação, com CSS, `IntersectionObserver`, `requestAnimationFrame` e um `<canvas>`. Assim o site continua leve.
- **Formulários:** React Hook Form + Zod.
- **Datas:** date-fns + React Day Picker (pt-BR).
- **Publicação:** Cloudflare Worker (`wrangler.jsonc`). Ele serve o site estático (pasta `dist`) e o **servidor da agenda** (`worker/`, rotas `/api/*`), que fala com o Google Agenda por uma conta de serviço.
- **Desenvolvimento local:** `npm run dev` (site) e `npm run dev:api` (servidor da agenda, com segredos em `.dev.vars`, que fica fora do Git).

### Estrutura

```
src/
  data/site.ts            conteúdo: contatos, serviços, horários
  lib/booking/            regras de horários e tipos
  components/fx/          efeitos: cursor, brilhos, revelar, parallax, fundo vivo…
  components/site/        cabeçalho, rodapé, logo, seções reutilizáveis
  components/ui/          botão, campos, calendário
  routes/                 páginas: início, serviços, portfólio, agendar
worker/                   servidor da agenda (Cloudflare Worker + Google Agenda)
```
