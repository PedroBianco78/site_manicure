# Conectar o site à agenda do Google da Andréa

Com a agenda conectada, o agendamento do site passa a:

1. Mostrar **só os horários realmente livres** na agenda do Google da Andréa. A cliente vê apenas "livre" ou "ocupado", nunca o que está marcado.
2. Ao enviar, criar um **pedido provisório** na agenda dela (**⏳ PEDIDO — Nome — Serviço**, em amarelo). O pedido **bloqueia o horário** para ninguém mais pedir o mesmo.
3. A cliente avisa a Andréa pelo WhatsApp, com a mensagem já pronta.
4. No evento da agenda há dois links:
   - **✅ ACEITAR:** o evento vira **✅ Nome — Serviço**, em verde;
   - **❌ RECUSAR:** o evento é apagado e o horário volta a ficar livre.

**Custo: zero.** O site usa Cloudflare Workers (plano grátis), Google Calendar API (grátis, sem cartão) e, opcionalmente, Cloudflare Turnstile (grátis).

Enquanto a conexão **não estiver configurada**, o site funciona como antes: todos os horários do expediente aparecem e o pedido vai só pelo WhatsApp.

---

## Parte 1 — Google Cloud (quem cuida do site faz, uma vez)

1. Acesse **console.cloud.google.com** e entre com uma conta Google. Pode ser a sua.
2. **Crie um projeto:** menu do topo → *Novo projeto* → nome `agenda-andrea` → *Criar*.
3. **Ative a API do Google Agenda:**
   - menu ☰ → *APIs e serviços* → *Biblioteca*;
   - procure **Google Calendar API** → *Ativar*.
4. **Crie a conta de serviço:**
   - menu ☰ → *IAM e administrador* → *Contas de serviço* → **Criar conta de serviço**;
   - nome `site-agenda` → *Criar e continuar* → *Concluir*. Não precisa dar nenhum papel.
5. **Gere a chave:**
   - abra a conta criada → aba **Chaves** → *Adicionar chave* → *Criar nova chave* → **JSON** → *Criar*;
   - um arquivo `.json` será baixado. **Guarde em lugar seguro e nunca coloque no GitHub.**
6. Anote o **e-mail da conta de serviço**, algo como `site-agenda@agenda-andrea.iam.gserviceaccount.com`. Ele também está no arquivo, no campo `client_email`.

> Não é preciso ativar faturamento nem cadastrar cartão.

## Parte 2 — Agenda da Andréa (ela faz, ou alguém com a conta dela)

1. No computador, abra **calendar.google.com** com a conta Google onde ela marca os horários.
2. Na lateral esquerda, em *Minhas agendas*, passe o mouse sobre a agenda → **⋮** → **Configurações e compartilhamento**.
3. Em **Compartilhar com pessoas e grupos específicos** → *Adicionar pessoas e grupos*:
   - cole o **e-mail da conta de serviço** (Parte 1, passo 6);
   - permissão: **Fazer alterações nos eventos**;
   - *Enviar*.
4. Mais abaixo, em **Integrar agenda**, copie o **ID da agenda**. Na agenda principal, costuma ser o próprio Gmail dela.

## Parte 3 — Cloudflare (onde o site fica publicado)

O site precisa estar publicado como **Worker** na Cloudflare, igual ao do Fernando: repositório no GitHub ligado à Cloudflare, com:

| Campo | Valor |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Depois, cadastre os **segredos**:
- no painel: **Workers e Pages** → `site-andrea-bianco` → **Configurações** → **Variáveis e segredos** → *Adicionar* → tipo **Segredo**;
- ou pelo terminal: `npx wrangler secret put NOME`.

| Nome | Valor |
|---|---|
| `GOOGLE_CLIENT_EMAIL` | campo `client_email` do arquivo `.json` |
| `GOOGLE_PRIVATE_KEY` | campo `private_key` do arquivo `.json`, inteiro, de `-----BEGIN PRIVATE KEY-----` até `-----END PRIVATE KEY-----`. Pode colar com os `\n`. |
| `CALENDAR_ID` | ID da agenda da Andréa (Parte 2, passo 4) |
| `LINK_SECRET` | um texto aleatório longo, de 40 caracteres ou mais, por exemplo gerado por um gerenciador de senhas. Ele assina os links de aceitar e recusar. |

Depois de salvar, faça uma nova publicação (*Deploy*) para os segredos valerem.

## Parte 4 (opcional, recomendado) — Proteção contra robôs

1. No painel da Cloudflare: **Turnstile** → *Adicionar widget* → domínio do site, por exemplo `site-andrea-bianco.<conta>.workers.dev` e o domínio próprio, se houver → modo **Gerenciado**.
2. Copie a **chave do site** (pública) para `turnstileSiteKey` em `src/data/catalog.ts`.
3. Cadastre a **chave secreta** como segredo `TURNSTILE_SECRET`, como na Parte 3.

## Parte 5 — Testar

1. Abra o site → **Agendar** → escolha serviços e um dia.
   - Deve aparecer **"Agenda atualizada agora"**.
   - Horários que já têm compromisso na agenda da Andréa **não aparecem**.
2. Envie um pedido de teste com o seu nome e WhatsApp.
3. Na agenda da Andréa deve surgir **⏳ PEDIDO — …**, em amarelo, com os links na descrição.
4. Clique em **✅ ACEITAR** e confira se o evento ficou verde. Ou clique em **❌ RECUSAR** e confira se ele sumiu.

### Se algo não funcionar

| Sintoma | Causa provável |
|---|---|
| Não aparece "Agenda atualizada agora" | algum segredo faltando ou com erro, ou a publicação foi feita antes de salvar os segredos |
| Erro "Não foi possível falar com a agenda" | a agenda não foi compartilhada com o e-mail da conta de serviço, ou o `CALENDAR_ID` está errado |
| Página "Link inválido" ao aceitar | o `LINK_SECRET` mudou depois que o pedido foi criado |

Os erros detalhados aparecem no painel da Cloudflare: Worker → **Observabilidade / Logs**.

---

## Como a Andréa usa no dia a dia

- **Novo pedido:** aparece na agenda em **amarelo**, como "⏳ PEDIDO — Nome — Serviço". Ela também recebe a mensagem da cliente no WhatsApp.
- **Responder:** abrir o evento e tocar em **✅ ACEITAR** ou **❌ RECUSAR**. Na descrição também há o link do WhatsApp da cliente, para avisar que o horário foi confirmado.
- **Compromissos dela:** os eventos que ela mesma cria continuam como sempre e bloqueiam esses horários no site automaticamente.
- **Mudar o expediente** (dias e horários em que o site oferece horários): fica em `HOURS` e `DAYS_OFF`, em `src/data/catalog.ts`.

## Segurança

- **A chave do Google fica só nos segredos da Cloudflare.** Ela nunca vai para o código nem para o GitHub. O arquivo `.json` baixado pode ser apagado do computador depois de cadastrado.
- **A cliente só vê "livre" ou "ocupado".** Títulos e detalhes dos eventos da Andréa nunca saem da agenda.
- **Os links de aceitar e recusar são assinados.** Não dá para inventar um link para mexer na agenda.
