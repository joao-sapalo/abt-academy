// Percursos do catálogo (textos em português; traduções em seed-data/i18n/<língua>/tracks.json).
export const TRACKS = [
  { slug: 'ia-no-dia-a-dia', icon: 'ia', order: 1, isCore: true, status: 'AVAILABLE',
    title: { pt: 'IA no Dia a Dia', fr: "L'IA au quotidien", en: 'AI in Everyday Life' },
    tagline: 'Usa a IA no telemóvel para estudar, trabalhar, encontrar emprego, criar e empreender.',
    description: 'O tronco comum da ABT Academy. Em 8 módulos e um projeto final, aprendes a usar a inteligência artificial como colaboradora, com o método CRIA: Contexto, Resultado, Instruções, Avaliar e Ajustar.\n\nCada módulo produz uma peça do teu ABT AI Starter Kit: as tuas ferramentas de trabalho, para guardares e usares depois da formação.',
    hoursEssential: '6 a 9 h', hoursComplete: '12 a 15 h',
    competencies: ['Escolher e usar as capacidades da IA com espírito crítico', 'Comunicar com a IA pelo método CRIA', 'Aprender de forma autónoma com a IA', 'Produzir documentos e tabelas profissionais', 'Preparar uma candidatura direcionada', 'Planear e produzir uma comunicação digital', 'Calcular custos e preços e construir uma oferta', 'Resolver um problema com um processo reproduzível'] },
  { slug: 'gestor-de-redes-sociais', icon: 'redes', order: 2, status: 'COMING_SOON', title: { pt: 'Gestor de Redes Sociais', fr: 'Gestionnaire de réseaux sociaux', en: 'Social Media Manager' }, tagline: 'Aprende a gerir redes sociais, atrair clientes, desenvolver negócios e transformar as tuas competências numa profissão.' },
  { slug: 'design-e-conteudo', icon: 'design', order: 3, status: 'COMING_SOON', title: { pt: 'Design e Conteúdo', fr: 'Design et création de contenu', en: 'Design & Content Creation' }, tagline: 'Cria cartazes, identidades visuais, fotografias e vídeos com o telemóvel.' },
  { slug: 'atendimento-e-vendas-digitais', icon: 'atendimento', order: 4, status: 'COMING_SOON', title: { pt: 'Atendimento e Vendas Digitais', fr: 'Relation client et vente digitale', en: 'Digital Customer Service & Sales' }, tagline: 'Atende e vende pelos canais digitais.' },
  { slug: 'assistente-administrativo-digital', icon: 'administrativo', order: 5, status: 'COMING_SOON', title: { pt: 'Assistente Administrativo Digital', fr: 'Assistant administratif digital', en: 'Digital Administrative Assistant' }, tagline: 'Organiza documentos, agendas e processos de uma organização.' },
  { slug: 'analise-de-dados-e-automacao', icon: 'dados', order: 6, status: 'COMING_SOON', title: { pt: 'Análise de Dados e Automação', fr: 'Analyse de données et automatisation', en: 'Data Analysis & Automation' }, tagline: 'Lê os números e automatiza as tarefas repetitivas.' },
  { slug: 'desenvolvimento-web', icon: 'web', order: 7, status: 'COMING_SOON', title: { pt: 'Desenvolvimento Web', fr: 'Développement web', en: 'Web Development' }, tagline: 'Cria sites e aplicações web.' },
  { slug: 'programacao-com-python', icon: 'python', order: 8, status: 'COMING_SOON', title: { pt: 'Programação com Python', fr: 'Programmation Python', en: 'Python Programming' }, tagline: 'Aprende a programar com Python.' },
  { slug: 'empreendedorismo', icon: 'empreendedorismo', order: 9, status: 'COMING_SOON', title: { pt: 'Empreendedorismo', fr: 'Entrepreneuriat', en: 'Entrepreneurship' }, tagline: 'Da ideia ao primeiro cliente.' },
] as const;
