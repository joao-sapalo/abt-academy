import type { ProjectSpec } from './project';

// Gerado por scripts/gen-project-spec.py a partir de prisma/seed-data/redes/projeto.json.
export const REDES_PROJECT: ProjectSpec = {
  "intro": "**O Meu Primeiro Cliente.** Uma missão profissional completa, real ou simulada: estratégia e calendário para 30 dias, 2 semanas de execução, relatório e proposta comercial para o mês seguinte. Corrigida por um formador, sobre 100 pontos.\n\n1. Identificar um negócio ou escolher o caso fictício\n2. Fazer o briefing e a auditoria\n3. Construir a estratégia e o calendário de 30 dias\n4. Produzir 10 conteúdos, dos quais pelo menos 2 vídeos curtos\n5. Executar ou simular 2 semanas de gestão\n6. Organizar as mensagens e o seguimento dos contactos\n7. Analisar os resultados reais ou os dados fornecidos\n8. Apresentar o relatório e uma proposta comercial para o mês seguinte\n\n- Nada é publicado em nome de um cliente sem verificação humana e aprovação do cliente.\n- Nunca pedir nem guardar a palavra-passe de um cliente: acesso de colaborador.\n- Nenhum jovem gasta dinheiro: a publicidade paga é apenas simulada.\n- Nenhuma opinião falsa, nenhuma promessa de resultados ou de rendimentos.\n- Imagens de pessoas só com autorização; nunca menores sem autorização dos pais.\n- Os dados dos compradores são protegidos e não aparecem no projeto entregue.\n- Prefere texto e ligações a ficheiros pesados: o projeto pode ser entregue só com o telemóvel.\n\n> Nenhum jovem é penalizado por não ter cliente, seguidores ou orçamento: a nota avalia o método, a qualidade e a análise, nunca o número de seguidores. A orientação E pode ter nota máxima.",
  "orientations": [
    {
      "key": "A",
      "label": "A. Negócio real",
      "note": "Negócio da família ou do bairro. Acordo escrito do dono; acessos de colaborador, nunca a palavra-passe."
    },
    {
      "key": "B",
      "label": "B. Associação",
      "note": "Igreja, escola, clube, ONG. Nenhuma imagem de menores sem autorização dos pais."
    },
    {
      "key": "C",
      "label": "C. O meu negócio",
      "note": "Quem já vende alguma coisa. None"
    },
    {
      "key": "D",
      "label": "D. A minha marca profissional",
      "note": "Quem quer mostrar o seu trabalho. Só conteúdos próprios."
    },
    {
      "key": "E",
      "label": "E. Caso fictício",
      "note": "Quem não tem cliente. Um dos 7 negócios, com 2 semanas de dados fornecidos; nada é publicado."
    }
  ],
  "fields": [
    {
      "key": "orientacao",
      "label": "0. A minha orientação e o meu cliente",
      "help": "A orientação escolhida (A a E), o negócio em 3 linhas e, para um negócio real, como obtiveste o acordo escrito do dono (sem dados pessoais).",
      "min": 80
    },
    {
      "key": "auditoria",
      "label": "1. Briefing e auditoria",
      "help": "O resumo do briefing, a grelha de 10 pontos com as provas, os 3 concorrentes e as 3 prioridades.",
      "min": 300
    },
    {
      "key": "estrategia",
      "label": "2. A estratégia digital",
      "help": "Objetivo de negócio, público e persona, promessa, pilares, canais e percurso comercial, com o que depende de ti e do cliente.",
      "min": 300
    },
    {
      "key": "conteudos",
      "label": "3. Calendário e 10 conteúdos",
      "help": "O calendário de 30 dias e os 10 conteúdos (textos completos, visuais descritos ou com ligação), com o registo de aprovação.",
      "min": 400
    },
    {
      "key": "videos",
      "label": "4. Os 2 vídeos curtos",
      "help": "Os guiões em 4 partes e as ligações ou descrições plano a plano dos 2 vídeos montados e legendados, com as autorizações e a música usada.",
      "min": 200
    },
    {
      "key": "gestao",
      "label": "5. As 2 semanas de gestão",
      "help": "O que foi publicado ou simulado, quando, com que aprovação; a organização (pasta, calendário, acessos de colaborador, verificação em dois passos).",
      "min": 200
    },
    {
      "key": "comunidade",
      "label": "6. Mensagens e seguimento",
      "help": "Respostas-modelo, respostas a objeções, tabela de seguimento (dados fictícios ou anonimizados) e protocolo de crise.",
      "min": 200
    },
    {
      "key": "analise",
      "label": "7. Análise dos resultados",
      "help": "Os 4 indicadores, as hipóteses verificadas com os números, o que funcionou e o que não funcionou, o que mudarias.",
      "min": 250
    },
    {
      "key": "proposta",
      "label": "8. Relatório e proposta para o mês seguinte",
      "help": "O relatório de uma página e a proposta comercial com oferta, preço calculado (mostra a conta), condições e próximos passos.",
      "min": 250
    },
    {
      "key": "etica",
      "label": "9. Ética, segurança e uso da IA",
      "help": "Os prompts principais e o que corrigiste nas respostas da IA; as autorizações obtidas; como protegeste os acessos e os dados.",
      "min": 150
    },
    {
      "key": "apresentacao",
      "label": "10. A apresentação (2 minutos)",
      "help": "Texto, ou ligação para um áudio ou vídeo curto. Escolhe segundo os teus dados móveis.",
      "min": 100
    }
  ],
  "rubric": [
    {
      "key": "auditoria",
      "max": 10,
      "label": "Auditoria e compreensão do cliente",
      "check": "Briefing completo, grelha com provas, concorrentes analisados, prioridades justificadas (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "estrategia",
      "max": 15,
      "label": "Estratégia digital",
      "check": "Objetivo de negócio medível, público validado, promessa, pilares e percurso comercial coerentes (Insuficiente 0–6 · Suficiente 7–9 · Bom 10–12 · Excelente 13–15)"
    },
    {
      "key": "conteudos",
      "max": 20,
      "label": "Qualidade dos conteúdos",
      "check": "10 conteúdos alinhados com os pilares e o tom, corretos, legíveis no telemóvel, com chamada à ação (Insuficiente 0–9 · Suficiente 10–13 · Bom 14–17 · Excelente 18–20)"
    },
    {
      "key": "video",
      "max": 10,
      "label": "Produção de vídeo",
      "check": "2 vídeos curtos com guião em 4 partes, gancho forte, som e luz cuidados, legendas corrigidas, direitos respeitados (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "gestao",
      "max": 10,
      "label": "Gestão e organização",
      "check": "2 semanas executadas ou simuladas com calendário, circuito de aprovação, pasta organizada e acessos seguros (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "comunidade",
      "max": 10,
      "label": "Comunidade e conversão",
      "check": "Respostas-modelo, objeções, seguimento dos contactos e protocolo de crise (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "analise",
      "max": 10,
      "label": "Análise dos resultados",
      "check": "4 indicadores ligados ao objetivo, contas corretas, hipóteses verificadas, conclusões honestas (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "proposta",
      "max": 10,
      "label": "Proposta comercial",
      "check": "Relatório e proposta claros, oferta adequada, preço calculado e explicado, sem promessas de resultados (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "etica",
      "max": 5,
      "label": "Ética, segurança e uso da IA",
      "check": "Acessos de colaborador, autorizações de imagem, dados protegidos, IA usada com o método CRIA e verificada (Insuficiente 0–1 · Suficiente 2–3 · Bom 4 · Excelente 5)"
    }
  ]
};
