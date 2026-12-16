# ABT Academy — portal de formação gratuita

Portal da ABT Foundation: percursos de formação organizados por profissões, mobile-first, com vídeos leves, exercícios, quizzes, desafios, Starter Kit, projeto final e certificados verificáveis por código QR.

**Estado:** V1 completa e testada de ponta a ponta, com três percursos disponíveis (IA no Dia a Dia, Gestor de Redes Sociais, Design e Conteúdo; abertura das especializações prevista para 27/03/2027). Falta: carregar os vídeos, pôr em linha (alojamento, domínio) e as validações listadas em [O que falta](#o-que-falta-antes-do-lançamento).

## Arranque rápido (desenvolvimento)

Requisitos: Node.js 22, PostgreSQL 16.

```bash
cp .env.example .env          # ajustar DATABASE_URL e APP_SECRET
npm install
npx prisma migrate deploy     # cria as tabelas (prisma/migrations)
npm run db:seed               # catálogo, 3 percursos com módulos, perguntas, exercícios, desafios, prompts e kits, contas de demonstração
npm run dev                   # http://localhost:3000
```

Ou com Docker: `docker compose up -d && docker compose exec app npm run db:seed`.

Verificações:
- `npm test`: testes unitários, sem base de dados (regras de certificação, quiz, validação, código de recuperação).
- `npm run test:db`: testes de integração contra uma base PostgreSQL de teste (inscrição, recuperação da palavra-passe, emissão de certificados). Usa `TEST_DATABASE_URL` ou, por defeito, a `DATABASE_URL` do `.env` com `_test` no nome da base; cria-a se não existir e aplica as migrações. As tabelas dessa base são esvaziadas em cada teste, por isso o nome tem de terminar em `_test` (o script recusa outro).
- `npm run lint`, `npm run typecheck`.

O GitHub Actions (`.github/workflows/ci.yml`) corre tudo isto, mais o build de produção, em cada push para `main` e em cada pull request, com um PostgreSQL 16 descartável.

O portal não precisa de prestador de SMS nem de e-mail: a conta fica ativa logo na inscrição e a palavra-passe recupera-se com um código de recuperação (ver «Conta e recuperação»).

### Contas de demonstração (palavra-passe `Academy2027!`, mudar com `SEED_PASSWORD`)

| Papel | Identificador |
| --- | --- |
| Administração | admin@abt.academy.local |
| Formador | formador@abt.academy.local |
| Jovem (personagem fictícia) | 900 000 001 |

**Apagar ou mudar estas contas antes da produção.**

## Tecnologia

| Camada | Escolha | Porquê |
| --- | --- | --- |
| Aplicação | Next.js 15 (App Router, React 19, server actions), TypeScript | Páginas geradas no servidor, pouco JavaScript no telemóvel (cerca de 105 KB) |
| Base de dados | PostgreSQL + Prisma | Fiável, barato, migrações simples |
| Estilos | Tailwind CSS com os tokens da charte ABT Academy | Montserrat, malaquite, papel, areia, bleu nuit, laranja só nos botões |
| PWA | `public/sw.js` + manifesto | Instalação no ecrã inicial, páginas e vídeos disponíveis sem rede |
| PDF | pdf-lib + Montserrat incorporada + QR (qrcode) | Certificados gerados no servidor |
| Notificações (opcional) | `src/lib/notify.ts`, prestador configurável | Hoje só avisos ao jovem (projeto avaliado); com `console` ficam nos registos |

## Estrutura

```
messages/            rótulos da interface (pt, fr, en) — editáveis também no painel (Administração → Rótulos)
prisma/schema.prisma modelo de dados
prisma/seed.ts       carga inicial; conteúdos em prisma/modules-ia.ts e prisma/seed-data/*.json
src/lib/rules-core.ts REGRAS DE NEGÓCIO (limiares, módulo realizado, Conclusão, Competência), testadas em rules-core.test.ts
src/lib/rules.ts     ligação à base (progresso, emissão de certificados, dispensa)
src/lib/accounts.ts  inscrição, código de recuperação e reposição da palavra-passe (sem dependências do Next)
tests/db/            testes de integração com base de dados (npm run test:db)
src/lib/auth.ts      sessões, papéis
src/app/actions/     ações do servidor (auth, aprendizagem, kit, projeto, formador, administração)
src/app/             páginas (ver mapa abaixo)
public/brand/        logótipos oficiais (SVG da charte, nunca redesenhar)
assets/              fontes e logótipos PNG para os PDF
scripts/render-brand.cjs  regenera os PNG a partir dos SVG
```

## Mapa do portal

| Área | Páginas |
| --- | --- |
| Público | `/` início · `/percursos` catálogo · `/percursos/[slug]` percurso · `/sobre` · `/verificar` e `/v/[código]` verificação QR · `/privacidade` · `/termos` · `/faq` |
| Conta | `/registo` · `/codigo-recuperacao` (mostrado uma vez) · `/registo/consentimento` (13–17 anos, link a partilhar) · `/autorizacao/[token]` (página do pai/mãe) · `/entrar` · `/recuperar` |
| Jovem | `/painel` · `/percursos/[slug]/modulo/[n]` (separadores Vídeo, Ficha-resumo, Exercícios, Quiz, Desafio) · `/percursos/[slug]/projeto` · `/teste-posicionamento` · `/kit` (Starter Kit), `/kit/prompts`, `/kit/[tipo]` · `/certificados` · `/offline-videos` · `/perfil` · `/brevemente/[...]` (fases 2 e 3) |
| Formador | `/formador` (projetos finais a avaliar, amostra de desafios, contestações) · `/formador/projeto/[id]` (grelha de 100 pontos) |
| Administração | `/admin` (indicadores de impacto, exportação CSV) · `/admin/conteudos` (percursos, módulos, **vídeos**, perguntas, exercícios, desafios) · `/admin/utilizadores` · `/admin/certificados` (revogar, atribuir Excelência) · `/admin/rotulos` |

## Regras de negócio (src/lib/rules-core.ts)

Validadas por Leslie DIBY (arquitetura pedagógica v2, dezembro de 2026).

- **Acesso livre:** todos os conteúdos de um percurso disponível estão abertos; a ordem é recomendada, não imposta.
- **Módulo realizado:** todos os exercícios feitos, melhor quiz ≥ 60 % e desafio (nível essencial) submetido e completo. Ver o vídeo não conta como prova de aprendizagem.
- **Quiz:** 6 perguntas sorteadas no banco do módulo, opções baralhadas, tentativas ilimitadas, conta a melhor nota, cada resposta é guardada logo que é dada.
- **Desafios:** obrigatórios, não classificados. Verificação técnica (campos e extensão mínima), recusa de cópias idênticas, autoavaliação, exemplo de referência depois da submissão, 5 % sorteados para controlo humano. A peça vai para o Starter Kit.
- **Certificado de Conclusão** (automático): todos os módulos realizados.
- **Certificado de Competência** (automático): Conclusão + média dos quizzes ≥ 80 % + os 8 desafios em nível completo + projeto final ≥ 70/100. Para uma especialização, exige também o tronco comum (Competência) ou o teste de posicionamento aprovado.
- **Certificado de Excelência** (manual): projeto final ≥ 90/100, proposto pelo formador e atribuído pela administração depois do júri.
- **Teste de posicionamento:** 12 perguntas sorteadas, aprovado com 80 %, nova tentativa após 7 dias, não dá certificado.
- **Idade:** menos de 13 anos recusado sem guardar nenhum dado. Dos 13 aos 17 anos: bloqueado enquanto `MINORS_ENABLED=false`; quando ativo, conta pendente até à autorização parental por link seguro (prova datada, versão do texto, autorização distinta para imagens, retirada possível).

Os limiares estão no objeto `RULES`, num único sítio.

## Carregar os vídeos

**Forma mais rápida (um vídeo inteiro por módulo):** ponha os vídeos de um percurso numa pasta, com o número à frente do nome, e corra:

```bash
npm run videos:import -- --pasta "videos formacao"                                   # IA no Dia a Dia
npm run videos:import -- --pasta "videos redes" --percurso gestor-de-redes-sociais
```

- Nomes dos ficheiros:
  - `00 - Apresentação do curso.mp4` vai para a página do percurso;
  - de `01 - <título do módulo>.mp4` a `08`, cada um vai para o seu módulo;
  - `09 - Projeto final - ….mp4` vai para a página do projeto final.
- Capa (opcional): uma imagem `.jpg` com o mesmo nome do vídeo, ao lado dele (ex.: `01 - Descobre o poder da IA.jpg`, 960×540, cerca de 40 KB). Aparece antes de o vídeo começar. As capas do percurso IA já estão na pasta `videos formacao`.
- O script confirma que o título de cada ficheiro coincide com o do módulo e recusa alterar seja o que for se houver troca.
- Copia os ficheiros para `UPLOAD_DIR`, lê a duração e a resolução e põe cada vídeo como sequência única do módulo. As sequências vazias são retiradas e o `db:seed` não as volta a criar.
- Pode correr-se de novo para substituir os vídeos.
- O percurso IA no Dia a Dia já está carregado desta forma, desde dezembro de 2026, com 10 vídeos em 720p.

**Forma detalhada (4 sequências por módulo).** Para cada módulo: **Administração → Conteúdos → módulo → Sequências de vídeo**. Cada módulo tem 4 sequências já criadas (O caso · A ideia-chave · Demonstração e Momento CRIA · O erro da IA e a tua missão).

1. Exportar cada sequência em duas versões leves:
   ```bash
   # 240p, cerca de 1,5 a 2 MB por minuto
   ffmpeg -i seq.mp4 -vf scale=-2:240 -c:v libx264 -preset slow -crf 30 -profile:v baseline -c:a aac -b:a 48k -ac 1 -movflags +faststart seq-240p.mp4
   # 360p
   ffmpeg -i seq.mp4 -vf scale=-2:360 -c:v libx264 -preset slow -crf 28 -profile:v main -c:a aac -b:a 64k -ac 1 -movflags +faststart seq-360p.mp4
   ```
2. Colocar os ficheiros num armazenamento de objetos com CDN (recomendado), ou enviá-los pelo botão «Enviar para o servidor» (guardados em `UPLOAD_DIR`, servidos em `/media/...` com pedidos parciais).
3. Colar os links 240p e 360p, o tamanho em MB e a duração. Opcional: link HLS, imagem de capa, transcrição.

O vídeo de apresentação do percurso e o vídeo do projeto final colam-se em **Administração → Conteúdos → percurso** (campos «Vídeo de apresentação» e «Vídeo do projeto final»).

Os guiões de todos os vídeos e o pacote de produção (formadora virtual Gabriela, marca, treillis, piloto) estão em `producao-video/`.

O modo poupança de dados (ativo por defeito) usa o 240p. O botão «Guardar offline» guarda o 240p no telemóvel (cache do service worker). Para guardar offline a partir de outro domínio, o CDN tem de enviar `Access-Control-Allow-Origin` para o domínio do portal.

Para uma eventual parceria de dados gratuitos com um operador, servir os vídeos a partir de um subdomínio dedicado (por exemplo `media.<domínio>`).

## Pôr em linha

Alojamento previsto: VPS com cPanel. Guia completo, passo a passo: **`docs/PUBLICAR-CPANEL.md`** (aplicação Node com `app.js`, PostgreSQL do cPanel, `scripts/deploy-cpanel.sh` para atualizar, `scripts/backup.sh` para as cópias, `npm run admin:create` para a primeira conta de administração).

Em resumo:

1. Base PostgreSQL gerida ou no mesmo servidor; um servidor Node (2 vCPU / 4 GB chega para começar), ou a imagem Docker fornecida.
2. Variáveis: ver `.env.example` (`APP_URL` = endereço público, usado nos QR codes; `APP_SECRET` longo e aleatório).
3. `npx prisma migrate deploy` (a imagem Docker e `scripts/deploy-cpanel.sh` fazem-no sozinhos), `SEED_DEMO=false npm run db:seed` (uma vez, sem contas de demonstração) e `npm run admin:create -- --nome "..." --email ...`. HTTPS obrigatório.
4. WhatsApp da ABT Academy: definir `SUPPORT_WHATSAPP` (botão na página de recuperação e na FAQ) e quem, na equipa, atende os pedidos de quem perdeu a palavra-passe e o código de recuperação (Administração → Utilizadores → «Repor palavra-passe», depois de confirmar a identidade).
5. Cópias de segurança diárias da base e da pasta de uploads (`scripts/backup.sh` num cron, mais uma cópia fora do servidor).

## Conta e recuperação (sem SMS)

- **Inscrição:** com telemóvel ou e-mail, sem código de confirmação. A conta fica ativa logo (menores: à espera da autorização parental). O contacto não é verificado; serve de identificador para entrar.
- **Código de recuperação:** gerado na inscrição (formato `XXXX-XXXX-XXXX`), mostrado **uma única vez** em `/codigo-recuperacao`; o jovem confirma que o guardou. Só o HMAC fica na base (`User.recoveryHash`).
- **Esqueci a palavra-passe** (`/recuperar`): contacto + código de recuperação + nova palavra-passe. Em caso de sucesso, as sessões antigas são fechadas, o jovem entra e recebe logo um **código novo** (o usado deixa de valer).
- **Perfil:** «Gerar novo código» (pede a palavra-passe atual). As contas criadas antes desta mudança, incluindo as de demonstração, não têm código: geram-no aqui.
- **Sem código nem palavra-passe:** o jovem fala com a ABT Academy pelo WhatsApp (`SUPPORT_WHATSAPP`, botão em `/recuperar` e na FAQ); a administração usa «Repor palavra-passe» em Administração → Utilizadores, depois de confirmar a identidade da pessoa; é gerada uma palavra-passe temporária (registo de auditoria).
- **Autorização parental:** o portal não envia mensagens; mostra ao jovem o link de autorização para partilhar com o representante (WhatsApp, SMS do próprio telemóvel ou copiar).
- Se um dia houver prestador de SMS ou de e-mail, `src/lib/notify.ts` já tem o envio; a verificação do contacto pode voltar a ser acrescentada.

## Alterar o modelo de dados

O esquema evolui por migrações versionadas em `prisma/migrations` (nunca `prisma db push` em produção).

1. Alterar `prisma/schema.prisma`.
2. Em desenvolvimento: `npm run db:migrate:dev -- --name descricao-curta` (gera o SQL e aplica-o na base local). Rever o SQL gerado, sobretudo se apagar colunas ou tabelas.
3. Juntar a pasta da migração ao código. Em produção, `npm run db:migrate` (`prisma migrate deploy`) aplica só as migrações pendentes.

**Base criada antes das migrações** (com `prisma db push`): se o esquema dessa base estiver igual ao atual, marcar a migração inicial como já aplicada, uma única vez:
```bash
npx prisma migrate resolve --applied 0_init
```
Para confirmar que não há diferenças: `npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma` deve responder «No difference detected». Se houver diferenças, atualizar primeiro com `npx prisma db push` (última vez) e só depois marcar a migração.

## Segurança e Lei n.º 22/11

- Palavras-passe com bcrypt; sessões em base de dados (cookie httpOnly, 30 dias); códigos de recuperação guardados só em HMAC, mostrados uma vez, renovados depois de cada uso.
- Limites de pedidos (registo, entrada, códigos) guardados na base.
- Papéis: LEARNER, TRAINER, ADMIN, verificados no servidor em cada página e ação. Registo de auditoria das ações sensíveis.
- Dados mínimos; nenhuma fotografia de perfil; nenhum reconhecimento facial; perfis privados; nenhuma mensagem pública.
- Direitos: exportação dos dados (`/api/eu`) e apagamento da conta no perfil.
- Verificação pública: só nome no certificado, percurso, nível, data e código.
- Exportação estatística sem contactos.

## O que falta antes do lançamento

- [ ] Vídeos: gravar, montar, exportar em 240p/360p, carregar no painel.
- [ ] VPS cPanel: domínio, HTTPS, `APP_URL`, `APP_SECRET`, cópias de segurança (seguir `docs/PUBLICAR-CPANEL.md`).
- [ ] Proteções do servidor (Cloudflare, ModSecurity, CSF, cPHulk) e verificação do «IP visto pelo servidor» (ver `docs/SEGURANCA.md`).
- [ ] Pessoa da equipa que atende os pedidos de ajuda no WhatsApp da ABT Academy (+244 950 927 501, `SUPPORT_WHATSAPP`).
- [ ] Contas de demonstração apagadas; contas reais de administração e formadores criadas.
- [ ] Textos portugueses relidos por um locutor angolano (rótulos, conteúdos, perguntas).
- [ ] Traduções francesa e inglesa revistas por falantes nativos (`docs/traducao/NOTAS-REVISAO.md`); Termos e Privacidade traduzidos depois da validação jurídica.
- [ ] Validação jurídica: política de privacidade e termos (campos «[a definir]»), localização dos dados, eventual declaração à autoridade de proteção de dados, dispositivo para menores antes de `MINORS_ENABLED=true`.
- [ ] Teste das ferramentas de IA gratuitas em Luanda e ajuste dos exemplos.
- [ ] Turma piloto e correções.
- [ ] Gestor de Redes Sociais e Design e Conteúdo: conteúdos carregados e percursos «Disponível». Antes da abertura (27/03/2027, um módulo por semana), desmarcar «Publicado» nos módulos ainda não abertos e confirmar os passos de `docs/percursos/gestor-de-redes-sociais-passos-a-verificar.md`.

## Documentação

- `docs/ESPECIFICACOES.md`: papéis, histórias de utilizador, regras, modelo de dados, arquitetura.
- `docs/ENTREGA.md`: o que está feito, o que falta, ordem de arranque.
- `docs/PUBLICAR-CPANEL.md`: publicação no VPS com cPanel, atualizações, cópias de segurança.
- `docs/SEGURANCA.md`: proteções do portal (força bruta, IP, cabeçalhos, uploads), o que ativar no servidor contra DDoS, robots.txt, sitemap e SEO.
- `docs/traducao/`: glossário e notas de revisão das traduções francesa e inglesa (`npm run i18n:check` verifica a estrutura).
- `docs/charte/charte-abt.pdf`: charte gráfica oficial.
- `producao-video/`: pacote de produção dos vídeos.

## Fase 2 já preparada

- **Correção assistida por IA:** os projetos e as submissões estão guardados em JSON estruturado; acrescentar um serviço que proponha notas e comentários na grelha, validados pelo formador em `/formador/projeto/[id]`.
- **Portefólio público, mentores, Accelerator, Studio, Desafios:** páginas «Brevemente» e escolhas de orientação já registadas (`Orientation`).
- **Novas línguas:** acrescentar um ficheiro em `messages/` e a língua em `LOCALES` (`src/lib/i18n.ts`); os conteúdos aceitam `{ pt, fr, en }`.
