import { ok } from '@/lib/api';

// Especificação OpenAPI 3.1 da API da aplicação móvel. Servida em /api/v1/openapi.json
// (pode ser aberta no Swagger Editor ou usada para gerar o cliente da aplicação).

const bearer = [{ bearer: [] }];
const json = (schema: object) => ({ content: { 'application/json': { schema } } });
const res = (description: string, schema?: object) => (schema ? { description, ...json(schema) } : { description });
const err = { $ref: '#/components/responses/Error' };
const authErrors = { 401: err, 403: err };
const idParam = (name: string, description: string) => ({ name, in: 'path', required: true, schema: { type: 'string' }, description });
const lang = { name: 'lang', in: 'query', required: false, schema: { type: 'string', enum: ['pt', 'fr', 'en'] }, description: 'Língua dos textos (senão Accept-Language, depois a do jovem).' };

const spec = {
  openapi: '3.1.0',
  info: {
    title: 'ABT Academy — API da aplicação',
    version: '1.0.0',
    description:
      'API da aplicação móvel da ABT Academy. Mesmo servidor e mesma base de dados do site.\n\n' +
      'Autenticação: "Authorization: Bearer <accessToken>". O token de acesso dura 1 hora; renova-se com POST /auth/refresh ' +
      '(o token de renovação dura 60 dias e muda a cada renovação: guarde sempre o novo).\n\n' +
      'Respostas de perguntas (exercícios e quiz): sempre em índices ORIGINAIS das opções. Mostre as opções pela ordem de "perm" ' +
      '(perm[i] = índice original da opção mostrada na posição i) e envie o índice original. ' +
      'SINGLE: um número; MULTI: lista de números; ORDER: lista dos índices originais pela ordem escolhida.\n\n' +
      'Erros: { "error": { "code": "...", "message": "..." } } com a mensagem na língua pedida quando existe tradução.',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } },
    responses: {
      Error: res('Erro', { type: 'object', properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } }, required: ['code', 'message'] } } }),
    },
    schemas: {
      Tokens: {
        type: 'object',
        properties: { accessToken: { type: 'string' }, refreshToken: { type: 'string' }, tokenType: { const: 'Bearer' }, expiresIn: { type: 'integer' }, refreshExpiresIn: { type: 'integer' } },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' }, displayName: { type: 'string' }, phone: { type: ['string', 'null'] }, email: { type: ['string', 'null'] },
          role: { enum: ['LEARNER', 'TRAINER', 'ADMIN'] }, status: { enum: ['ACTIVE', 'PENDING_CONSENT', 'SUSPENDED'] }, locale: { type: 'string' },
          province: { type: ['string', 'null'] }, dataSaver: { type: 'boolean' }, goal: { type: ['string', 'null'] }, onboarded: { type: 'boolean' },
          remindersOptIn: { type: 'boolean' }, remindersAllowed: { type: 'boolean' }, createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Answer: { description: 'Índice original (SINGLE) ou lista de índices originais (MULTI, ORDER).', oneOf: [{ type: 'integer' }, { type: 'array', items: { type: 'integer' } }, { type: 'null' }] },
      Question: {
        type: 'object',
        properties: { id: { type: 'string' }, index: { type: 'integer' }, type: { enum: ['SINGLE', 'MULTI', 'ORDER'] }, prompt: { type: 'string' }, options: { type: 'array', items: { type: 'string' } }, perm: { type: 'array', items: { type: 'integer' } } },
      },
      Graded: {
        type: 'object',
        properties: {
          score: { type: 'integer', description: 'Percentagem' },
          pass: { type: 'boolean' },
          results: { type: 'array', items: { type: 'object', properties: { qid: { type: 'string' }, ok: { type: 'boolean' }, explanation: { type: 'string' }, correct: {} } } },
        },
      },
      Attempt: {
        type: 'object',
        properties: {
          id: { type: 'string' }, moduleId: { type: 'string' }, startedAt: { type: 'string' }, finishedAt: { type: ['string', 'null'] }, score: { type: ['integer', 'null'] },
          passScore: { type: 'integer' }, answers: { type: 'object', additionalProperties: { $ref: '#/components/schemas/Answer' } },
          questions: { type: 'array', items: { $ref: '#/components/schemas/Question' } },
        },
      },
    },
  },
  paths: {
    '/auth/login': {
      post: {
        summary: 'Entrar',
        requestBody: json({ type: 'object', required: ['identifier', 'password'], properties: { identifier: { type: 'string', description: 'Telemóvel ou e-mail' }, password: { type: 'string' }, device: { type: 'string', description: 'Nome do aparelho (opcional)' } } }),
        responses: { 200: res('Sessão aberta', { allOf: [{ $ref: '#/components/schemas/Tokens' }, { type: 'object', properties: { user: { $ref: '#/components/schemas/User' } } }] }), 401: err, 429: err },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Criar conta',
        description: 'Devolve o código de recuperação, que a aplicação tem de mostrar UMA vez e pedir ao jovem que o guarde. next = onboarding | parental_consent.',
        requestBody: json({ type: 'object', required: ['name', 'identifier', 'password', 'birth', 'accepted'], properties: { name: { type: 'string' }, identifier: { type: 'string' }, password: { type: 'string', minLength: 8 }, birth: { type: 'string', format: 'date' }, province: { type: 'string' }, accepted: { type: 'boolean', description: 'Aceitou os Termos e a Política de Privacidade' }, device: { type: 'string' } } }),
        responses: { 201: res('Conta criada', { allOf: [{ $ref: '#/components/schemas/Tokens' }, { type: 'object', properties: { user: { $ref: '#/components/schemas/User' }, recoveryCode: { type: 'string' }, next: { enum: ['onboarding', 'parental_consent'] } } }] }), 409: err, 422: err, 429: err },
      },
    },
    '/auth/refresh': {
      post: { summary: 'Renovar os tokens', requestBody: json({ type: 'object', required: ['refreshToken'], properties: { refreshToken: { type: 'string' } } }), responses: { 200: res('Par novo', { $ref: '#/components/schemas/Tokens' }), 401: err } },
    },
    '/auth/logout': { post: { summary: 'Sair neste aparelho', security: bearer, responses: { 200: res('Sessão terminada') } } },
    '/auth/reset': {
      post: {
        summary: 'Nova palavra-passe com o código de recuperação',
        description: 'Termina todas as sessões (site e aplicação) e devolve tokens novos e um código de recuperação novo.',
        requestBody: json({ type: 'object', required: ['identifier', 'code', 'password'], properties: { identifier: { type: 'string' }, code: { type: 'string' }, password: { type: 'string' }, device: { type: 'string' } } }),
        responses: { 200: res('Palavra-passe mudada'), 401: err, 422: err, 429: err },
      },
    },
    '/me': {
      get: { summary: 'O jovem com sessão', security: bearer, responses: { 200: res('Perfil', { allOf: [{ $ref: '#/components/schemas/User' }, { type: 'object', properties: { streakDays: { type: 'integer' } } }] }), ...authErrors } },
      patch: {
        summary: 'Preferências',
        description: 'goal conclui as boas-vindas (ESTUDAR | EMPREGO | NEGOCIO | EXPLORAR). remindersOptIn só para maiores de 18 anos (ver remindersAllowed).',
        security: bearer,
        requestBody: json({ type: 'object', properties: { displayName: { type: 'string', minLength: 2, maxLength: 60 }, locale: { enum: ['pt', 'fr', 'en'] }, dataSaver: { type: 'boolean' }, goal: { enum: ['ESTUDAR', 'EMPREGO', 'NEGOCIO', 'EXPLORAR'] }, remindersOptIn: { type: 'boolean' } } }),
        responses: { 200: res('Perfil atualizado'), 400: err, ...authErrors },
      },
      delete: {
        summary: 'Apagar a conta',
        description: 'Dados pessoais apagados e certificados revogados. Sem volta. A aplicação deve pedir para escrever APAGAR.',
        security: bearer,
        requestBody: json({ type: 'object', required: ['password', 'confirm'], properties: { password: { type: 'string' }, confirm: { const: 'APAGAR' } } }),
        responses: { 200: res('Conta apagada'), 401: err, 422: err, 429: err },
      },
    },
    '/tracks': { get: { summary: 'Percursos, com o progresso do jovem', security: bearer, parameters: [lang], responses: { 200: res('Lista'), ...authErrors } } },
    '/tracks/{slug}': { get: { summary: 'Um percurso e os seus módulos', security: bearer, parameters: [idParam('slug', 'Ex.: ia-no-dia-a-dia'), lang], responses: { 200: res('Percurso'), 404: err, ...authErrors } } },
    '/tracks/{slug}/modules/{order}': {
      get: {
        summary: 'Conteúdo de um módulo',
        description: 'Introdução, vídeos (com a posição para retomar), ficha-resumo, exercícios, estado do quiz e desafio. Sem as respostas certas.',
        security: bearer,
        parameters: [idParam('slug', 'Percurso'), idParam('order', 'Número do módulo (1, 2, …)'), lang],
        responses: { 200: res('Módulo'), 404: err, ...authErrors },
      },
    },
    '/sequences/{id}/progress': {
      put: {
        summary: 'Progresso do vídeo',
        description: 'Enviar a cada 15 s, na pausa, no fim e ao sair. watchedMap: 1 bit por segundo visto (bit 0 do byte 0 = segundo 0), em base64. O vídeo conta como visto aos 90%; saltos não contam.',
        security: bearer,
        parameters: [idParam('id', 'Vídeo')],
        requestBody: json({ type: 'object', required: ['positionSec', 'durationSec', 'watchedMap'], properties: { positionSec: { type: 'number' }, durationSec: { type: 'number' }, watchedMap: { type: 'string' } } }),
        responses: { 200: res('Guardado', { type: 'object', properties: { completed: { type: 'boolean' }, watchedSec: { type: 'integer' }, durationSec: { type: 'integer' } } }), 422: err, ...authErrors },
      },
    },
    '/sequences/{id}/watched': {
      put: { summary: 'Marcar o vídeo como visto', security: bearer, parameters: [idParam('id', 'Vídeo')], requestBody: json({ type: 'object', required: ['completed'], properties: { completed: { type: 'boolean' } } }), responses: { 200: res('Feito'), 404: err, ...authErrors } },
    },
    '/exercises/{id}/submissions': {
      post: {
        summary: 'Corrigir um exercício',
        security: bearer,
        parameters: [idParam('id', 'Exercício'), lang],
        requestBody: json({ type: 'object', required: ['answers'], properties: { answers: { type: 'array', items: { $ref: '#/components/schemas/Answer' } } } }),
        responses: { 200: res('Resultado', { $ref: '#/components/schemas/Graded' }), 400: err, ...authErrors },
      },
    },
    '/modules/{id}/quiz-attempts': {
      post: { summary: 'Começar (ou retomar) o quiz do módulo', security: bearer, parameters: [idParam('id', 'Módulo'), lang], responses: { 201: res('Tentativa', { $ref: '#/components/schemas/Attempt' }), 404: err, ...authErrors } },
    },
    '/quiz-attempts/{id}': { get: { summary: 'Retomar uma tentativa', security: bearer, parameters: [idParam('id', 'Tentativa'), lang], responses: { 200: res('Tentativa', { $ref: '#/components/schemas/Attempt' }), 404: err, ...authErrors } } },
    '/quiz-attempts/{id}/answers': {
      put: {
        summary: 'Guardar uma resposta',
        security: bearer,
        parameters: [idParam('id', 'Tentativa')],
        requestBody: json({ type: 'object', required: ['questionId', 'answer'], properties: { questionId: { type: 'string' }, answer: { $ref: '#/components/schemas/Answer' } } }),
        responses: { 200: res('Guardada'), 409: err, ...authErrors },
      },
    },
    '/quiz-attempts/{id}/finish': {
      post: {
        summary: 'Terminar e corrigir',
        security: bearer,
        parameters: [idParam('id', 'Tentativa'), lang],
        requestBody: json({ type: 'object', properties: { answers: { type: 'object', additionalProperties: { $ref: '#/components/schemas/Answer' } } } }),
        responses: { 200: res('Resultado', { $ref: '#/components/schemas/Graded' }), 404: err, ...authErrors },
      },
    },
    '/challenges/{id}/submissions': {
      post: {
        summary: 'Entregar o desafio',
        description: 'Fica no Starter Kit do jovem. COMPLETE inclui os campos do nível essencial e os do completo.',
        security: bearer,
        parameters: [idParam('id', 'Desafio'), lang],
        requestBody: json({ type: 'object', required: ['level', 'data'], properties: { level: { enum: ['ESSENTIAL', 'COMPLETE'] }, data: { type: 'object', additionalProperties: { type: 'string' } }, checklist: { type: 'array', items: { type: 'boolean' } } } }),
        responses: { 201: res('Entregue'), 409: err, 422: err, 429: err, ...authErrors },
      },
    },
    '/pending': { get: { summary: 'O que ficou a meio', security: bearer, parameters: [lang], responses: { 200: res('Lista'), ...authErrors } } },
    '/certificates': { get: { summary: 'Certificados do jovem', security: bearer, parameters: [lang], responses: { 200: res('Lista'), ...authErrors } } },
    '/certificates/{code}/pdf': { get: { summary: 'PDF de um certificado', security: bearer, parameters: [idParam('code', 'Código'), lang], responses: { 200: { description: 'PDF', content: { 'application/pdf': {} } }, 404: err, ...authErrors } } },
    '/me/password': {
      post: {
        summary: 'Mudar a palavra-passe',
        description: 'Termina todas as sessões (site e aplicação) e devolve um par de tokens novo para este aparelho.',
        security: bearer,
        requestBody: json({ type: 'object', required: ['current', 'password'], properties: { current: { type: 'string' }, password: { type: 'string', minLength: 8 }, device: { type: 'string' } } }),
        responses: { 200: res('Tokens novos', { $ref: '#/components/schemas/Tokens' }), 401: err, 422: err, 429: err },
      },
    },
    '/me/recovery-code': {
      post: {
        summary: 'Novo código de recuperação',
        description: 'Pede a palavra-passe atual. O código anterior deixa de valer; mostrar o novo uma única vez. Máximo 5 por hora.',
        security: bearer,
        requestBody: json({ type: 'object', required: ['current'], properties: { current: { type: 'string' } } }),
        responses: { 200: res('Código', { type: 'object', properties: { recoveryCode: { type: 'string' } } }), 401: err, 429: err },
      },
    },
    '/app/android': {
      get: {
        summary: 'Há uma versão nova da aplicação Android?',
        description: 'Sem sessão. update = none | optional | required (abaixo da versão mínima).',
        parameters: [{ name: 'versionCode', in: 'query', required: true, schema: { type: 'integer' } }],
        responses: { 200: res('Versão', { type: 'object', properties: { update: { type: 'string', enum: ['none', 'optional', 'required'] }, release: { type: ['object', 'null'], properties: { versionCode: { type: 'integer' }, versionName: { type: 'string' }, apkUrl: { type: 'string' }, notes: { type: ['string', 'null'] } } } } }) },
      },
    },
    '/me/export': { get: { summary: 'Exportar todos os dados pessoais', security: bearer, responses: { 200: res('Dados'), ...authErrors } } },
    '/kit': { get: { summary: 'Starter Kit: lugares por desafio, peças e número de prompts', security: bearer, parameters: [lang], responses: { 200: res('Kit'), ...authErrors } } },
    '/kit/items/{id}': {
      put: { summary: 'Editar uma peça do Kit', security: bearer, parameters: [idParam('id', 'Peça')], requestBody: json({ type: 'object', required: ['content'], properties: { content: { type: 'string', maxLength: 50000 } } }), responses: { 200: res('Guardada'), 404: err, ...authErrors } },
    },
    '/prompts': {
      get: { summary: 'Os prompts do jovem', security: bearer, parameters: [{ name: 'category', in: 'query', required: false, schema: { type: 'string' } }], responses: { 200: res('Lista'), ...authErrors } },
      post: { summary: 'Novo prompt', security: bearer, requestBody: json({ type: 'object', required: ['text'], properties: { title: { type: 'string' }, category: { type: 'string' }, text: { type: 'string' }, favorite: { type: 'boolean' } } }), responses: { 201: res('Criado'), 422: err, ...authErrors } },
    },
    '/prompts/{id}': {
      put: { summary: 'Alterar um prompt', security: bearer, parameters: [idParam('id', 'Prompt')], requestBody: json({ type: 'object', properties: { title: { type: 'string' }, category: { type: 'string' }, text: { type: 'string' }, favorite: { type: 'boolean' } } }), responses: { 200: res('Alterado'), 404: err, ...authErrors } },
      delete: { summary: 'Apagar um prompt', security: bearer, parameters: [idParam('id', 'Prompt')], responses: { 200: res('Apagado'), 404: err, ...authErrors } },
    },
    '/starter-prompts': { get: { summary: 'Biblioteca de prompts para começar', security: bearer, parameters: [lang], responses: { 200: res('Lista'), ...authErrors } } },
    '/starter-prompts/{id}/adopt': { post: { summary: 'Copiar para os meus prompts', security: bearer, parameters: [idParam('id', 'Prompt da biblioteca'), lang], responses: { 201: res('Copiado'), 404: err, ...authErrors } } },
    '/tracks/{slug}/project': {
      get: { summary: 'Projeto final: pedido, grelha, estado e nota', security: bearer, parameters: [idParam('slug', 'Percurso'), lang], responses: { 200: res('Projeto'), 404: err, ...authErrors } },
      put: {
        summary: 'Guardar rascunho ou entregar',
        description: 'Entregar só é possível com o percurso concluído (canSubmit). Depois de entregue, o projeto já não muda.',
        security: bearer,
        parameters: [idParam('slug', 'Percurso'), lang],
        requestBody: json({ type: 'object', required: ['intent', 'orientation', 'fields'], properties: { intent: { enum: ['draft', 'submit'] }, orientation: { type: 'string' }, fields: { type: 'object', additionalProperties: { type: 'string' } } } }),
        responses: { 200: res('Guardado'), 409: err, 422: err, ...authErrors },
      },
    },
    '/orientation': {
      post: { summary: 'Próximos passos escolhidos', security: bearer, requestBody: json({ type: 'object', required: ['choices'], properties: { choices: { type: 'array', items: { enum: ['EMPREGO', 'INDEPENDENTE', 'PROJETO', 'FORMACAO', 'DESAFIO'] } }, note: { type: 'string' } } }), responses: { 201: res('Guardado'), 422: err, ...authErrors } },
    },
    '/tracks/{slug}/resources': { get: { summary: 'Modelos e casos práticos do percurso', security: bearer, parameters: [idParam('slug', 'Percurso'), lang], responses: { 200: res('Lista'), 404: err, ...authErrors } } },
    '/tracks/{slug}/resources/{r}': { get: { summary: 'Um modelo ou caso prático (texto em markdown)', security: bearer, parameters: [idParam('slug', 'Percurso'), idParam('r', 'Recurso'), lang], responses: { 200: res('Recurso'), 404: err, ...authErrors } } },
    '/appeals': {
      get: { summary: 'As minhas contestações', security: bearer, responses: { 200: res('Lista'), ...authErrors } },
      post: {
        summary: 'Contestar uma nota',
        security: bearer,
        requestBody: json({ type: 'object', required: ['targetType', 'targetId', 'message'], properties: { targetType: { enum: ['QUIZ', 'PROJECT', 'CHALLENGE'] }, targetId: { type: 'string', description: 'Tentativa de quiz, projeto ou entrega de desafio do próprio jovem' }, message: { type: 'string', minLength: 10 } } }),
        responses: { 201: res('Enviada'), 422: err, 429: err, ...authErrors },
      },
    },
    '/health': { get: { summary: 'A API responde', responses: { 200: res('OK') } } },
  },
};

export const GET = async () => ok(spec);
