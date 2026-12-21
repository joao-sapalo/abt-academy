# Publicar a ABT Academy num VPS com cPanel

Guia passo a passo para pôr o portal em linha num VPS com cPanel/WHM. O portal corre como aplicação Node.js (Phusion Passenger), com a base PostgreSQL no mesmo servidor.

Ficheiros usados:

| Ficheiro | Para quê |
|---|---|
| `app.js` | Ficheiro de arranque que o cPanel executa |
| `scripts/deploy-cpanel.sh` | Atualiza o portal: código, dependências, migrações, compilação, reinício |
| `scripts/backup.sh` | Cópia de segurança diária da base e dos uploads |
| `scripts/create-admin.ts` (`npm run admin:create`) | Cria a primeira conta de administração |

Nos exemplos, `CPUSER` é o utilizador cPanel da conta e `academy.exemplo.org` o domínio. Substitua-os pelos verdadeiros.

## 0. O que é preciso

- VPS com cPanel/WHM e acesso root ao WHM. Para começar chegam 2 vCPU e 4 GB de RAM: a compilação (`npm run build`) usa cerca de 1,5 GB.
- Um domínio ou subdomínio apontado para o IP do VPS (registo DNS `A`).
- Acesso SSH à conta cPanel.

## 1. Preparar o servidor (WHM, como root)

1. **Node.js 22 e Passenger.** Procure em cPanel → Software uma destas opções:
   - **«Setup Node.js App»**: existe nos servidores com CloudLinux. Confirme que a versão 22 está disponível.
   - **«Application Manager»**: cPanel sem CloudLinux. Se não aparecer, ative-o em WHM → EasyApache 4 → *Customize*: módulo Apache `mod_passenger` e pacote `ea-nodejs22`. Depois, em WHM → Feature Manager, ative «Application Manager» para o plano da conta.
2. **PostgreSQL.** WHM → SQL Services → *Configure PostgreSQL* → *Install Config*. Verifique a versão com `psql --version`. Recomenda-se a 13 ou mais recente.
3. **SSH.** WHM → *Manage Shell Access* → dar «Normal Shell» à conta.
4. **CloudLinux (se existir).** O limite de memória da conta (LVE) tem de permitir a compilação. Em WHM → LVE Manager, suba o limite para 3 GB ou mais.

## 2. Domínio e HTTPS (cPanel da conta)

1. cPanel → Domains: crie o domínio ou subdomínio. A raiz pode ficar na sugestão do cPanel, porque a aplicação Node trata dos pedidos.
2. cPanel → SSL/TLS Status → *Run AutoSSL*. Espere até o certificado ficar ativo.
3. cPanel → Domains → ative **Force HTTPS Redirect** nesse domínio.

O HTTPS é obrigatório: as sessões usam cookies seguros e os QR codes dos certificados apontam para `APP_URL`.

## 3. Base de dados

1. cPanel → **PostgreSQL Databases**:
   - criar a base `abt` (fica `CPUSER_abt`);
   - criar o utilizador `abt` (fica `CPUSER_abt`) com uma palavra-passe longa;
   - adicionar o utilizador à base, com todos os privilégios.
2. A ligação fica:
   ```
   postgresql://CPUSER_abt:PALAVRA-PASSE@localhost:5432/CPUSER_abt
   ```
   Se a palavra-passe tiver caracteres especiais (`@ : / # ?`), escreva-os codificados (`@` → `%40`, `#` → `%23`…), ou use só letras e números.
3. No PostgreSQL 15 ou mais recente, o utilizador pode não ter permissão para criar tabelas no esquema `public`. Nesse caso, o erro aparece no passo 6 como «permission denied for schema public». Corrija como root:
   ```bash
   sudo -u postgres psql -c 'ALTER DATABASE "CPUSER_abt" OWNER TO "CPUSER_abt"'
   sudo -u postgres psql -d CPUSER_abt -c 'ALTER SCHEMA public OWNER TO "CPUSER_abt"'
   ```

## 4. Código

Por SSH, na conta cPanel:

```bash
cd ~
git clone https://github.com/joao-sapalo/abt-academy.git abt-academy
```

Se o repositório for privado, crie uma chave só de leitura no servidor:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/abt_deploy -N ""
cat ~/.ssh/abt_deploy.pub
```

Cole a chave em GitHub → repositório → Settings → *Deploy keys*, sem acesso de escrita. Depois clone com:

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/abt_deploy" git clone git@github.com:joao-sapalo/abt-academy.git abt-academy
cd abt-academy && git config core.sshCommand "ssh -i ~/.ssh/abt_deploy"
```

## 5. Aplicação Node no cPanel

cPanel → **Setup Node.js App** (ou Application Manager) → *Create Application*:

| Campo | Valor |
|---|---|
| Node.js version | 22 |
| Application mode | Production |
| Application root | `abt-academy` |
| Application URL | o domínio do passo 2 |
| Application startup file | `app.js` |

Crie a aplicação. No topo da página aparece o comando para ativar o ambiente Node por SSH, por exemplo:

```bash
source /home/CPUSER/nodevenv/abt-academy/22/bin/activate && cd /home/CPUSER/abt-academy
```

Use-o sempre antes dos comandos `npm`. No Application Manager não há ambiente a ativar: o `node` do sistema já serve.

## 6. Configuração (`.env`)

```bash
cd ~/abt-academy
cp .env.example .env
chmod 600 .env
mkdir -p ~/abt-uploads
openssl rand -hex 32        # copiar o resultado para APP_SECRET
nano .env
```

Valores a mudar:

```ini
DATABASE_URL="postgresql://CPUSER_abt:PALAVRA-PASSE@localhost:5432/CPUSER_abt"
APP_URL="https://academy.exemplo.org"
APP_SECRET="<resultado do openssl, nunca o do exemplo>"
UPLOAD_DIR="/home/CPUSER/abt-uploads"
SUPPORT_WHATSAPP="+244 950 927 501"
MINORS_ENABLED="false"
```

O `UPLOAD_DIR` fica fora da pasta da aplicação, para não se perder numa reinstalação. O `.env` nunca vai para o GitHub.

Atenção: se o `APP_SECRET` mudar depois do lançamento, deixam de funcionar os códigos de recuperação já entregues e as sessões abertas.

## 7. Primeira instalação

Com o ambiente Node ativo (passo 5):

```bash
cd ~/abt-academy
bash scripts/deploy-cpanel.sh
```

O script instala as dependências, aplica as migrações, compila e reinicia a aplicação. Na primeira vez demora alguns minutos.

Depois, carregue os conteúdos. `SEED_DEMO=false` impede a criação das contas de demonstração:

```bash
SEED_DEMO=false npm run db:seed
```

Crie a conta de administração:

```bash
npm run admin:create -- --nome "Nome Apelido" --email pessoa@abt.org
```

O comando mostra uma palavra-passe temporária uma única vez. Entre no portal com ela e mude-a em **Perfil**. Para criar um formador, use o mesmo comando com `--formador`; para entrar com telefone, use `--telefone "+244 9XX XXX XXX"` em vez de `--email`.

Carregue os vídeos. Envie por SFTP, ou pelo Gestor de Ficheiros do cPanel, a pasta com os vídeos de cada percurso (por exemplo `~/videos-formacao`). Depois corra:

```bash
npm run videos:import -- --pasta ~/videos-formacao
```

O comando copia os vídeos para `UPLOAD_DIR` e liga cada um ao seu módulo. Os detalhes estão no README, em «Carregar os vídeos». A pasta enviada pode ser apagada no fim.

Por fim, em Setup Node.js App, clique **Restart**.

## 7b. Publicar sem compilar no servidor (contas com poucos processos)

Em contas CloudLinux com limite baixo de processos (LVE, por exemplo 100), `npm install` e `npm run build`
no servidor esgotam o limite e as outras aplicações da conta deixam de conseguir criar processos.
Nesse caso, compila-se no computador e envia-se o resultado pronto:

1. **Base de dados por túnel SSH** (sem processos Node no servidor). Num terminal:
   ```bash
   ssh -N -L 15432:localhost:5432 CPUSER@servidor
   ```
   Noutro, com `DATABASE_URL` igual à do servidor mas com `localhost:15432`:
   ```bash
   npx prisma migrate deploy
   SEED_DEMO=false npx tsx prisma/seed.ts                              # só na primeira vez
   UPLOAD_DIR=<pasta local vazia> npx tsx scripts/import-videos.ts --pasta "videos formacao"
   ```
   Depois envie a pasta dos vídeos para `UPLOAD_DIR` do servidor:
   `tar -cf - -C <pasta local> . | ssh CPUSER@servidor 'tar -xf - -C ~/abt-uploads'`.
2. **Código:** `bash scripts/publicar-remoto.sh`. Compila a pasta autónoma do Next.js, envia-a por SSH,
   troca de versão de uma vez e guarda a anterior em `~/abt-academy.anterior`. O `.env` do servidor mantém-se.
3. A aplicação usa cerca de 9 processos: o `app.js` limita o motor do Prisma (`TOKIO_WORKER_THREADS=2`,
   sem isto abre um por núcleo do servidor) e o Node (`UV_THREADPOOL_SIZE=2`). Em «Setup Node.js App»,
   acrescente a variável `NODE_OPTIONS=--v8-pool-size=1 --max-old-space-size=512`.
   Confirme antes que a conta tem folga: `ps -u CPUSER -L --no-headers | wc -l` tem de ficar bem abaixo do limite.
4. **Force HTTPS em todos os domínios com aplicação Node.** Sem reencaminhamento, o LiteSpeed arranca uma cópia
   da aplicação para `http://` e outra para `https://`, o que duplica os processos. Se a opção do cPanel não
   fizer efeito, acrescente ao `.htaccess` do domínio, fora do bloco CLOUDLINUX PASSENGER:
   ```apache
   <IfModule mod_rewrite.c>
   RewriteEngine On
   RewriteCond %{HTTPS} !=on
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
   </IfModule>
   ```

Os lembretes (secção 8b) precisam do código-fonte e do `tsx` no servidor; com este método,
corra-os a partir do computador pelo mesmo túnel (`npm run reminders:send` com a `DATABASE_URL` do túnel).

## 8. Verificar

- Abrir `https://academy.exemplo.org`: a página inicial mostra os percursos.
- Entrar como administrador e mudar a palavra-passe.
- Criar uma conta de teste pelo telemóvel e confirmar que aparece o código de recuperação. Depois apagá-la em Administração → Utilizadores.
- Na página de recuperação, o botão do WhatsApp abre a conversa com +244 950 927 501.
- No fundo das páginas da administração, «IP visto pelo servidor» tem de mostrar o seu IP público (ver [SEGURANCA.md](SEGURANCA.md)).
- `https://academy.exemplo.org/robots.txt` e `/sitemap.xml` abrem e mostram o endereço público.
- Administração → Utilizadores: não pode haver contas `@abt.academy.local` nem a conta «Djamila». Se existirem, porque o seed correu sem `SEED_DEMO=false`, apague-as.

## 8b. Lembretes a quem parou de estudar

Uma vez por dia, o portal lembra a quem parou de estudar há 3, 7 ou 14 dias onde ficou (no máximo 3 mensagens por pausa, nunca a menores):

- **Notificação no telemóvel** para quem a ativou em Perfil → Lembretes. Precisa das chaves VAPID no `.env` (`npx web-push generate-vapid-keys`, uma só vez).
- **SMS ou e-mail** só para quem o aceitou no perfil, pelo prestador configurado em `SMS_PROVIDER`/`EMAIL_PROVIDER`. Com `console`, as mensagens só aparecem no registo.

cPanel → Tarefas Cron:

```
0 10 * * * cd $HOME/abt-academy && source $HOME/nodevenv/abt-academy/22/bin/activate && npm run -s reminders:send >> $HOME/backups/abt-lembretes.log 2>&1
```

Para ver o que seria enviado, sem enviar: `npm run reminders:send -- --simular` (e `--hoje AAAA-MM-DD` para fingir outra data).

## 9. Cópias de segurança

cPanel → **Cron Jobs** → adicionar, todos os dias às 03:15:

```
15 3 * * * bash $HOME/abt-academy/scripts/backup.sh >> $HOME/backups/abt-academy.log 2>&1
```

O script guarda, em `~/backups/abt-academy`, um ficheiro `db-AAAAMMDD-HHMM.dump` com a base e um `uploads-….tar.gz` com os uploads, e apaga as cópias com mais de 14 dias. Para mudar o destino ou o prazo, use as variáveis `BACKUP_DIR=` e `BACKUP_KEEP_DAYS=` antes de `bash`.

Uma cópia no mesmo VPS não protege contra a perda do servidor. Configure também uma cópia para fora:

- **WHM → Backup Configuration** com destino remoto (S3, SFTP, Google Drive…). Inclui as bases PostgreSQL e a pasta da conta, portanto também `~/backups`.
- Ou descarregar periodicamente `~/backups/abt-academy` para outro local.

Para repor uma cópia (pare a aplicação antes):

```bash
pg_restore --clean --if-exists --no-owner -d "postgresql://CPUSER_abt:PALAVRA-PASSE@localhost:5432/CPUSER_abt" ~/backups/abt-academy/db-AAAAMMDD-HHMM.dump
tar -xzf ~/backups/abt-academy/uploads-AAAAMMDD-HHMM.tar.gz -C ~
```

Teste a reposição uma vez, numa base à parte, antes do lançamento.

## 10. Atualizar o portal

Depois de cada alteração enviada para o GitHub (`main`):

```bash
source /home/CPUSER/nodevenv/abt-academy/22/bin/activate && cd /home/CPUSER/abt-academy
bash scripts/deploy-cpanel.sh
```

Durante a compilação, que demora 2 a 4 minutos, algumas páginas podem dar erro. Atualize fora das horas de aulas. As migrações da base aplicam-se sozinhas, porque o script corre `prisma migrate deploy`.

## 11. Problemas frequentes

| Sintoma | Causa provável e solução |
|---|---|
| «JavaScript heap out of memory» na compilação | Memória insuficiente. Correr `NODE_OPTIONS=--max-old-space-size=2048 bash scripts/deploy-cpanel.sh`, ou subir o limite LVE (passo 1.4). |
| `npm install` morre sem mensagem | Limite LVE de memória ou de processos (CloudLinux). Subir em WHM → LVE Manager. |
| «permission denied for schema public» | Ver passo 3.3. |
| A página mostra erro 503 ou «Incomplete response» | A aplicação não arrancou. Ver `~/abt-academy/stderr.log` (CloudLinux) ou `/usr/local/apache/logs/error_log` (root). Causas comuns: falta `npm run build`, `.env` com erro, base inacessível. |
| Erro «Environment variable not found: DATABASE_URL» | O `.env` não está na pasta `~/abt-academy` ou tem a linha mal escrita. |
| Os QR codes apontam para `localhost` | `APP_URL` não foi alterado. Corrigir no `.env` e reiniciar. |
| Vídeos pesados não sobem | Os vídeos devem ficar num armazenamento com CDN (ver README, «Carregar os vídeos»). O envio para o servidor é só para ficheiros pequenos. |

## Antes do lançamento

- [ ] HTTPS ativo e redirecionamento forçado
- [ ] `APP_SECRET` novo e `APP_URL` com o endereço público
- [ ] Sem contas de demonstração; conta de administração com palavra-passe mudada
- [ ] Cron das cópias a correr (ver `~/backups/abt-academy.log` no dia seguinte) e cópia remota no WHM
- [ ] Reposição testada uma vez
- [ ] Proteções do servidor ativas: Cloudflare ou equivalente, ModSecurity, CSF ou Imunify360, cPHulk, SSH só com chave (ver [SEGURANCA.md](SEGURANCA.md))
- [ ] Site registado no Google Search Console, com o sitemap enviado
