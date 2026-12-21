# API da aplicação móvel (`/api/v1`)

A aplicação móvel usa o mesmo servidor, a mesma base de dados e as mesmas regras do site.
Não há um segundo backend: o código das regras (vídeos, exercícios, quiz, desafios, certificados)
está em `src/lib/learning.ts` e é chamado tanto pelas ações do site como pela API.

- Endereço em produção: `https://academy.africabuildstech.ao/api/v1`
- Especificação completa (OpenAPI 3.1): `GET /api/v1/openapi.json`
  (abrir em https://editor.swagger.io ou gerar o cliente da aplicação a partir dela)
- Código: `src/app/api/v1/` (rotas), `src/lib/api.ts` (utilitários), `src/lib/api-auth.ts` (sessões),
  `src/lib/api-views.ts` (formato das respostas); testes em `tests/db/api.test.ts`

## Autenticação

1. `POST /auth/login` com `{ identifier, password, device? }` (telemóvel ou e-mail), ou `POST /auth/register`.
2. A resposta traz `accessToken` (1 hora) e `refreshToken` (60 dias).
3. Cada pedido leva `Authorization: Bearer <accessToken>`.
4. Com `401`, chamar `POST /auth/refresh` com `{ refreshToken }`. O par muda a cada renovação: guardar sempre o novo.
   Se a renovação também der `401`, voltar ao ecrã de entrada.
5. `POST /auth/logout` termina a sessão deste aparelho.

Guardar os tokens no armazenamento seguro do sistema (Keychain no iPhone, Keystore no Android), nunca em texto simples.

As sessões da aplicação ficam na mesma tabela das do site (`Session`, `kind = 'app'`). Por isso,
mudar a palavra-passe, recuperar a conta, ser suspenso ou perder a autorização parental termina
também as sessões da aplicação. Um cookie do site não serve na API, nem um token da aplicação serve como cookie.

`403` com `code` = `suspended` ou `consent_required`: a conta não pode estudar; mostrar a mensagem.

**Criar conta:** a resposta traz `recoveryCode`. A aplicação tem de o mostrar uma única vez e pedir ao jovem
que o guarde (é a única forma de recuperar a conta sem SMS). `next = parental_consent` (menores) encaminha para o site.

## Percursos e estudo

| Pedido | Para quê |
|---|---|
| `GET /me`, `PATCH /me` | Perfil: nome, língua, poupança de dados, objetivo (conclui as boas-vindas) e lembretes (só maiores de 18) |
| `POST /me/password` | Mudar a palavra-passe (termina as outras sessões e devolve tokens novos) |
| `POST /me/recovery-code` | Novo código de recuperação (palavra-passe atual; mostrar uma única vez) |
| `GET /me/export`, `DELETE /me` | Exportar os dados; apagar a conta (palavra-passe e `confirm: "APAGAR"`) |
| `GET /tracks` | Percursos com a percentagem feita |
| `GET /tracks/{slug}` | Módulos de um percurso, com o estado de cada um |
| `GET /tracks/{slug}/modules/{n}` | Tudo o que o módulo tem: introdução, vídeos (e a posição para retomar), ficha-resumo, exercícios, quiz e desafio |
| `PUT /sequences/{id}/progress` | Progresso do vídeo (ver abaixo) |
| `PUT /sequences/{id}/watched` | Marcar como visto à mão |
| `POST /exercises/{id}/submissions` | Corrigir um exercício |
| `POST /modules/{id}/quiz-attempts` | Começar ou retomar o quiz |
| `PUT /quiz-attempts/{id}/answers` | Guardar cada resposta logo que é dada |
| `POST /quiz-attempts/{id}/finish` | Terminar e ver a nota |
| `POST /challenges/{id}/submissions` | Entregar o desafio (vai para o Starter Kit) |
| `GET /pending` | O que ficou a meio, para o ecrã inicial |
| `GET /certificates`, `GET /certificates/{code}/pdf` | Certificados e PDF |
| `GET /kit`, `PUT /kit/items/{id}` | Starter Kit: um lugar por desafio, as peças e a edição |
| `GET/POST /prompts`, `PUT/DELETE /prompts/{id}` | Os prompts do jovem |
| `GET /starter-prompts`, `POST /starter-prompts/{id}/adopt` | Biblioteca de prompts para começar |
| `GET/PUT /tracks/{slug}/project` | Projeto final: pedido, grelha, rascunho, entrega e nota |
| `POST /orientation` | Próximos passos escolhidos no fim do percurso |
| `GET /tracks/{slug}/resources`, `…/resources/{r}` | Modelos e casos práticos |
| `GET/POST /appeals` | Contestar uma nota e ver a resposta |
| `GET /app/android?versionCode=` | Versão nova do APK (sem sessão); configurada no `.env`: `ANDROID_VERSION_CODE`, `ANDROID_MIN_VERSION_CODE`, `ANDROID_VERSION_NAME`, `ANDROID_APK_URL`, `ANDROID_NOTES` |

A calculadora de preços e o construtor de prompts CRIA funcionam só no aparelho (não precisam do servidor);
o prompt construído guarda-se com `POST /prompts`. O ecrã inicial da aplicação junta `GET /me`, `/tracks`, `/pending`, `/kit` e `/certificates`.
O teste de posicionamento está desligado nas regras e não tem rota.
As áreas de formador e de administração ficam só no site.

Os textos vêm na língua pedida: `?lang=pt|fr|en`, senão o cabeçalho `Accept-Language`, senão a língua do jovem.

### Perguntas (exercícios e quiz)

As respostas usam sempre os **índices originais** das opções, como no site. Cada pergunta traz
`options` (ordem original) e `perm`: mostrar a opção `options[perm[i]]` na posição `i`.

- `SINGLE`: um número (`2`)
- `MULTI`: lista (`[0, 3]`)
- `ORDER`: lista dos índices originais pela ordem que o jovem escolheu

As respostas certas só chegam depois de corrigir (`results[].correct`).

### Vídeo

Enviar `{ positionSec, durationSec, watchedMap }` a cada 15 segundos, na pausa, no fim e quando a aplicação vai para segundo plano.
`watchedMap` tem 1 bit por segundo realmente visto (bit 0 do byte 0 = segundo 0, bit 1 = segundo 1, …), em base64.
Saltar para a frente não marca os segundos saltados. O servidor junta o mapa ao que já tinha,
recusa ganhos impossíveis (mais de 2,1 segundos de vídeo por segundo de relógio, com 30 segundos de margem)
e marca o vídeo como visto aos 90%. No máximo 40 envios por minuto.

## Segurança

- Só `Authorization: Bearer`, sem cookies: não há CSRF. CORS desligado de propósito: uma aplicação nativa não precisa
  e um site de terceiros não deve poder chamar a API com o navegador do jovem.
- Na base só ficam hashes (SHA-256) dos tokens.
- Os mesmos limites de tentativas do site (entrada, inscrição, recuperação), por IP e por conta.
- Corpos JSON com tamanho máximo; respostas com `Cache-Control: no-store`; erros sem detalhes internos.

## Notificações

Os lembretes atuais usam Web Push (navegador). Para notificações na aplicação será preciso registar o
token do Firebase Cloud Messaging ou do APNs; fica para quando a tecnologia da aplicação estiver escolhida.

## Publicar uma versão nova do APK

1. Na aplicação (`abt-academy-mobile`), subir `version` e `android.versionCode` no `app.json` e compilar:
   `npx eas-cli build -p android --profile apk` (a chave de assinatura fica na Expo: o APK novo instala-se por cima).
2. Enviar o ficheiro para a pasta pública do domínio, que o servidor web entrega sem passar pela aplicação Node:
   `ssh CPUSER@servidor 'cat > ~/academy.africabuildstech.ao/app/ABT-Academy-X.Y.Z.apk' < ABT-Academy-X.Y.Z.apk`
3. No `.env` do servidor, atualizar `ANDROID_VERSION_CODE`, `ANDROID_VERSION_NAME`, `ANDROID_APK_URL`, `ANDROID_NOTES`
   e, se a versão anterior deixar de funcionar, `ANDROID_MIN_VERSION_CODE` (abaixo dela a atualização é obrigatória).
   Reiniciar com `touch ~/abt-academy/tmp/restart.txt`.
