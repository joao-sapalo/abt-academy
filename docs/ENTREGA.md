# ABT Academy — Nota de entrega ao desenvolvimento

Para: João (desenvolvimento) · De: equipa ABT Academy · Estado: V1 pronta a pôr em linha, sujeita às validações listadas abaixo.

## 1. O que está feito e testado

| Área | Estado | Teste |
| --- | --- | --- |
| Inscrição, entrada, recuperação de palavra-passe (código de recuperação, sem SMS — ver atualização de 13/12/2026) | Feito | Ponta a ponta (navegador de telemóvel) |
| Proteção de menores (< 13 recusado, 13–17 consentimento parental) | Feito, desativado por defeito (`MINORS_ENABLED=false`) | Ponta a ponta com `MINORS_ENABLED=true`: recusa < 13, pedido, bloqueio, autorização, retirada |
| Boas-vindas em 3 ecrãs com escolha de objetivo | Feito | Ponta a ponta |
| Catálogo, página de percurso, linha «Subida» | Feito | Ponta a ponta |
| Módulo: introdução em stories, vídeo (4 sequências), ficha-resumo, exercícios, quiz, desafio | Feito | Ponta a ponta |
| Teste de posicionamento | Feito | Ponta a ponta |
| Starter Kit, construtor CRIA, biblioteca de prompts | Feito | Ponta a ponta |
| Projeto final, orientação depois do percurso | Feito | Ponta a ponta |
| Certificados Conclusão / Competência / Excelência, PDF com QR, imagem 9:16, verificação pública | Feito | Ponta a ponta (3 níveis emitidos e verificados) |
| Espaço formador (projetos, amostra de desafios, contestações) | Feito | Ponta a ponta |
| Administração (estatísticas, CSV, conteúdos e vídeos, utilizadores, certificados, rótulos) | Feito | Ponta a ponta |
| Português, francês, inglês; rótulos editáveis no painel | Feito | Ponta a ponta |
| PWA: instalação, páginas e vídeos offline, modo poupança de dados | Feito | Manual (o service worker só é ativado em produção, com HTTPS) |
| Formadores virtuais (Victória Sabino, Florbela Kinanga, Elísio Patrício), treillis oficial animado, celebrações | Feito | Ponta a ponta |
| Conteúdo do percurso IA no Dia a Dia (8 módulos, 112 perguntas, 24 exercícios, 8 desafios, 20 prompts) | Carregado pela `npm run db:seed` | — |

## 2. Ordem de arranque

1. Ler `README.md` e `docs/ESPECIFICACOES.md`.
2. `npm install`, `.env` a partir de `.env.example`, `npx prisma migrate deploy`, `npm run db:seed`, `npm run dev`.
3. Entrar com as contas de demonstração (README) e percorrer: jovem → formador → administração.
4. Escolher o alojamento e o domínio; pôr em linha com HTTPS (`Dockerfile` e `docker-compose.yml` incluídos).
5. Confirmar `SUPPORT_WHATSAPP` (+244 950 927 501, canal de ajuda para palavra-passe perdida; reposição em Administração → Utilizadores → «Repor palavra-passe»).
6. Carregar os vídeos à medida que chegam (Administração → Conteúdos).
7. Apagar as contas de demonstração; criar as contas reais de administração e de formadores.

## 3. O que falta (fora do código ou a decidir)

- [ ] Alojamento, domínio, HTTPS, `APP_URL`, `APP_SECRET`, cópias de segurança diárias.
- [ ] Pessoa que atende os pedidos de ajuda no WhatsApp da ABT Academy (+244 950 927 501, `SUPPORT_WHATSAPP`).
- [ ] Vídeos (guiões prontos em `producao-video/`).
- [ ] Validação jurídica (privacidade, termos, localização dos dados, menores, inscrição sem verificação do contacto) e preenchimento dos campos «[a definir]» em `src/app/privacidade` e `src/app/termos`.
- [ ] Releitura dos textos portugueses por um locutor angolano; decisão sobre a ortografia (acordo de 1990 ou norma anterior).
- [ ] Teste das ferramentas de IA gratuitas em Luanda e ajuste dos exemplos.
- [ ] Turma piloto e correções.
- [ ] Percursos Gestor de Redes Sociais e Design e Conteúdo: conteúdos carregados e percursos «Disponível» (ver atualizações de 11/12/2026). Antes da abertura (27/03/2027, um módulo por semana), desmarcar «Publicado» nos módulos ainda não abertos e confirmar no telemóvel `docs/percursos/gestor-de-redes-sociais-passos-a-verificar.md`.
- [x] Testes automatizados: unitários (`npm test`) e de integração com base de dados (`npm run test:db`: inscrição, recuperação, certificados).

## 4. Contactos e validação

Nada é publicado sem a validação de Leslie DIBY, Diretora-Geral da ABT Foundation.

## Atualização de 11/12/2026 — percurso Gestor de Redes Sociais

- Percurso completo no portal (estado «Disponível»): 8 módulos com o Elísio como formador virtual, 32 sequências (vídeos a carregar), 8 fichas-resumo, 40 exercícios, 120 perguntas de quiz, 8 desafios, 33 prompts CRIA, 15 modelos do Social Media Kit, 7 casos fictícios, projeto final «O Meu Primeiro Cliente» com grelha própria (9 critérios, 100 pontos).
- Novas páginas: `/percursos/gestor-de-redes-sociais/recursos` (modelos e casos, ver, imprimir, descarregar em texto) e `/kit/calculadora` (calculadora de preços, margem sobre o preço).
- Conteúdos: `prisma/modules-redes.ts`, `prisma/seed-data/redes/*.json`, carga em `prisma/seed-tracks.ts` (`seedRedes`, chamada por `npm run db:seed`). Arquitetura: `docs/percursos/gestor-de-redes-sociais-arquitetura-v2.md`.
- Antes da abertura: confirmar num telemóvel os passos de aplicações listados em `docs/percursos/gestor-de-redes-sociais-passos-a-verificar.md`; releitura angolana dos textos.
- Abertura progressiva: desmarcar «Publicado» nos módulos ainda não abertos (Administração › Conteúdos). O projeto final e os certificados ficam bloqueados enquanto houver módulos por publicar.
- Teste de posicionamento desativado (`RULES.placementEnabled = false` em `src/lib/rules.ts`): o tronco comum é obrigatório para todos.
- ABT Talent e a escolha «missão ABT Studio» retirados do portal.
- Depois de atualizar o código numa base existente: `npx prisma db push` (novo modelo `TrackResource`, campo `StarterPrompt.track`) e `npm run db:seed`. *(Substituído pelas migrações: ver abaixo.)*

## Atualização de 11/12/2026 — percurso Design e Conteúdo

- Percurso completo no portal (estado «Disponível»), formador virtual Elísio Patrício: 8 módulos, 32 sequências (vídeos a carregar), 8 fichas-resumo, 40 exercícios, 120 perguntas, 8 desafios, 35 prompts CRIA — Criação Visual, 15 modelos do Creative Kit, os 7 casos fictícios do Gestor de Redes Sociais, projeto final «A Minha Primeira Marca» com grelha própria (9 critérios, 100 pontos).
- Conteúdos: `prisma/modules-design.ts`, `prisma/seed-data/design/*.json`. Arquitetura: `docs/percursos/design-e-conteudo-arquitetura-v2.md`.
- A carga dos dois percursos de especialização está em `prisma/seed-tracks.ts` (`seedTrack`). As grelhas dos projetos finais geram-se com `python3 scripts/gen-project-spec.py <pasta> <CONSTANTE> <ficheiro>`.
- Abertura prevista: 27/03/2027, um módulo por semana (desmarcar «Publicado» nos módulos ainda não abertos).

## Atualização de 13/12/2026 — migrações, lint e testes

- O esquema passa a evoluir por migrações (`prisma/migrations`, migração inicial `0_init`). A imagem Docker corre `prisma migrate deploy` em cada arranque, em vez de `prisma db push`.
- Base já criada com `db push` e com o esquema atual: correr uma vez `npx prisma migrate resolve --applied 0_init` (ver README, «Alterar o modelo de dados»).
- Novas alterações ao esquema: `npm run db:migrate:dev -- --name ...` em desenvolvimento, rever o SQL, juntar a pasta ao código.
- `npm run lint` (ESLint) e `npm test` (regras de certificação, quiz, validação) passam sem erros.

## Atualização de 13/12/2026 — inscrição sem SMS

- Decisão: não há prestador de mensagens. A inscrição deixa de pedir código; a conta fica ativa logo (menores: à espera da autorização parental).
- Recuperação da palavra-passe com **código de recuperação** mostrado uma única vez na inscrição (`/codigo-recuperacao`), renovável no perfil; reposição manual pela administração (Administração → Utilizadores → «Repor palavra-passe»).
- Autorização parental: o jovem recebe o link para partilhar (WhatsApp, SMS, copiar).
- Retirados: `/registo/verificar`, `/recuperar/codigo`, tabela `OtpCode`, estado `PENDING_VERIFICATION` (migração `1_codigo_recuperacao`: as contas nesse estado passam a ativas, ou à espera do consentimento se menores).
- Variáveis `SMS_*` e `EMAIL_*` opcionais (só para avisos futuros).
- Canal de ajuda: WhatsApp da ABT Academy, número em `SUPPORT_WHATSAPP` (botão com mensagem já escrita em `/recuperar` e na FAQ).
- Testado de ponta a ponta: inscrição → código → boas-vindas; recuperação com código errado (recusado) e certo (aceite, novo código); perfil; reposição pela administração.

## Atualização de 13/12/2026 — alojamento em VPS com cPanel

- Decisão: o portal fica num VPS com cPanel. Guia completo em `docs/PUBLICAR-CPANEL.md`.
- `app.js`: ficheiro de arranque para o Passenger («Setup Node.js App»); serve a versão compilada.
- `scripts/deploy-cpanel.sh`: atualização no servidor (git pull, dependências, migrações, compilação, reinício).
- `scripts/backup.sh`: cópia diária da base (`pg_dump`) e dos uploads, com limpeza após 14 dias; a pôr num cron do cPanel.
- `npm run admin:create`: cria a conta de administração (ou de formador) com palavra-passe temporária mostrada uma vez.
- `SEED_DEMO=false npm run db:seed`: carrega os conteúdos sem criar as contas de demonstração.
- Testado localmente: arranque pelo `app.js` após `npm run build`, seed sem contas de demonstração, criação de administrador, cópia de segurança lida por `pg_restore`.

## Atualização de 13/12/2026 — portal em três línguas

- Decisão: lançamento em português, francês e inglês.
- Conteúdos traduzidos (primeira versão, a rever por falantes nativos): 3 percursos, 24 módulos, 352 perguntas, 104 exercícios, 24 desafios, prompts, modelos do kit, casos práticos e projetos finais. Ficheiros paralelos em `prisma/seed-data/i18n/<língua>/` e `src/lib/i18n-content/<língua>/`; o seed grava cada texto como `{ pt, fr, en }`.
- `npm run i18n:check`: confirma que cada tradução tem a mesma estrutura que o português e que os identificadores e as respostas certas não mudaram.
- Interface: FAQ, «Sobre», autorização parental, página offline, construtor CRIA, categorias de prompts, tipos de exercício e certificado PDF passam a seguir a língua escolhida.
- Por traduzir: Termos e Privacidade (depois da validação jurídica) e legendas dos vídeos. Glossário e decisões a rever em `docs/traducao/`.
