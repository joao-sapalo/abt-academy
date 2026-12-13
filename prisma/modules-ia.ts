// Percurso IA no Dia a Dia — conteúdos da arquitetura pedagógica v2 (validada a 10/12/2026)
// Textos em português, a reler por um locutor angolano antes da publicação.
export const IA_MODULES = [
  {
    slug: 'descobre-o-poder-da-ia',
    title: 'Descobre o poder da IA',
    hook: 'Sabias que, com o teu telemóvel e uma ferramenta gratuita, podes criar um plano de negócio, preparar uma entrevista de emprego, aprender inglês ou organizar as contas da tua empresa? Hoje vou mostrar-te como começar.',
    competency: 'Escolher a capacidade certa da IA para cada tarefa e reconhecer os limites',
    objectives: [
      'Explicar como funciona um assistente de IA: um modelo de linguagem que gera o texto passo a passo, ao qual algumas ferramentas juntam pesquisa, ficheiros, imagens ou cálculo',
      'Reconhecer as 11 capacidades da IA e escolher a mais adequada para uma tarefa',
      'Usar pelo menos dois modos diferentes: voz, imagem, documento, pesquisa',
      'Identificar os quatro riscos: informação inventada, desatualizada, enviesada, exposição de dados pessoais',
      'Verificar uma informação numa fonte fiável',
    ],
    process: 'Tarefa → Que capacidade? → Que ferramenta tenho? → Usar → Verificar',
    deliverable: 'Mapa pessoal de capacidades e ferramentas',
    summary: `### As 11 capacidades
- Conversa escrita · Conversa por voz · Análise de imagens · Análise de documentos
- Pesquisa na internet com fontes · Análise de dados · Raciocínio passo a passo
- Criação de tabelas · Criação de imagens · Simulação · Programação assistida

### Os quatro riscos
- **Informação inventada**: a IA pode afirmar com confiança algo falso.
- **Informação desatualizada**: confirma preços, datas e notícias.
- **Enviesamento**: a resposta pode refletir preconceitos.
- **Dados pessoais**: nunca partilhes palavras-passe, códigos ou o BI.

> As funcionalidades gratuitas variam entre ferramentas e de país para país. Nenhuma marca é obrigatória.`,
  },
  {
    slug: 'aprende-a-comunicar-com-a-ia',
    title: 'Aprende a comunicar com a IA',
    hook: 'A mesma IA pode dar-te uma resposta inútil ou um plano de ação completo. A diferença está na forma como falas com ela.',
    competency: 'Dominar o método CRIA e trabalhar com a IA como colaboradora',
    objectives: [
      'Construir um pedido CRIA completo: Contexto, Resultado, Instruções, Avaliar e Ajustar',
      'Usar seis técnicas: dar um papel, dar um exemplo, dividir em etapas, impor um formato, pedir as dúvidas da IA, pedir alternativas',
      'Pedir à IA que faça perguntas antes de responder, que critique um trabalho e que te treine',
      'Melhorar uma resposta em pelo menos três iterações',
      'Transformar um bom prompt num modelo reutilizável com [campos]',
    ],
    process: 'Contexto → Resultado → Instruções → Primeira resposta → Avaliar → Ajustar → Guardar como modelo',
    deliverable: 'Biblioteca pessoal de prompts',
    summary: `### O método CRIA
- **C — Contexto**: quem sou, para quem é, qual é a situação, que dados concretos tenho.
- **R — Resultado**: formato, tamanho, tom, língua («em português de Angola») e destino.
- **I — Instruções**: papel, exemplo, etapas, formato, dúvidas, alternativas.
- **A — Avaliar e Ajustar**: lê, verifica e pede melhorias.

> Não peças logo a solução: «Primeiro, faz-me perguntas, uma de cada vez.»`,
  },
  {
    slug: 'estuda-e-aprende-com-a-ia',
    title: 'Estuda e aprende com a IA',
    hook: 'E se tivesses um explicador disponível a qualquer hora, gratuito, que nunca perde a paciência? Hoje aprendes a usá-lo sem fazer batota.',
    competency: 'Aprender sozinho com a IA como tutor, sem fazer batota',
    objectives: [
      'Transformar um programa ou um PDF num plano de estudo realista',
      'Usar a IA como tutor: explicações por níveis, perguntas de verificação, correção dos erros',
      'Analisar um documento: ideias principais, conceitos-chave, o que decorar e o que compreender',
      'Criar perguntas de treino, fichas de memorização e simulações de prova oral',
      'Treinar uma língua estrangeira por conversa de voz',
      'Respeitar a integridade académica',
    ],
    process: 'Diagnóstico → Plano → Explicação → Prática → Autoavaliação → Revisão espaçada',
    deliverable: 'Programa pessoal de aprendizagem',
    summary: `### A IA como tutor
- Pede explicações por níveis: «explica como se eu tivesse 12 anos», depois «agora como num exame».
- Pede perguntas de verificação em vez de respostas prontas.
- Pede que te corrija e te diga onde está o erro.

### Integridade académica
Escreve o teu trabalho, usa a IA para o criticar e melhorar, e declara o uso da IA quando é pedido.`,
  },
  {
    slug: 'trabalha-melhor-com-a-ia',
    title: 'Trabalha melhor com a IA',
    hook: 'O Osvaldo passava a tarde de sexta-feira a escrever a ata da reunião. Hoje faz isso em 15 minutos, e a ata ficou melhor.',
    competency: 'Produzir documentos e tabelas profissionais e organizar o trabalho',
    objectives: [
      'Produzir e-mails formais, atas com decisões e responsáveis, relatórios curtos e procedimentos',
      'Transformar notas desorganizadas ou uma nota de voz num documento estruturado',
      'Criar uma tabela de trabalho e transferi-la para uma folha de cálculo',
      'Organizar a semana e as prioridades (urgente ou importante)',
      'Rever o tom, a ortografia e a norma do português',
      'Proteger a confidencialidade antes de colar um texto na IA',
    ],
    process: 'Recolher → Estruturar → Redigir → Rever → Formatar → Guardar como modelo',
    deliverable: 'Modelos de documentos profissionais',
    summary: `### Antes de colar um texto de trabalho na IA
- Retira ou substitui nomes, números de telefone, valores e dados de identificação.
- Confirma que a empresa autoriza esta utilização.

### Uma boa ata
Participantes (por função), decisões tomadas, ações com responsável e prazo, pontos pendentes. Nenhuma decisão inventada.`,
  },
  {
    slug: 'encontra-oportunidades-com-a-ia',
    title: 'Encontra oportunidades com a IA',
    hook: 'A Edvânia enviou 30 candidaturas e não recebeu nenhuma resposta. O problema não era ela, era o método.',
    competency: 'Candidatar-se a uma oferta de forma direcionada e preparar a entrevista',
    objectives: [
      'Analisar uma oferta de emprego e compará-la com as tuas competências',
      'Adaptar o CV e a carta sem inventar experiência nem competências',
      'Preparar uma entrevista com simulação por voz e crítica da IA',
      'Procurar oportunidades e reconhecer os sinais de burla',
      'Identificar as competências em falta e planear como as adquirir',
      'Escrever um perfil profissional curto',
    ],
    process: 'Oferta → Análise de correspondência → CV adaptado → Carta → Simulação de entrevista → Seguimento',
    deliverable: 'Kit de procura de emprego',
    summary: `### Sinais de burla numa oferta
- Pedem dinheiro para «reservar a vaga» ou para formação obrigatória.
- Salário demasiado bom para o cargo, urgência, contacto por e-mail pessoal.
- Pedem documentos, códigos ou o PIN antes de qualquer entrevista.

> Nunca se mente num CV. Se a IA acrescentar uma competência que não tens, retira-a.`,
  },
  {
    slug: 'cria-e-comunica-com-a-ia',
    title: 'Cria e comunica com a IA',
    hook: 'Um mês de publicações, visuais e vídeos para um pequeno negócio, preparados numa tarde, com o telemóvel. Vamos a isso?',
    competency: 'Planear e produzir uma comunicação digital coerente',
    objectives: [
      'Definir o objetivo, o público e a mensagem principal',
      'Construir um calendário de conteúdos de 30 dias',
      'Escrever publicações adaptadas a cada plataforma e guiões de vídeos curtos',
      'Criar e corrigir imagens com IA conhecendo os limites',
      'Estruturar uma apresentação curta de 5 a 7 diapositivos',
      'Respeitar a ética: transparência, consentimento, nada de conteúdos falsos',
    ],
    process: 'Objetivo → Público → Mensagem → Calendário → Produção → Revisão → Publicação → Medição',
    deliverable: 'Kit de criação de conteúdos',
    summary: `### Imagens criadas com IA: verifica sempre
- Texto ilegível ou com erros, mãos e rostos deformados.
- Logótipos que se parecem com marcas existentes.

### Ética
Nunca uses a imagem ou a voz de uma pessoa real sem autorização. Indica «criado com IA» quando é relevante.`,
  },
  {
    slug: 'empreende-e-vende-com-a-ia',
    title: 'Empreende e vende com a IA',
    hook: 'A Djamila vendia muitos bolos… e ganhava pouco. Ninguém lhe tinha ensinado a calcular o custo real. Hoje vais aprender a fazer esse cálculo, e a vender melhor.',
    competency: 'Calcular custos e preços, construir uma oferta e vender',
    objectives: [
      'Validar uma ideia com perguntas a clientes potenciais',
      'Fazer um estudo de mercado rápido com fontes verificadas',
      'Calcular o custo de um produto ou serviço e fixar um preço com margem',
      'Construir uma oferta comercial e um orçamento',
      'Preparar a prospeção e treinar uma negociação por voz',
      'Registar vendas e despesas e analisar o mês',
      'Transformar as tuas competências num serviço vendável, sem capital',
    ],
    process: 'Ideia → Validação → Custos e preço → Oferta → Prospeção → Venda → Seguimento → Análise',
    deliverable: 'Mini-plano comercial e modelo de gestão financeira',
    summary: `### Transforma as tuas competências em rendimento
Identifica um serviço que sabes prestar → encontra um cliente potencial → constrói a oferta → fixa o preço → produz uma amostra gratuita → apresenta a proposta.

### Custo real de um produto
Ingredientes ou matéria-prima + energia ou gás + embalagem + transporte + o teu tempo. Verifica a soma linha a linha.

> Situações e valores fictícios e ilustrativos. Nenhum rendimento é prometido.`,
  },
  {
    slug: 'resolve-problemas-com-a-ia',
    title: 'Resolve problemas com a IA',
    hook: 'A Dona Teresa perdia dinheiro todos os meses sem saber porquê. Com o telemóvel e quatro capacidades da IA, construiu um sistema que funciona em 15 minutos por semana.',
    competency: 'Combinar várias capacidades num processo reproduzível',
    objectives: [
      'Decompor um problema complexo numa árvore de problemas',
      'Combinar várias capacidades numa sequência de trabalho',
      'Criar pequenas automatizações sem programar',
      'Pedir à IA uma ferramenta simples e testá-la com dados de exemplo',
      'Testar a solução com uma pessoa real e melhorá-la',
      'Documentar o processo para outra pessoa o poder repetir',
    ],
    process: 'Problema → Decomposição → Plano → Execução com várias capacidades → Teste → Documentação → Melhoria',
    deliverable: 'Processo de trabalho reproduzível',
    summary: `### Antes de usar uma ferramenta criada pela IA
Testa-a com 5 linhas e valores que conheces. Verifica os resultados. Só depois a alargas.

### Documentar um processo
Etapas, prompts usados, resultado obtido e limites conhecidos, numa página.`,
  },
];

export const SEQUENCE_TITLES = ['O caso', 'A ideia-chave', 'Demonstração e Momento CRIA', 'O erro da IA e a tua missão'];
