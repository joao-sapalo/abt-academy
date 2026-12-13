import type { ProjectSpec } from './project';

// Gerado por scripts/gen-project-spec.py a partir de prisma/seed-data/design/projeto.json.
export const DESIGN_PROJECT: ProjectSpec = {
  "intro": "**A Minha Primeira Marca.** A imagem completa de uma pequena marca, do briefing à entrega: direção artística, mini guia de marca, 6 peças gráficas, 6 fotografias, 1 vídeo, 2 visuais com IA e um dossiê de agência criativa que podes mostrar a um cliente real. Corrigido por um formador, sobre 100 pontos.\n\n1. Escolher a marca e fazer o briefing\n2. Construir o moodboard e justificar a direção artística\n3. Criar o mini guia de marca\n4. Produzir 6 peças gráficas em pelo menos 2 formatos\n5. Fotografar uma série de 6 imagens\n6. Realizar 1 vídeo de 30 a 60 segundos\n7. Criar 2 visuais com IA, com os prompts e a declaração\n8. Apresentar o dossiê\n\n- Nenhuma imagem, música, fonte ou ícone sem licença de uso; a origem de cada elemento de terceiros é indicada.\n- Nunca copiar o nome, o logótipo ou o estilo reconhecível de outra marca.\n- Autorização escrita de quem aparece; nunca menores sem a autorização escrita dos pais. As autorizações ficam guardadas fora do portal.\n- A edição e a IA nunca mostram um produto diferente do real.\n- Nunca gerar o rosto ou a voz de uma pessoa real sem a sua autorização escrita (e nunca de menores); indicar «criada com IA» quando a imagem pode enganar; verificar as condições de uso comercial da ferramenta.\n- Na entrega, dizer ao cliente o que pode fazer com os ficheiros.\n- Nada é publicado em nome de um cliente sem a sua aprovação.\n- Uma violação grave dos direitos de imagem, do consentimento ou da propriedade intelectual leva à devolução do projeto para correção antes de qualquer certificado, seja qual for a nota.\n- O projeto entrega-se em texto, com ligações para os ficheiros numa pasta partilhada em modo de leitura: pode ser feito só com o telemóvel.\n\n> Avalia-se o olhar, o método e a coerência, nunca a qualidade do telemóvel nem o número de seguidores. Nenhum jovem é penalizado por não ter cliente nem orçamento: a orientação E pode ter nota máxima.",
  "orientations": [
    {
      "key": "A",
      "label": "A. Negócio real",
      "note": "Negócio da família ou do bairro. Acordo escrito do dono; autorização escrita de quem aparece; nada é publicado sem a aprovação do dono."
    },
    {
      "key": "B",
      "label": "B. Associação",
      "note": "Igreja, escola, clube, ONG. Nenhuma imagem de menores sem a autorização escrita dos pais; prefere ilustrações, objetos ou planos onde ninguém é reconhecível."
    },
    {
      "key": "C",
      "label": "C. O meu negócio",
      "note": "Quem já vende alguma coisa. None"
    },
    {
      "key": "D",
      "label": "D. A minha marca pessoal",
      "note": "Quem quer mostrar o seu trabalho. Só conteúdos próprios: nenhuma criação de outra pessoa apresentada como tua."
    },
    {
      "key": "E",
      "label": "E. Caso fictício",
      "note": "Quem não tem cliente. Um dos 7 negócios do portal; nada é publicado. Os produtos fotografados representam o negócio e são apresentados como exercício."
    }
  ],
  "fields": [
    {
      "key": "orientacao",
      "label": "0. A minha orientação e a minha marca",
      "help": "A orientação escolhida (A a E), a marca em 3 linhas e, para um negócio ou uma associação real, como obtiveste o acordo escrito do responsável (sem dados pessoais).",
      "min": 80
    },
    {
      "key": "direcao",
      "label": "1. Briefing e direção artística",
      "help": "O briefing criativo, a ligação para o moodboard de 9 referências com a origem de cada uma, e a justificação da direção escolhida.",
      "min": 250
    },
    {
      "key": "identidade",
      "label": "2. O mini guia de marca",
      "help": "Posicionamento, personalidade, paleta com códigos e contrastes verificados, duas fontes com a licença, logótipo em 3 versões (ligações) e regras de uso.",
      "min": 250
    },
    {
      "key": "design",
      "label": "3. As 6 peças gráficas",
      "help": "Para cada peça: a ligação, o formato e as dimensões, o destino e as escolhas de composição. Pelo menos 2 formatos diferentes. Indica como preparaste as peças para impressão.",
      "min": 250
    },
    {
      "key": "fotografia",
      "label": "4. A série de 6 fotografias",
      "help": "O plano da sessão, as ligações para as 6 fotografias, o que dá unidade à série, o antes/depois da edição e a confirmação das autorizações (sem nomes completos nem contactos).",
      "min": 200
    },
    {
      "key": "video",
      "label": "5. O vídeo de 30 a 60 segundos",
      "help": "O storyboard, a ligação para o vídeo, a duração e o formato, a música e a sua licença, as autorizações e o que mudaste na montagem.",
      "min": 200
    },
    {
      "key": "ia",
      "label": "6. Os 2 visuais com IA",
      "help": "As ligações, os pedidos CRIA completos, os defeitos encontrados e corrigidos, e a declaração de uso (ferramenta, data, condições de uso comercial, menção «criada com IA»).",
      "min": 200
    },
    {
      "key": "campanha",
      "label": "7. A coerência do conjunto",
      "help": "O conceito que liga as peças, a fotografia, o vídeo e os visuais IA; o que se repete (cores, fontes, imagem-chave) e os textos alternativos das peças principais.",
      "min": 150
    },
    {
      "key": "negocio",
      "label": "8. Portefólio, orçamento e entrega",
      "help": "A página de apresentação do dossiê, o orçamento calculado com a calculadora de preços do portal (mostra a conta, valores fictícios se for o caso), as regras de revisão e os direitos de uso explicados ao cliente.",
      "min": 200
    },
    {
      "key": "ficheiros",
      "label": "9. Lista das ligações para os ficheiros",
      "help": "Uma linha por ficheiro entregue: nome, formato, para que serve e ligação para a pasta partilhada (em modo de leitura). Verifica que cada ligação abre sem pedir palavra-passe.",
      "min": 100
    },
    {
      "key": "etica",
      "label": "10. Direitos, ética e acessibilidade",
      "help": "A origem e a licença das fontes, músicas e imagens de terceiros; as autorizações obtidas; o que fizeste para que a edição e a IA não mudassem o produto real; o contraste, os textos alternativos e as legendas.",
      "min": 150
    },
    {
      "key": "apresentacao",
      "label": "11. A apresentação (2 minutos)",
      "help": "Texto, ou ligação para um áudio ou vídeo curto em que apresentas a marca como a um cliente. Escolhe segundo os teus dados móveis.",
      "min": 100
    }
  ],
  "rubric": [
    {
      "key": "direcao",
      "max": 10,
      "label": "Briefing e direção artística",
      "check": "Briefing completo, moodboard de 9 referências com origem, direção justificada com o briefing e as 5 regras (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "identidade",
      "max": 15,
      "label": "Identidade visual",
      "check": "Posicionamento, personalidade, paleta com contrastes verificados, duas fontes livres, logótipo original em 3 versões, guia utilizável (Insuficiente 0–6 · Suficiente 7–9 · Bom 10–12 · Excelente 13–15)"
    },
    {
      "key": "design",
      "max": 15,
      "label": "Design gráfico e composição",
      "check": "6 peças em pelo menos 2 formatos, grelha e margens, hierarquia clara, legíveis no telemóvel, ficheiros certos para cada destino (Insuficiente 0–6 · Suficiente 7–9 · Bom 10–12 · Excelente 13–15)"
    },
    {
      "key": "fotografia",
      "max": 15,
      "label": "Fotografia e edição",
      "check": "6 fotografias com o mesmo estilo, luz e foco controlados, ângulos adequados, edição sóbria e fiel ao real (Insuficiente 0–6 · Suficiente 7–9 · Bom 10–12 · Excelente 13–15)"
    },
    {
      "key": "video",
      "max": 15,
      "label": "Vídeo e montagem",
      "check": "Storyboard, 30 a 60 s, planos variados, imagem estável, som limpo, legendas corrigidas, música com licença (Insuficiente 0–6 · Suficiente 7–9 · Bom 10–12 · Excelente 13–15)"
    },
    {
      "key": "ia",
      "max": 10,
      "label": "Criação com IA",
      "check": "2 visuais com pedidos CRIA, defeitos corrigidos, declaração de uso, nenhum produto falso nem rosto ou voz real gerado sem autorização escrita (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "campanha",
      "max": 10,
      "label": "Coerência da campanha",
      "check": "Um conceito liga todas as peças, a fotografia, o vídeo e os visuais IA; a identidade é respeitada em todos os formatos (Insuficiente 0–4 · Suficiente 5–6 · Bom 7–8 · Excelente 9–10)"
    },
    {
      "key": "negocio",
      "max": 5,
      "label": "Portefólio, orçamento e entrega",
      "check": "Dossiê apresentável, orçamento calculado com a fórmula da margem, revisões e direitos de uso escritos, lista de ficheiros completa (Insuficiente 0–1 · Suficiente 2–3 · Bom 4 · Excelente 5)"
    },
    {
      "key": "etica",
      "max": 5,
      "label": "Direitos, ética e acessibilidade",
      "check": "Licenças indicadas, autorizações escritas, produto real respeitado, contraste, textos alternativos e legendas (Insuficiente 0–1 · Suficiente 2–3 · Bom 4 · Excelente 5)"
    }
  ]
};
