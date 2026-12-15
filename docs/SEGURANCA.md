# Segurança da ABT Academy

Este documento descreve as proteções do portal e o que tem de ser ativado no servidor. A última auditoria foi feita em dezembro de 2026.

## 1. Proteções no código

| Ameaça | Proteção | Onde |
|---|---|---|
| **Injeção de SQL** | Todos os acessos à base de dados passam pelo Prisma, que envia os valores separados da consulta. Não há SQL escrito à mão no portal. | `src/lib/db.ts` e todas as ações |
| **Força bruta na entrada** | Até 20 tentativas por IP em 15 minutos, e até 10 tentativas por conta em 15 minutos. O segundo limite trava ataques espalhados por muitos IPs contra a mesma conta. A mensagem de erro não revela se a conta existe. | `src/app/actions/auth.ts` |
| **Força bruta no código de recuperação** | Até 10 tentativas por IP em 15 minutos e 5 por conta numa hora. O código tem 12 caracteres (cerca de 60 bits). Só o HMAC é guardado. | `src/lib/accounts.ts`, `src/lib/crypto.ts` |
| **Outras tentativas repetidas** | Inscrição (10 por IP numa hora), mudança de palavra-passe (5 em 15 minutos), novo código de recuperação, consentimento parental, pedidos de revisão de uma nota (10 por dia), prompts (500 por conta). | ações em `src/app/actions/` |
| **Contornar os limites com um IP falso** | O IP é calculado pelo servidor (`app.js`). Nunca se usa o que o visitante escreve no cabeçalho `X-Forwarded-For`. | `app.js`, `src/lib/client-ip.ts` |
| **Pedidos em paralelo para passar um limite** | O contador é incrementado de forma atómica na base de dados. | `src/lib/ratelimit.ts` |
| **Palavras-passe** | bcrypt com custo 11, entre 8 e 200 caracteres. Mudar a palavra-passe termina as sessões nos outros aparelhos. | `src/lib/passwords.ts`, `src/app/actions/profile.ts` |
| **Roubo de sessão** | Cookie `httpOnly`, `secure` e `SameSite=Lax`. Na base de dados só fica o hash do token. A sessão expira ao fim de 30 dias e é apagada ao suspender a conta. | `src/lib/auth.ts` |
| **Acesso a dados de outra pessoa** | Todas as ações filtram pelo utilizador da sessão (`userId: u.id`). Cada página de administração verifica o papel, e não só o layout, que o Next.js pode saltar. | `src/app/actions/*`, `src/app/admin/*` |
| **CSRF (pedidos forjados)** | As ações do Next.js recusam pedidos de outra origem. O cookie é `SameSite=Lax`. | Next.js |
| **XSS (código injetado nas páginas)** | O React escapa todo o texto. Não há HTML vindo da base de dados. A política de conteúdo (CSP) só deixa correr scripts do próprio portal. | `next.config.mjs` |
| **Clickjacking** | `X-Frame-Options: DENY` e `frame-ancestors 'none'`. | `next.config.mjs` |
| **Ficheiros enviados** | Só administradores enviam ficheiros, e só mp4, webm, jpg, png e pdf. O nome é limpo e não há subpastas nem ficheiros ocultos. Os ficheiros são servidos com o tipo certo e `nosniff`. | `src/app/actions/admin.ts`, `src/app/media/` |
| **Páginas privadas guardadas no aparelho** | O perfil, o código de recuperação, a administração e a área do formador são enviados com `no-store`. O modo offline não os guarda, e «Sair» apaga as páginas guardadas. É importante em telemóveis partilhados. | `next.config.mjs`, `public/sw.js` |
| **Rajadas de pedidos (DDoS simples, robôs)** | 300 pedidos por minuto por IP (variável `REQUESTS_PER_MINUTE`). Os ficheiros estáticos não contam. As ligações lentas são cortadas («slowloris»). | `app.js` |
| **Segredo fraco** | Em produção, se `APP_SECRET` faltar ou tiver menos de 32 caracteres, as funções que dependem dele (códigos de recuperação) dão erro em vez de usarem um segredo fraco. O `deploy-cpanel.sh` também o verifica. | `src/lib/crypto.ts` |
| **HTTPS** | HSTS de 2 anos e `upgrade-insecure-requests` quando `APP_URL` começa por `https://`. | `next.config.mjs` |
| **Exportação para Excel** | As células começadas por `=`, `+`, `-` ou `@` são neutralizadas, para não serem lidas como fórmulas. | `src/app/admin/exportar/route.ts` |
| **Registo de ações** | As ações sensíveis ficam no registo de auditoria: entradas de administração, reposições, mudanças de palavra-passe, consentimentos e apagamentos. | `src/lib/audit.ts` |

## 2. O que tem de ser ativado no servidor (cPanel/WHM)

O código não chega sozinho para resistir a um ataque de negação de serviço (DDoS) a sério: esse tem de ser travado antes de chegar ao servidor.

1. **Cloudflare (recomendado, plano gratuito).**
   - Pôr o domínio atrás do Cloudflare com o proxy ativo (nuvem laranja).
   - SSL/TLS em modo «Full (strict)».
   - Ativar «Bot Fight Mode».
   - Criar uma regra de limite de pedidos para `/entrar` e `/recuperar`.
   - Num ataque, ativar o modo «I'm Under Attack».
   - Atenção: atrás do Cloudflare, o IP dos visitantes chega no cabeçalho `CF-Connecting-IP`. Instale no WHM o módulo `mod_remoteip` com os IPs do Cloudflare, para que o Apache entregue ao portal o IP verdadeiro.
2. **ModSecurity com as regras OWASP** (WHM → Security Center → ModSecurity Vendors → OWASP ModSecurity Core Rule Set).
3. **Firewall CSF/LFD**, ou Imunify360 se o fornecedor o tiver:
   - limitar as ligações por IP (`CT_LIMIT`);
   - bloquear quem falha repetidamente o SSH ou o cPanel.
4. **cPHulk** (WHM → Security Center): proteção contra força bruta no acesso ao cPanel, ao WHM e ao SSH.
5. **SSH só com chave**, sem entrada de root por palavra-passe. Autenticação de dois fatores no WHM e no cPanel.
6. **AutoSSL e «Force HTTPS Redirect»** no domínio (ver `PUBLICAR-CPANEL.md`).
7. **PostgreSQL** só a escutar em `localhost`, que é o padrão do cPanel. Nunca abrir a porta 5432 na firewall.
8. **Atualizações:**
   - `npm audit` a cada atualização do portal;
   - atualizar o Next.js dentro da versão 15 (`npm install next@15 eslint-config-next@15`);
   - atualizações automáticas do sistema no WHM.

### Verificar que o portal vê o IP verdadeiro

Depois de publicar, entre como administrador. No fundo de cada página da administração aparece «IP visto pelo servidor».

- Se mostrar o seu IP público, os limites por IP funcionam.
- Se mostrar «desconhecido» ou um IP do próprio servidor, o proxy não está a passar o IP. Nesse caso, os limites por IP passam a um contador comum, com um teto 20 vezes maior, e os limites por conta continuam a valer. Peça ao fornecedor que ative o `X-Forwarded-For` (Nginx do cPanel) ou o `mod_remoteip`.

## 3. Pontos conhecidos e decisões

- A CSP permite `'unsafe-inline'` nos scripts. É exigido pelo Next.js sem um sistema de *nonces*, que obrigaria todas as páginas a serem geradas no momento. Como não há HTML vindo de utilizadores, o risco é baixo.
- O `npm audit` ainda aponta vulnerabilidades em pacotes usados só na compilação ou pela linha de comandos do Prisma, e não pelo portal em funcionamento:
  - `postcss` dentro do Next.js, que só processa o CSS do próprio portal;
  - `effect` e `deepmerge-ts`, usados pelo `prisma` CLI.

  Desaparecem quando o Next.js e o Prisma publicarem versões corrigidas.
- Apagar a conta não pede a palavra-passe, só a palavra «APAGAR» com a sessão aberta. É uma escolha de simplicidade para os jovens. Pode ser revista.
- Um atacante pode bloquear durante 15 minutos as entradas de uma conta que conheça, com 10 tentativas erradas. É o preço do limite por conta. O dono continua a poder usar o código de recuperação.

## 4. SEO

- `/robots.txt` (`src/app/robots.ts`): os motores de busca indexam as páginas públicas (início, percursos, sobre, FAQ, verificação, termos). As áreas pessoais e da equipa ficam de fora.
- `/sitemap.xml` (`src/app/sitemap.ts`): páginas públicas e percursos disponíveis, gerados a partir da base de dados.
- Os metadados de cada página têm título e descrição na língua do visitante, e Open Graph e Twitter para pré-visualizações no WhatsApp e no Facebook (`src/app/layout.tsx`).
- `APP_URL` tem de ter o endereço público. É usado no sitemap, no robots.txt e nas pré-visualizações.
- Depois do lançamento, registe o site no Google Search Console e envie o sitemap. O mesmo no Bing Webmaster Tools.
- Limitação: a língua vem de um cookie e não do endereço, por isso o Google só indexa a versão portuguesa. Indexar o francês e o inglês exigiria endereços próprios por língua (`/fr/...`, `/en/...`).
