# Instruções para o próximo agente

Leia primeiro `situation.md` (estado atual) e depois os guias em `docs/`.
Este ficheiro diz como trabalhar neste projeto sem estragar nada.

## Regras do dono do projeto (obrigatórias)

- **Responder sempre em português europeu.**
- **Fazer commit e push depois de cada correção ou funcionalidade**, sem esperar que peçam.
- **Os commits são da autoria do João Sapalo Benguela** (a identidade git configurada).
  - Nunca acrescentar `Co-Authored-By` nem qualquer referência a um assistente de IA.
- **Nunca pôr segredos no repositório:**
  - `.env` e palavras-passe ficam fora do git;
  - nunca repetir em mensagens uma palavra-passe que se tenha visto.
  - O repositório é público.
- **Pedir confirmação antes de qualquer ação em produção:**
  - publicar, reiniciar ou mudar `.env`;
  - mexer noutros domínios da conta;
  - compilar na Expo.
- **As aplicações do restaurante estão em produção:** cozinha, caixa, menu e API. Nunca as parar nem alterar sem autorização explícita.

## Mapa do código (portal e API)

| Onde | O quê |
|---|---|
| `src/app/` | Páginas do site (App Router) e ações do servidor (`src/app/actions/`) |
| `src/app/api/v1/` | API da aplicação móvel, uma pasta por rota |
| `src/lib/learning.ts`, `src/lib/student.ts` | Regras partilhadas pelo site e pela API (vídeo, quiz, exercícios, desafios, Kit, projeto, conta) |
| `src/lib/api.ts`, `api-auth.ts`, `api-views.ts` | Utilitários, sessões da aplicação e formato das respostas |
| `prisma/` | Esquema, migrações e conteúdo inicial (`seed.ts`) |
| `tests/db/` | Testes com base de dados. A base de testes tem de terminar em `_test` |
| `app.js` | Arranque no cPanel (Passenger), com as afinações para gastar poucos processos |
| `scripts/publicar-remoto.sh` | Publicação: compila no computador e envia o pacote por SSH |

Antes de cada commit, correr:
- `npx tsc --noEmit`
- `npx eslint .`
- `npm test`
- `npm run test:db`, se mexeu em regras ou na API.

Quando a API muda, atualizar também `docs/API-MOVEL.md` e `src/app/api/v1/openapi.json/route.ts`.

## Servidor: o que não fazer

- O limite da conta é de cerca de 100 processos e não pode ser aumentado.
- **Nunca compilar, `npm install` nem `npx prisma …` no servidor:** esgota o limite e derruba todas as aplicações da conta.
- Antes e depois de qualquer mudança, ver a folga: `ps -u <utilizador> -L --no-headers | wc -l`. Tem de ficar abaixo de cerca de 90.
- Se o SSH fechar logo depois de autenticar, a conta está sem processos livres. Esperar e tentar poucas vezes.
- A Academy corre com estas variáveis no «Setup Node.js App», que mantêm cerca de 9 processos:
  - `NODE_OPTIONS=--v8-pool-size=1 --max-old-space-size=512`
  - `UV_THREADPOOL_SIZE=2`
  - `TOKIO_WORKER_THREADS=2`
  - `PRISMA_QUERY_ENGINE_LIBRARY`
- Qualquer domínio novo com aplicação Node precisa de reencaminhar `http://` para `https://` no `.htaccess`, fora do bloco CLOUDLINUX.

## Como publicar

1. **Portal e API:** árvore git limpa, depois `bash scripts/publicar-remoto.sh` (cerca de 8 a 10 minutos).
   - A versão anterior fica guardada no servidor como `abt-academy.anterior`; o script indica como voltar a ela.
2. **Migrações, conteúdo e conta de administração:** sempre a partir do computador, por túnel SSH.
   - Abrir o túnel: `ssh -N -L 15432:localhost:5432 …`.
   - Usar a `DATABASE_URL` do servidor com a porta trocada para `15432`, sem nunca a mostrar.
   - Ver `docs/PUBLICAR-CPANEL.md` §7b.
3. **Vídeos:** importar localmente para uma pasta vazia e enviar para a pasta de uploads do servidor.
4. **APK:** ver a secção «Publicar uma versão nova do APK» em `docs/API-MOVEL.md`.
   - Subir sempre o `versionCode`.
   - A chave de assinatura está na Expo (conta do João).

## Aplicação móvel

- Projeto em `C:\Users\jssap\OneDrive\Documentos\abt-academy-mobile`, feito com Expo SDK 58 e Expo Router.
- Ler o `AGENTS.md` do projeto: a Expo muda muito entre versões, por isso confirme as APIs na documentação da versão instalada.
- `src/api.ts` é o cliente da API, com cache de leitura e fila de ações sem rede. `src/auth.tsx` trata das sessões. `src/dashboard.ts` monta o ecrã inicial.
- Verificar com `npx tsc --noEmit`.
- A API não tem CORS, de propósito. Por isso a versão web da aplicação não consegue chamar a API de produção. Teste num Android ou com chamadas diretas à API.
- Este computador não tem o Android SDK. O APK compila-se com `npx eas-cli build -p android --profile apk`, depois de o dono confirmar.

## Próximos passos sugeridos (por ordem)

1. Ajudar o dono a testar o APK 1.1.0 num telemóvel e corrigir o que falhar.
2. Agendar as cópias de segurança da base, leves para não gastar processos.
3. Resolver os lembretes diários (ver `situation.md`).
4. Criar o repositório remoto da aplicação móvel, com a autorização do dono.
5. Notificações push na aplicação (Firebase Cloud Messaging).
