# ABT Academy — Especificações funcionais e técnicas (V1)

Documento de referência para o desenvolvimento e a manutenção. Complementa o `README.md` (instalação, alojamento, vídeos). Decisões validadas por Leslie DIBY, Diretora-Geral (registo de decisões e arquitetura pedagógica v2, dezembro de 2026).

## 1. Objetivo

Portal de formação gratuita da ABT Foundation, mobile-first, para jovens angolanos com telemóvel e dados móveis limitados. Percursos organizados por profissões; o tronco comum «IA no Dia a Dia» abre primeiro. Cada módulo: problema concreto → demonstração → prática → desafio do dia. Certificados verificáveis por QR.

## 2. Papéis

| Papel | Pode |
| --- | --- |
| Visitante | Ver início, catálogo, páginas de percurso, FAQ, textos legais; verificar um certificado; criar conta |
| Jovem (LEARNER) | Seguir os percursos, fazer exercícios, quizzes, desafios, teste de posicionamento e projeto final; gerir o Starter Kit e os prompts; descarregar certificados; gerir o perfil, exportar e apagar os seus dados |
| Formador (TRAINER) | Avaliar projetos finais (grelha de 100 pontos), propor ao júri de Excelência, rever a amostra de desafios, responder a contestações |
| Administração (ADMIN) | Tudo o que o formador pode, mais: conteúdos e vídeos, utilizadores e papéis, certificados (revogar, atribuir Excelência), rótulos, estatísticas e exportação |

## 3. Histórias de utilizador (V1)

**Conta e proteção de menores**
1. Como jovem, crio a minha conta com telemóvel ou e-mail, palavra-passe, nome, data de nascimento e província opcional, e confirmo o contacto com um código de 6 dígitos.
2. Se tiver menos de 13 anos, a inscrição é recusada sem guardar nenhum dado (mensagem ABT Kids).
3. Se tiver 13–17 anos e `MINORS_ENABLED=true`: indico o contacto do representante legal, que recebe um link seguro, lê as condições, autoriza (e, à parte, autoriza ou não imagens e vídeos); a minha conta é ativada. O representante pode retirar a autorização pelo mesmo link. Com `MINORS_ENABLED=false` (lançamento), a inscrição é recusada sem guardar dados.
4. Recupero a palavra-passe com um código enviado ao meu contacto.
5. Depois da verificação, faço a boas-vindas em 3 ecrãs e escolho o meu objetivo (estudar, emprego, negócio, explorar).

**Aprendizagem**
6. Vejo o catálogo: percursos disponíveis e «Brevemente».
7. Na página do percurso, vejo o vídeo de apresentação, a minha linha «Subida», o programa e os certificados possíveis.
8. Num módulo, percorro: Introdução (stories) · Vídeo (4 sequências, 240p/360p, descarregar, guardar offline, transcrição) · Ficha-resumo (imprimível) · Exercícios (corrigidos automaticamente, com explicações) · Quiz (6 perguntas sorteadas, respostas guardadas uma a uma) · Desafio (nível essencial ou completo, formulário guiado, autoavaliação, exemplo de referência).
9. Cada desafio submetido cria ou atualiza uma peça do meu Starter Kit, que posso editar, descarregar e imprimir.
10. Uso o construtor CRIA e a biblioteca de prompts (os meus e 20 modelos para começar).
11. Faço o teste de posicionamento (12 perguntas; aprovado com 80 %; nova tentativa após 7 dias).
12. Submeto o projeto final (5 orientações, 5 entregas) quando todos os módulos estão realizados; depois indico o que quero fazer a seguir.
13. Recebo os certificados automaticamente, descarrego o PDF com QR e uma imagem 9:16 para partilhar.

**Formação e administração**
14. Como formador, avalio os projetos com a grelha, devolvo para melhorar ou proponho ao júri.
15. Como formador, revejo os desafios sorteados (5 %) e os sinalizados, e deixo um comentário pedagógico.
16. Como administração, colo os links dos vídeos de cada sequência ou envio os ficheiros, edito textos (PT/FR/EN), perguntas, exercícios e desafios, publico ou esconde módulos e percursos.
17. Como administração, vejo os indicadores de impacto e exporto um CSV anónimo.
18. Como administração, revogo um certificado ou atribuo a Excelência depois do júri.
19. Como administração, edito qualquer rótulo da interface sem tocar no código.

## 4. Regras de negócio (código: `src/lib/rules.ts`, objeto `RULES`)

| Regra | Valor |
| --- | --- |
| Acesso aos conteúdos | Livre (ordem recomendada, não imposta) |
| Módulo realizado | Todos os exercícios feitos + melhor quiz ≥ 60 % + desafio essencial completo |
| Quiz | 6 perguntas sorteadas, opções baralhadas, tentativas ilimitadas, conta a melhor |
| Desafio | Obrigatório, não classificado; verificação de completude e de cópia idêntica; 5 % sorteados para revisão humana |
| Certificado de Conclusão | Automático: todos os módulos realizados |
| Certificado de Competência | Automático: Conclusão + média dos quizzes ≥ 80 % + 8 desafios em nível completo + projeto final ≥ 70/100 (+ tronco comum ou teste de posicionamento para as especializações) |
| Certificado de Excelência | Manual: projeto ≥ 90/100, proposto pelo formador, atribuído pela administração após júri |
| Teste de posicionamento | 12 perguntas, aprovado ≥ 80 %, nova tentativa após 7 dias, sem certificado |
| Idade | < 13 recusado; 13–17 com consentimento parental (desativado até validação jurídica); ≥ 18 autónomo |

## 5. Modelo de dados (Prisma, `prisma/schema.prisma`)

| Entidade | Função |
| --- | --- |
| User, Session, RateLimit | Contas (com HMAC do código de recuperação), sessões (cookie httpOnly 30 dias), limites de pedidos |
| ParentalConsent | Pedido e prova do consentimento parental (token com hash, data, versão do texto, autorização de imagens, retirada) |
| Track, Module, Sequence | Percursos, módulos, sequências de vídeo (MP4 240p/360p, HLS opcional, tamanho, transcrição) |
| Exercise, ExerciseResult | Exercícios (perguntas em JSON) e resultados |
| Question, QuizAttempt, PlacementAttempt | Banco de perguntas (módulo ou posicionamento) e tentativas |
| Challenge, ChallengeSubmission | Desafios (campos, autoavaliação, referência) e submissões |
| FinalProject | Projeto final (orientação, entregas, notas, comentário, proposta ao júri) |
| Certificate | Certificados (código público, nível, competências, signatário, revogação) |
| KitItem, PromptItem, StarterPrompt | Starter Kit, prompts do jovem, modelos |
| Orientation, Appeal | Escolhas depois do percurso; contestações |
| LabelOverride, Setting, AuditLog | Rótulos editáveis, definições, registo de auditoria |

Todos os textos de conteúdo são JSON multilingue `{ "pt": …, "fr": …, "en": … }`.

## 6. Arquitetura técnica

- Next.js 15 (App Router, server components, server actions), React 19, TypeScript, Tailwind com os tokens da charte.
- PostgreSQL 16 + Prisma 6.
- PWA: `public/sw.js` (páginas em cache, estáticos, vídeos guardados explicitamente), manifesto, instalação no ecrã inicial.
- PDF dos certificados: pdf-lib + Montserrat incorporada + QR (`src/lib/certificate-pdf.ts`); imagem 9:16 com `next/og`.
- SMS/e-mail: não usados na inscrição nem na recuperação (código de recuperação). `src/lib/notify.ts` fica disponível para avisos, com prestador configurável por variáveis de ambiente.
- Ficheiros enviados: `UPLOAD_DIR`, servidos por `/media/...` com pedidos parciais (vídeo).
- Línguas: `messages/pt.json`, `fr.json`, `en.json` + rótulos editados no painel.
- Peso: cerca de 105 KB de JavaScript na primeira página; personagens 9–28 KB cada.

## 7. Segurança e Lei n.º 22/11

Ver `README.md`, secção «Segurança e Lei n.º 22/11». Pontos a validar juridicamente antes da abertura das inscrições: política de privacidade e termos (campos «[a definir]»), localização dos dados, declaração/autorização junto da autoridade de proteção de dados, dispositivo para menores.

## 8. Fase 2 (preparada, não desenvolvida)

Correção assistida por IA dos projetos (sugestão de nota e comentário, validados pelo formador), comentário formativo da IA sobre os desafios, assistente IA, portefólio público, mentores, ABT Accelerator, ABT Studio, ABT Desafios (páginas «Brevemente» e escolhas de orientação já registadas), inquéritos de impacto aos 3 e 6 meses.
