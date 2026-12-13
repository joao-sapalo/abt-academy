// Percurso Gestor de Redes Sociais — conteúdos da arquitetura pedagógica v2 (validada a 11/12/2026)
// Formador virtual: Elísio. Textos em português, a reler por um locutor angolano antes da publicação.
// Todos os negócios, pessoas e valores são fictícios. Os passos marcados devem ser
// confirmados num telemóvel Android antes da publicação.
export const REDES_MODULES = [
  {
    slug: 'a-profissao-e-o-diagnostico',
    title: 'A profissão e o diagnóstico',
    hook: 'A Mana Teresa publica todos os dias e ninguém encomenda. O problema não é a quantidade. Hoje vais aprender a olhar para uma página como um cliente a vê pela primeira vez, e a descobrir o que está mesmo a falhar.',
    competency: 'Diagnosticar a presença digital de um negócio e a sua concorrência',
    objectives: [
      'Descrever o trabalho de um gestor de redes sociais e o que um pequeno negócio lhe pede: ser visto, receber contactos e vender',
      'Conduzir um briefing com o dono do negócio antes de publicar qualquer coisa',
      'Auditar uma presença digital com a grelha de 10 pontos e dar uma nota justificada',
      'Comparar o negócio com 3 concorrentes usando apenas informação pública',
      'Transformar o diagnóstico em 3 recomendações prioritárias',
    ],
    process: 'Briefing → Teste dos 30 segundos → Grelha de 10 pontos → 3 concorrentes → Prioridades → Relatório de auditoria',
    deliverable: 'Relatório de auditoria',
    sequences: [
      { title: '1.1 O gestor de redes, um parceiro de vendas', description: 'O Elísio visita a Doces da Mana Teresa: muitas publicações, poucas encomendas. Mostra que um gestor de redes não é quem publica mais, é quem ajuda o negócio a ser visto, a receber mensagens e a vender, e explica o que um cliente espera dele.', durationSec: 150 },
      { title: '1.2 O briefing: perguntar antes de publicar', description: 'As perguntas essenciais a fazer ao dono: o que vende, a quem, a que preço, como entrega, o que já tentou e o que quer conseguir. O Elísio conduz o briefing com a Mana Teresa e mostra como registar as respostas.', durationSec: 180 },
      { title: '1.3 A grelha de auditoria em 10 pontos', description: 'O teste dos 30 segundos no ecrã do telemóvel, seguido da grelha de 10 pontos. Momento CRIA: o Elísio dá à IA a descrição de 9 publicações e a bio da página, pede os 3 pontos fracos mais prováveis e confronta a resposta com a grelha.', durationSec: 240 },
      { title: '1.4 A análise da concorrência', description: 'Escolher 3 concorrentes, comparar o que mostram, como respondem e o que os clientes elogiam, sem copiar. Caso complementar: a loja de roupa Pano e Estilo. Missão: o teu relatório de auditoria.', durationSec: 150 },
    ],
    summary: `### O que faz um gestor de redes sociais
Um pequeno negócio não te contrata para «publicar coisas». Contrata-te para que mais pessoas o conheçam, lhe escrevam e comprem. O gestor de redes é um parceiro de vendas: analisa, planeia, produz, publica, responde, mede e presta contas. Antes de mexer em qualquer página, faz duas coisas: pergunta (briefing) e observa (auditoria).

### O briefing: perguntar antes de publicar
Uma conversa de 20 a 30 minutos com o dono, ao vivo ou por mensagem de voz. Regista as respostas no modelo «Briefing do cliente» do teu Kit.
- **O negócio**: o que vende, os 3 produtos ou serviços que mais vende, preços, horário, zona de entrega.
- **Os clientes**: quem compra hoje, onde vive, como descobriu o negócio, porque volta.
- **A presença atual**: que contas existem, quem tem os acessos, quem responde às mensagens.
- **O objetivo**: o que o dono quer daqui a 3 meses, dito com as palavras dele.
- **Os limites**: orçamento, tempo disponível para aprovar publicações, o que não quer ver publicado.

> Pergunta sempre: «Quem tem hoje as palavras-passe das contas?» A resposta diz-te muito sobre os riscos.

### O teste dos 30 segundos
Abre a página como um cliente que nunca ouviu falar do negócio. Em 30 segundos, consegues responder a estas três perguntas?
1. O que vende este negócio?
2. Onde fica e a que zonas entrega?
3. Como faço para encomendar ou marcar?

Se uma resposta falha, já tens a tua primeira prioridade.

### A grelha de auditoria em 10 pontos
Dá 0 (ausente), 1 (fraco) ou 2 (bom) a cada ponto. Nota final sobre 20.

| N.º | Ponto | O que observar |
|---|---|---|
| 1 | Nome e foto | Reconhecíveis, iguais em todas as redes, legíveis em pequeno |
| 2 | Bio | Diz o quê, para quem e onde, numa frase |
| 3 | Contacto | WhatsApp, localização e horário visíveis sem procurar |
| 4 | Produtos | Catálogo ou destaques com produtos, preços ou indicação clara |
| 5 | Regularidade | Publicações nas últimas 2 semanas, ritmo estável |
| 6 | Qualidade visual | Luz, enquadramento, texto legível num ecrã pequeno |
| 7 | Variedade | Produto, bastidores, prova, conselho: não só fotos do produto |
| 8 | Chamada à ação | Cada publicação diz o que fazer a seguir |
| 9 | Confiança | Opiniões reais, fotos de clientes autorizadas, respostas visíveis |
| 10 | Resposta | Comentários e mensagens respondidos, em bom tom e a tempo |

Para cada nota de 0 ou 1, escreve uma frase de prova: o que viste, em que publicação, em que data.

### A análise da concorrência
Escolhe 3 concorrentes: um muito próximo (mesmo bairro, mesmo produto), um maior que o teu cliente, e um de outro setor que comunica bem. Compara 5 coisas: o que mostram, com que regularidade, como respondem, que chamada à ação usam e o que os clientes elogiam ou criticam nos comentários.

O objetivo não é copiar. É encontrar o que o teu cliente faz melhor e ainda não mostra, e o que os clientes procuram e ninguém oferece.

### Do diagnóstico às prioridades
Um bom relatório de auditoria cabe numa página: nota da grelha, 3 pontos fortes, 3 pontos fracos com provas, 3 recomendações por ordem de prioridade. Começa sempre pelo que traz contactos mais depressa (contacto visível, chamada à ação, resposta às mensagens) antes do que é bonito.

### Momento CRIA
Descreve à IA 9 publicações (tipo, texto, data) e cola a bio da página. Pede os 3 pontos fracos mais prováveis. Depois confronta a resposta com a tua grelha: a IA não viu a página, só a tua descrição. O que ela acertou? O que inventou? O método CRIA está no módulo 2 do IA no Dia a Dia.

### Ética do diagnóstico
- Analisas apenas o que é público. Nada de contas falsas, nada de mensagens enganosas aos concorrentes.
- Não publicas nem partilhas a auditoria de outro negócio.
- Não tiras capturas de ecrã com nomes e fotos de clientes; se precisares de um exemplo, descreve-o.

### Passo a passo no telemóvel
**Ver uma página como um cliente**
1. Abre a página a partir da pesquisa da aplicação, como faria um desconhecido, e não a partir de uma ligação guardada.
2. Conta 30 segundos e anota as três respostas do teste.
3. Toca na bio e nos botões de contacto: verifica se o botão de WhatsApp ou de mensagem abre a conversa certa.
4. Desce até às 9 últimas publicações e anota a data de cada uma (toca na publicação para ver a data).
5. Abre os destaques ou o catálogo, se existirem, e verifica se os preços e produtos estão atualizados.

**Poupar dados**
- Desativa a reprodução automática de vídeos nas definições de dados da aplicação.
- Toma notas em texto, num documento ou nas notas do telemóvel, em vez de guardar dezenas de capturas de ecrã.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'estrategia-e-crescimento-digital',
    title: 'Estratégia e crescimento digital',
    hook: '«Quero mais seguidores» não paga a renda. «Quero 10 encomendas por semana pelo WhatsApp» já é um objetivo. Hoje vais aprender a ligar cada publicação a uma venda possível.',
    competency: 'Construir uma estratégia digital ligada às vendas',
    objectives: [
      'Transformar um desejo vago num objetivo de negócio medível, com número, prazo e canal',
      'Definir o público, a promessa numa frase e 3 a 4 pilares de conteúdo',
      'Explicar como uma rede social decide o que mostra: retenção, tempo de visualização, partilhas, guardados, palavras-chave e regularidade',
      'Desenhar o percurso comercial do cliente, da visibilidade à fidelização',
      'Separar com honestidade o que depende do gestor e o que depende do negócio',
    ],
    process: 'Desejo → Objetivo de negócio → Público → Promessa → Pilares → Percurso comercial → Indicadores',
    deliverable: 'Estratégia digital',
    sequences: [
      { title: '2.1 Do desejo ao objetivo', description: 'A Mana Teresa quer «mais seguidores». O Elísio transforma esse desejo num objetivo de negócio com número, prazo e canal, e mostra a diferença entre objetivo de comunicação e objetivo de negócio.', durationSec: 150 },
      { title: '2.2 O cliente do cliente e a mensagem numa frase', description: 'Quem compra, porquê, onde e quando. A promessa numa frase e os pilares de conteúdo. Momento CRIA: o Elísio dá à IA notas de conversas com clientes, gera 3 personas e escolhe uma, justificando.', durationSec: 240 },
      { title: '2.3 Como as redes decidem o que mostram', description: 'Os sinais mais conhecidos: retenção, tempo de visualização, partilhas, guardados, palavras-chave e regularidade. Caso complementar: o restaurante Sabores do Kwanza e a visibilidade local.', durationSec: 180 },
      { title: '2.4 O percurso comercial', description: 'As 6 etapas, da visibilidade à fidelização, aplicadas ao Salão Bela Trança e às suas marcações. O que depende do gestor e o que depende do negócio. Missão: a tua estratégia digital.', durationSec: 150 },
    ],
    summary: `### Do desejo ao objetivo
O dono do negócio fala em desejos: «quero aparecer mais», «quero mais seguidores», «quero vender mais». O teu trabalho é transformá-los num objetivo de negócio com três elementos: **um número, um prazo e um canal**.

| Desejo | Objetivo de negócio |
|---|---|
| Quero mais seguidores | 10 encomendas por semana pelo WhatsApp até ao fim do mês |
| Quero aparecer mais | 40 mensagens de clientes novos por mês a partir do Instagram |
| Quero mais clientes no salão | 15 marcações por semana, das quais 5 de clientes novas |

Por baixo do objetivo de negócio ficam os objetivos de comunicação (alcance, interações, mensagens), que são meios, não fins. Valores fictícios.

### O cliente do cliente
Não escreves para «toda a gente». Escreves para uma pessoa concreta: o cliente do teu cliente.
- Quem é (idade aproximada, ocupação, bairro)?
- Que problema ou desejo tem quando compra?
- Onde passa tempo nas redes e a que horas?
- O que o faz hesitar (preço, confiança, entrega)?

Uma **persona** é o retrato dessa pessoa numa ficha curta. Constrói-a a partir de conversas reais, nunca só da imaginação ou da IA. Valida-a com pelo menos uma conversa com um cliente real.

### A promessa numa frase
Para [público] que [necessidade], [negócio] oferece [o quê], [diferença].
Exemplo fictício: «Para as famílias de Viana que querem celebrar sem stress, a Doces da Mana Teresa faz bolos por encomenda entregues no dia, com sabor de casa.»

### Os pilares de conteúdo
3 ou 4 temas fixos que voltam todas as semanas. Exemplo para uma pastelaria:
1. **Produto**: bolos, preços, novidades (40 %).
2. **Bastidores**: a cozinha, os ingredientes, a equipa (25 %).
3. **Prova**: clientes satisfeitos, com autorização, e momentos de festa (20 %).
4. **Conselho**: como conservar um bolo, como escolher para uma festa (15 %).

As percentagens são um ponto de partida, não uma regra.

### Como as redes decidem o que mostram
As plataformas não publicam a receita completa e mudam-na com frequência. Os sinais mais conhecidos são estes:
- **Retenção**: as pessoas ficam até ao fim do vídeo ou saem logo?
- **Tempo de visualização**: quanto tempo passam no conteúdo.
- **Partilhas**: enviam a um amigo ou para um grupo?
- **Guardados**: guardam para ver depois? É sinal de utilidade.
- **Palavras-chave**: o texto, a descrição e as legendas dizem do que se trata.
- **Regularidade**: uma conta ativa com ritmo estável é mais fácil de recomendar.

> Ninguém garante viralidade. Quem te promete «o segredo do algoritmo» está a vender-te alguma coisa.

### O percurso comercial
1. **Visibilidade**: o cliente descobre o negócio.
2. **Interesse**: vê conteúdos e produtos.
3. **Confiança**: encontra opiniões e provas.
4. **Contacto**: escreve no WhatsApp.
5. **Venda**: encomenda ou marca.
6. **Fidelização**: volta e recomenda.

Para cada etapa, escreve que conteúdo ou ação a serve e que indicador a mede. Uma estratégia que só trabalha a visibilidade enche a página de gostos e deixa a caixa de mensagens vazia.

### O que depende de ti e o que depende do cliente
O gestor não controla o preço, a qualidade, o stock, o atendimento nem a entrega. Se o bolo chega atrasado, nenhuma publicação o salva. Escreve na estratégia, com honestidade, as duas colunas: o que depende de ti (conteúdos, ritmo, respostas) e o que depende do negócio (produto, preço, entrega). Combina com o dono como cada um cumpre a sua parte.

### Momento CRIA
Dá à IA as tuas notas de 3 a 5 conversas com clientes (sem nomes nem números) e pede 3 personas diferentes. Escolhe uma e justifica com factos das conversas. Se a IA acrescentar pormenores que ninguém disse, retira-os.

### Passo a passo no telemóvel
**Encontrar as palavras que os clientes usam**
1. Abre a pesquisa do TikTok ou do Instagram e escreve o início de uma palavra ligada ao negócio (por exemplo, «bolo de aniversário»).
2. Anota as sugestões que aparecem enquanto escreves: são pesquisas feitas por outras pessoas.
3. Repete com o nome do bairro ou da cidade.
4. Guarda as 10 palavras mais úteis na tua ficha de estratégia.

**Validar uma persona com uma conversa real**
1. No WhatsApp, envia a um cliente do negócio (com autorização do dono) uma mensagem curta: «Posso fazer-lhe 3 perguntas rápidas sobre como conheceu a loja?»
2. Faz as perguntas uma de cada vez.
3. Agradece e regista as respostas sem o nome da pessoa.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'plataformas-e-gestao-profissional',
    title: 'Plataformas e gestão profissional',
    hook: 'O gestor anterior foi-se embora com a palavra-passe da página. O negócio perdeu dois anos de trabalho. Hoje vais aprender a configurar contas profissionais e a proteger os acessos do teu cliente, e os teus.',
    competency: 'Configurar, gerir e proteger as contas de um cliente',
    objectives: [
      'Escolher os canais em função do público e dos meios do negócio',
      'Otimizar um perfil profissional: nome, foto, bio, contactos e destaques',
      'Configurar o WhatsApp Business: catálogo, mensagem de boas-vindas, respostas rápidas e etiquetas',
      'Proteger as contas: acessos delegados, verificação em dois passos, reconhecimento de phishing',
      'Entregar os acessos no fim de um contrato sem deixar o cliente dependente de ti',
    ],
    process: 'Público e meios → Escolha dos canais → Perfil otimizado → WhatsApp Business → Acessos de colaborador → Lista de segurança',
    deliverable: 'Dossiê de configuração',
    sequences: [
      { title: '3.1 Cada rede e para que serve', description: 'WhatsApp Business, Facebook, Instagram, TikTok e LinkedIn: para que público e para que objetivo serve cada um. Porque é melhor estar bem em 2 redes do que mal em 5. Caso complementar: a empresa Frio Certo.', durationSec: 150 },
      { title: '3.2 O perfil que vende', description: 'Nome, foto, bio, contactos e destaques. O Elísio reescreve o perfil da Kiala Fotografia, profissional independente, e mostra o antes e o depois.', durationSec: 150 },
      { title: '3.3 WhatsApp Business: catálogo, boas-vindas, respostas rápidas, etiquetas', description: 'No ecrã do telemóvel genérico: configurar o catálogo e as respostas rápidas da Doces da Mana Teresa. Momento CRIA: reescrever uma bio e 5 respostas rápidas no tom da marca.', durationSec: 240 },
      { title: '3.4 Segurança e acessos', description: 'Adicionar um colaborador a uma página, ativar a verificação em dois passos, reconhecer uma mensagem de phishing, separar conta pessoal e conta profissional, entregar os acessos no fim do contrato. Missão: o teu dossiê de configuração.', durationSec: 180 },
    ],
    summary: `### Escolher os canais
Não precisas de estar em todas as redes. Escolhe 1 a 3 canais em função de onde está o público do negócio e do tempo que tu e o dono têm para os manter.

| Canal | Para quê | Exemplo de negócio |
|---|---|---|
| WhatsApp Business | Receber encomendas, responder, seguir clientes | Quase todos: é onde a venda acontece |
| Facebook | Comunidade local, grupos, eventos, público mais adulto | Restaurante, associação |
| Instagram | Montra visual, Reels, Stories, colaborações | Loja de roupa, salão, pastelaria |
| TikTok | Vídeos curtos, descoberta por novos públicos | Salão, loja de roupa, restaurante |
| LinkedIn | Serviços a empresas e instituições, marca pessoal | Manutenção de ar condicionado, fotógrafo |

Justifica sempre a escolha com o público e os meios, nunca com «toda a gente está lá».

### O perfil que vende
- **Nome**: o nome do negócio e, se couber, a atividade («Frio Certo | Ar condicionado»).
- **Foto**: o logótipo ou o produto principal, legível num círculo pequeno.
- **Bio**: o quê, para quem, onde, e a chamada à ação («Encomendas pelo WhatsApp»).
- **Contactos**: botão de WhatsApp ou de mensagem, localização, horário.
- **Destaques**: produtos e preços, como encomendar, opiniões, zona de entrega.

Mantém o mesmo nome e a mesma foto em todas as redes: o cliente tem de reconhecer o negócio.

### WhatsApp Business
É uma aplicação separada do WhatsApp pessoal, gratuita, pensada para negócios.
- **Perfil comercial**: descrição, morada, horário, categoria.
- **Catálogo**: cada produto com foto leve, nome, preço e descrição curta.
- **Mensagem de boas-vindas**: enviada a quem escreve pela primeira vez.
- **Mensagem de ausência**: fora do horário, diz quando vais responder.
- **Respostas rápidas**: textos guardados para as perguntas frequentes (preço, entrega, pagamento).
- **Etiquetas**: «Novo cliente», «Encomenda», «Pago», «Entregue» para seguir cada conversa.

### Segurança: a regra de ouro
> Nunca peças nem guardes a palavra-passe de um cliente quando a plataforma permite dar acesso a um colaborador.

- **Acessos delegados**: o dono continua proprietário da página e adiciona-te como colaborador, com as permissões necessárias. No fim do contrato, retira-te com um toque.
- **Verificação em dois passos**: ativa-a em todas as contas, as tuas e as do cliente. O código vai para o telemóvel do dono, não para o teu.
- **Phishing**: desconfia de mensagens que dizem «a tua página vai ser apagada», pedem a palavra-passe ou um código, ou trazem ligações estranhas. As plataformas não pedem códigos por mensagem.
- **Conta pessoal e conta profissional**: não publiques pelo cliente a partir da tua conta pessoal por engano. Verifica sempre em que conta estás antes de publicar.
- **Entrega dos acessos**: no fim do contrato, entrega ao cliente a lista de todas as contas, confirma que ele é o administrador principal e retira os teus acessos.

Regista tudo no modelo «Gestão de clientes» do teu Kit: contas, quem é administrador, data de entrada e de saída.

### Momento CRIA
Dá à IA o briefing do negócio e a bio atual. Pede 3 versões de bio com menos de 150 caracteres e 5 respostas rápidas no tom da marca. Escolhe, corrige e mostra ao dono antes de publicar.

### Passo a passo no telemóvel
**Configurar o catálogo no WhatsApp Business**
1. Abre o WhatsApp Business e vai às definições (os três pontos ou o separador de definições).
2. Procura a secção de ferramentas para empresas e toca em «Catálogo».
3. Adiciona um produto: foto leve, nome, preço e descrição curta. Guarda.
4. Repete para os 5 produtos mais vendidos antes de acrescentar o resto.

**Criar respostas rápidas**
1. Nas ferramentas para empresas, toca em «Respostas rápidas» e depois em adicionar.
2. Escreve a mensagem e um atalho curto, por exemplo «/preco».
3. Numa conversa, escreve «/» e escolhe a resposta: revê-a antes de enviar.

**Usar etiquetas**
1. Mantém o dedo numa conversa e escolhe o ícone de etiqueta.
2. Escolhe ou cria a etiqueta («Encomenda», «Pago»).

**Ativar a verificação em dois passos no WhatsApp**
1. Definições → Conta → Verificação em dois passos → Ativar.
2. Escolhe um PIN de 6 dígitos que o dono guarda; indica um e-mail de recuperação.

**Adicionar um colaborador a uma página do Facebook**
1. O dono abre a página ou o Meta Business Suite e vai às definições da página.
2. Procura a secção de acessos ou de pessoas com acesso à página.
3. Adiciona o gestor pelo nome ou e-mail, com as permissões necessárias, e confirma.

**Ativar a autenticação de dois fatores no Facebook e no Instagram**
1. Abre as definições e procura o Centro de Contas.
2. Entra em palavra-passe e segurança e escolhe a autenticação de dois fatores.
3. Escolhe receber o código por SMS ou numa aplicação de autenticação no telemóvel do dono.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações fictícias e ilustrativas.`,
  },
  {
    slug: 'planeamento-e-producao-com-ia',
    title: 'Planeamento e produção com IA',
    hook: 'Publicar quando há tempo é publicar quase nunca. Um profissional prepara a semana numa manhã. Hoje vais construir um calendário de 30 dias e produzir em lote, com a ajuda da IA.',
    competency: 'Planear e produzir 30 dias de conteúdos em lote',
    objectives: [
      'Definir um ritmo de publicação realista e construir um calendário de 30 dias',
      'Escrever o tom de voz da marca numa ficha curta',
      'Produzir em lote textos, carrosséis e visuais a partir de modelos, com a ajuda da IA',
      'Fazer aprovar os conteúdos pelo cliente antes de publicar',
      'Programar publicações e registar o que foi aprovado e publicado',
    ],
    process: 'Pilares → Ritmo realista → Calendário de 30 dias → Tom de voz → Produção em lote → Revisão → Aprovação → Programação',
    deliverable: 'Calendário de 30 dias',
    sequences: [
      { title: '4.1 O ritmo realista e o calendário de 30 dias', description: 'Quantas publicações por semana o negócio consegue manter durante 3 meses? O Elísio monta com a Mana Teresa um calendário de 30 dias a partir dos pilares.', durationSec: 150 },
      { title: '4.2 O tom de voz', description: 'Três adjetivos, palavras a usar e a evitar, o tratamento do cliente. Caso complementar: a Associação Juventude Ativa e a comunicação comunitária.', durationSec: 150 },
      { title: '4.3 Produzir em lote', description: 'Uma manhã para preparar a semana: textos, carrosséis e visuais a partir de modelos. No ecrã: criar um visual a partir de um modelo. Momento CRIA: 12 ideias a partir dos pilares, escolher 8, escrever o texto e pedir à IA que critique a própria proposta.', durationSec: 270 },
      { title: '4.4 O circuito de aprovação e a programação', description: 'Rascunho, revisão, aprovação por escrito, programação, registo. No ecrã: programar uma publicação. Missão: o teu calendário de 30 dias.', durationSec: 150 },
    ],
    summary: `### O ritmo realista
Mais vale 3 publicações por semana durante 6 meses do que uma por dia durante 2 semanas. Escolhe o ritmo a partir de três perguntas:
- Quanto tempo tens por semana para este cliente?
- Com que frequência o dono consegue enviar fotos, informações e aprovar?
- O que o negócio tem para mostrar todas as semanas?

Um ponto de partida para um pequeno negócio: 3 publicações no feed, alguns Stories ou estados por semana e respostas às mensagens todos os dias. Ajusta depois com os números do módulo 7.

### O calendário de 30 dias
Uma tabela com uma linha por publicação. Usa o modelo «Calendário editorial» do teu Kit.

| Data | Rede | Pilar | Formato | Tema | Texto | Visual | Chamada à ação | Estado |
|---|---|---|---|---|---|---|---|---|
| Seg 4 | Instagram | Produto | Carrossel | Os 3 bolos da semana | Rascunho | Modelo 2 | «Encomenda pelo WhatsApp» | Aprovado |

Coluna «Estado»: ideia → rascunho → para aprovação → aprovado → programado → publicado. Junta as datas importantes do mês (feriados, festas, eventos do bairro) antes de preencher o resto.

### O tom de voz
O tom de voz é a forma como a marca fala, sempre igual, seja quem for que escreva. Numa ficha curta:
- **3 adjetivos**: por exemplo, caloroso, simples, alegre.
- **Tratamento**: tu ou o senhor/a senhora? Combina com o dono.
- **Palavras a usar**: «encomenda», «feito em casa», «para a tua festa».
- **Palavras a evitar**: promessas exageradas («o melhor de Angola»), calão que o dono não usaria.
- **Emojis**: quantos e quais, ou nenhum.

Testa: lê um texto em voz alta. Parece o dono a falar?

### Produzir em lote
Produzir em lote é fazer a mesma tarefa várias vezes seguidas: escrever todos os textos da semana, depois criar todos os visuais, depois rever tudo. Ganhas tempo e coerência.
1. **Ideias**: a partir dos pilares, uma lista de ideias para o mês.
2. **Textos**: com a IA como assistente, um primeiro rascunho que tu corriges.
3. **Visuais**: a partir de 3 ou 4 modelos fixos (produto, citação de cliente, conselho, anúncio), mudando só o texto e a foto.
4. **Revisão**: ortografia, preços, datas, tom, direitos de imagem.

> A IA escreve rascunhos. Tu verificas preços, datas, nomes e promessas. Nada sai sem verificação humana e aprovação do cliente.

### Carrosséis
Um carrossel é uma sequência de 3 a 7 imagens. A primeira tem de dar vontade de deslizar; a última traz a chamada à ação. Uma ideia por imagem, texto grande, legível no telemóvel.

### O circuito de aprovação
1. Envias ao dono os conteúdos da semana num só documento ou numa só mensagem, com data e rede.
2. O dono responde «aprovado» ou pede alterações, por escrito.
3. Corriges e voltas a pedir aprovação se a alteração for importante.
4. Programas e registas: data da aprovação, quem aprovou, data de publicação.

Combina um prazo fixo: por exemplo, os conteúdos da semana seguinte são enviados à quinta-feira e aprovados até sábado.

### Momento CRIA
Dá à IA os pilares, a promessa e o tom de voz. Pede 12 ideias de publicações para o mês. Escolhe 8 e justifica. Pede o texto de cada uma, depois pede à IA que critique a própria proposta: «O que está fraco nestes textos? O que um cliente não perceberia?» Corrige com a tua cabeça.

### Poupar dados
Prepara os textos no telemóvel sem ligação, num documento. Usa modelos leves e fotos já guardadas. Envia ao cliente as imagens em resolução reduzida para aprovação; só a versão final vai em boa qualidade.

### Passo a passo no telemóvel
**Criar um visual a partir de um modelo no Canva**
1. Abre o Canva e procura um modelo com o formato certo (por exemplo, publicação quadrada ou Story).
2. Escolhe um modelo simples, com pouco texto.
3. Substitui o texto e a foto; aplica as cores do negócio.
4. Verifica a legibilidade com o telemóvel à distância de um braço.
5. Descarrega em PNG ou JPG e guarda na pasta do cliente.
6. Duplica o desenho para criar a versão da semana seguinte, em vez de recomeçar.

**Programar uma publicação no Meta Business Suite**
1. Abre o Meta Business Suite com a conta que tem acesso à página.
2. Toca em criar publicação.
3. Escolhe a página e, se estiver ligada, a conta do Instagram.
4. Cola o texto aprovado e adiciona o visual.
5. Em vez de publicar já, escolhe a opção de programar, a data e a hora.
6. Confirma e regista no calendário: estado «programado».

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações fictícias e ilustrativas.`,
  },
  {
    slug: 'video-storytelling-e-criatividade',
    title: 'Vídeo, storytelling e criatividade',
    hook: 'Dois vídeos do mesmo bolo. Um fica nas 200 visualizações, o outro é partilhado. A diferença está nos 3 primeiros segundos. Hoje vais aprender a escrever, gravar e montar um vídeo curto só com o teu telemóvel.',
    competency: 'Escrever, gravar e montar vídeos curtos',
    objectives: [
      'Escrever um guião curto em 4 partes: gancho, problema, prova, chamada à ação',
      'Gravar com o telemóvel usando luz natural e som limpo',
      'Montar, legendar e exportar um vídeo vertical numa aplicação gratuita',
      'Usar uma tendência sem perder a identidade da marca',
      'Respeitar os direitos: música autorizada, autorização de quem aparece, nunca menores sem autorização dos pais',
    ],
    process: 'Ideia → 10 ganchos → Guião em 4 partes → Lista de planos → Gravação → Montagem → Legendas → Exportação → Aprovação',
    deliverable: 'Portefólio de conteúdos',
    sequences: [
      { title: '5.1 O guião em 4 partes', description: 'Gancho, problema, prova, chamada à ação. O Elísio compara os dois vídeos do bolo da Mana Teresa. Momento CRIA: 10 ganchos para o mesmo produto, escolher 3, escrever o guião e a descrição com palavras-chave.', durationSec: 240 },
      { title: '5.2 Gravar com luz natural e som limpo', description: 'Onde pôr o telemóvel, de onde vem a luz, como reduzir o barulho, que planos gravar. Caso complementar: a loja Pano e Estilo apresenta uma peça de roupa.', durationSec: 150 },
      { title: '5.3 Montar, legendar, exportar', description: 'No ecrã: montar um vídeo de 30 segundos e legendá-lo numa aplicação gratuita, depois exportá-lo em vertical.', durationSec: 210 },
      { title: '5.4 Formatos e tendências: adaptar, não copiar', description: 'Usar uma tendência sem perder a marca, com o Salão Bela Trança. Direitos de música e de imagem. Missão: o teu portefólio de conteúdos.', durationSec: 120 },
    ],
    summary: `### O guião em 4 partes
Um vídeo curto (15 a 45 segundos) não se improvisa. Escreve-o antes de gravar.

| Parte | Duração | O que faz | Exemplo fictício (pastelaria) |
|---|---|---|---|
| 1. Gancho | 0–3 s | Prende a atenção | «Este bolo esgotou em 2 horas no sábado.» |
| 2. Problema | 3–10 s | Mostra a necessidade | «Festa amanhã e ainda não tens bolo?» |
| 3. Prova | 10–25 s | Mostra o produto, o processo, um cliente satisfeito | Mãos a decorar, corte da fatia, cliente a sorrir (com autorização) |
| 4. Chamada à ação | 25–30 s | Diz o que fazer | «Encomenda até às 18h pelo WhatsApp.» |

### Bons ganchos
- Um número: «3 erros ao escolher um bolo de festa».
- Uma pergunta: «Sabes porque é que o teu bolo fica seco?»
- Um antes e depois: a trança no início e no fim.
- Uma imagem forte nos primeiros segundos, sem logótipo nem introdução lenta.

Escreve sempre o gancho também em texto no ecrã: muita gente vê sem som.

### Gravar com o telemóvel
- **Vertical**, sempre, salvo pedido contrário.
- **Luz natural**: de frente para uma janela, nunca de costas para ela. Evita o sol direto do meio-dia.
- **Som limpo**: grava longe da estrada e dos ventiladores; aproxima o telemóvel de quem fala.
- **Estabilidade**: apoia o telemóvel em livros, num copo, numa parede.
- **Limpa a lente** antes de gravar.
- **Planos variados**: um plano geral, um plano médio, um pormenor. Grava cada plano 2 ou 3 vezes, com 2 segundos antes e depois.

### Montar, legendar, exportar
1. Importa os planos pela ordem do guião.
2. Corta tudo o que não serve: o vídeo final é sempre mais curto do que pensas.
3. Junta o texto do gancho nos primeiros segundos.
4. Junta legendas: escreve-as ou usa a função automática e corrige cada palavra.
5. Escolhe música da biblioteca autorizada da aplicação ou da rede onde vais publicar.
6. Exporta em vertical (9:16), em boa qualidade para publicar e numa versão leve para enviar ao cliente.

### A descrição e as palavras-chave
A descrição do vídeo diz às pessoas e à plataforma de que se trata. Usa 2 ou 3 palavras-chave que os clientes pesquisam (módulo 2), o bairro ou a cidade e a chamada à ação. Poucas hashtags, escolhidas, valem mais do que trinta ao acaso.

### Tendências: adaptar, não copiar
Uma tendência é um formato, um som ou uma piada que muita gente está a usar. Antes de entrar numa, pergunta: combina com o tom da marca? Consigo mostrar o produto? O dono ficaria à vontade? Adapta a ideia ao negócio; não copies o vídeo de outra pessoa.

### Direitos e proteção
- **Música**: só a biblioteca autorizada pela plataforma. Uma música famosa tirada da internet pode levar à remoção do vídeo.
- **Pessoas**: pede autorização a quem aparece, de preferência por escrito (uma mensagem basta), e explica onde o vídeo vai ser publicado.
- **Menores**: nunca filmes nem publiques crianças ou adolescentes sem autorização escrita dos pais ou encarregados de educação. Na dúvida, não mostres o rosto.
- **Clientes**: não mostres moradas, matrículas, ecrãs com números de telefone ou recibos.

### Momento CRIA
Dá à IA o produto, o público e o tom de voz. Pede 10 ganchos diferentes. Escolhe 3 e justifica. Pede o guião em 4 partes para o melhor e a descrição com palavras-chave. Corta tudo o que soa a anúncio exagerado ou promete o que o negócio não cumpre.

### Passo a passo no telemóvel
**Montar e legendar um vídeo de 30 segundos no CapCut (ou no VN)**
1. Abre a aplicação e cria um novo projeto.
2. Seleciona os planos pela ordem do guião e importa-os.
3. Confirma que o formato do projeto é vertical 9:16 na opção de proporção.
4. Toca num plano e usa a função de dividir para cortar o início e o fim inúteis; apaga o que sobra.
5. Adiciona texto no início com o gancho.
6. Para as legendas, procura a função de legendas automáticas no menu de texto; corrige cada palavra.
7. Adiciona música da biblioteca da aplicação e baixa o volume se alguém fala.
8. Exporta: escolhe a resolução (por exemplo, 1080p para publicar, 720p para enviar ao cliente).
9. Verifica se a aplicação acrescentou uma marca de água no fim e se o cliente aceita.

**Gravar com o telemóvel**
1. Limpa a lente.
2. Ativa a grelha da câmara nas definições, se existir, para alinhar o horizonte.
3. Toca no ecrã sobre o produto para focar antes de gravar.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações fictícias e ilustrativas.`,
  },
  {
    slug: 'comunidade-vendas-e-reputacao',
    title: 'Comunidade, vendas e reputação',
    hook: '«Preço?» Três clientes perguntam. Um recebe resposta dois dias depois. Os outros já compraram noutro lado. Hoje vais aprender a transformar mensagens em encomendas, e a proteger a reputação do teu cliente.',
    competency: 'Transformar conversas em vendas e gerir crises',
    objectives: [
      'Responder a comentários e mensagens no tom certo e a tempo',
      'Conduzir uma conversa da primeira pergunta à encomenda, com uma chamada à ação clara',
      'Responder às objeções com honestidade e sem pressão',
      'Organizar e seguir os contactos com etiquetas e uma tabela de seguimento',
      'Gerir uma crise com a escala em 3 níveis e saber quando chamar o cliente',
    ],
    process: 'Mensagem recebida → Resposta rápida e personalizada → Oferta → Objeção → Encomenda → Etiqueta → Seguimento → Fidelização',
    deliverable: 'Sistema de gestão de contactos',
    sequences: [
      { title: '6.1 Responder: tom, tempo, respostas-modelo', description: 'As três mensagens «Preço?» da Mana Teresa. O Elísio define um tempo de resposta, um tom e as primeiras respostas-modelo. Caso complementar: o restaurante Sabores do Kwanza.', durationSec: 150 },
      { title: '6.2 Da mensagem à venda', description: 'Chamada à ação, oferta, objeções, seguimento. Momento CRIA: dar à IA 5 objeções reais («está caro», «vou pensar») e construir respostas honestas, sem pressão.', durationSec: 240 },
      { title: '6.3 Organizar os contactos', description: 'No ecrã: usar etiquetas no WhatsApp Business para seguir uma encomenda. A tabela de seguimento, sem expor os dados dos compradores. Caso complementar: a empresa Frio Certo e os pedidos de orçamento.', durationSec: 180 },
      { title: '6.4 Reputação e crise', description: 'Um comentário negativo, uma acusação pública, uma conta falsa: a escala em 3 níveis, quando chamar o cliente, como moderar. Missão: o teu sistema de gestão de contactos.', durationSec: 150 },
    ],
    summary: `### Responder: tom e tempo
Nas redes, a venda perde-se mais vezes por silêncio do que por preço.
- **Tempo**: combina com o dono um prazo de resposta (por exemplo, menos de 2 horas no horário de funcionamento). Fora do horário, a mensagem de ausência diz quando vais responder.
- **Tom**: o da ficha de tom de voz. Cumprimenta, usa o nome que a pessoa deu, responde à pergunta antes de qualquer outra coisa.
- **Respostas-modelo**: textos prontos para as perguntas frequentes (preço, entrega, pagamento, prazos, horário). Personaliza sempre a primeira linha.

> «Preço?» merece um preço, não «chama no privado». Se o preço depende do pedido, dá um intervalo e faz uma pergunta.

### Da mensagem à venda
Uma conversa que vende tem 5 passos:
1. **Responder** à pergunta, com o preço ou a informação pedida.
2. **Perguntar** o que falta para ajudar: data, quantidade, zona.
3. **Propor** uma opção concreta (ou duas, não dez).
4. **Facilitar**: como pagar, como receber, até quando encomendar.
5. **Seguir**: se a pessoa não responde, uma única mensagem de seguimento, simpática, um ou dois dias depois.

### As objeções
Uma objeção é uma dúvida, não um «não». Responde com honestidade:
- **«Está caro»**: explica o que está incluído, propõe um tamanho ou uma opção mais pequena. Nunca inventes um desconto que o dono não autorizou.
- **«Vou pensar»**: «Claro. Quer que lhe envie as fotos para mostrar em casa? A encomenda para sábado fecha na quinta.» E depois esperas.
- **«Não conheço a loja»**: mostra provas reais (opiniões, fotos de clientes autorizadas), a morada, a forma de pagamento.
- **«Entregam na minha zona?»**: responde com a verdade, mesmo que seja não, e propõe uma alternativa se houver.

Nada de pressão («só hoje!», quando não é verdade), nada de promessas que o negócio não pode cumprir.

### Organizar os contactos
- **Etiquetas no WhatsApp Business**: «Novo», «Orçamento enviado», «Encomenda», «Pago», «Entregue», «Voltar a contactar».
- **Tabela de seguimento** (Google Sheets ou caderno): data, primeiro nome ou número de cliente, canal, pedido, estado, próxima ação, data da próxima ação.
- **Dados pessoais**: só o necessário para entregar. A tabela fica numa pasta partilhada só com o dono. Nunca partilhes moradas ou telefones de compradores fora do negócio, nem os uses para outra coisa.

### Reputação e crise: a escala em 3 níveis

| Nível | Exemplo | O que fazer | Quem decide |
|---|---|---|---|
| 1. Incómodo | Comentário negativo isolado, pergunta irritada | Responder em público com calma, propor continuar em privado | O gestor, com respostas-modelo aprovadas |
| 2. Problema | Cliente com razão (atraso, erro), várias queixas iguais | Avisar o dono no mesmo dia, combinar a resposta e a solução | O dono, com o gestor |
| 3. Crise | Acusação grave, saúde, dados expostos, conta pirateada | Parar as publicações programadas, avisar o dono de imediato, não apagar nada, responder só com a mensagem aprovada | O dono |

Regras: nunca discutir em público, nunca apagar uma crítica legítima, nunca responder a quente. Apagar ou ocultar é só para insultos, spam, burlas e dados pessoais expostos.

### Moderação
Combina com o dono as regras da página: o que é ocultado (insultos, spam, ligações suspeitas, dados pessoais), o que é respondido, o que é escalado. Verifica os comentários todos os dias.

### Ética
- Nada de opiniões falsas: não escreves avaliações em nome de clientes nem pedes a amigos que o façam.
- Nada de promessas que o negócio não pode cumprir (prazos, resultados, stock).
- Os dados dos compradores são protegidos e servem só para a encomenda.

### Momento CRIA
Dá à IA o contexto do negócio e 5 objeções reais ouvidas na loja ou nas mensagens. Pede respostas honestas, curtas e sem pressão. Verifica cada facto (preço, prazo, zona de entrega) com o dono antes de guardar como resposta-modelo.

### Passo a passo no telemóvel
**Seguir uma encomenda com etiquetas no WhatsApp Business**
1. Quando chega uma mensagem nova, mantém o dedo na conversa e aplica a etiqueta «Novo».
2. Quando envias o orçamento, muda para «Orçamento enviado».
3. Quando o cliente confirma, aplica «Encomenda»; depois «Pago» e «Entregue».
4. Para ver todas as conversas com a mesma etiqueta, usa o filtro de etiquetas na lista de conversas ou nas ferramentas para empresas.
5. Todas as manhãs, abre a etiqueta «Voltar a contactar» e faz o seguimento combinado.

**Usar uma resposta rápida**
1. Na conversa, escreve «/» e escolhe a resposta.
2. Personaliza a primeira linha antes de enviar.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações fictícias e ilustrativas.`,
  },
  {
    slug: 'analise-publicidade-e-otimizacao',
    title: 'Análise, publicidade e otimização',
    hook: 'Os gostos subiram, as vendas não. O que é que os números dizem mesmo? Hoje vais aprender a ler as estatísticas, a testar uma coisa de cada vez e a preparar uma campanha paga, sem gastar um kwanza.',
    competency: 'Medir, testar e simular uma campanha paga',
    objectives: [
      'Escolher 4 indicadores ligados ao objetivo de negócio',
      'Ler as estatísticas de uma publicação e de uma página e tirar conclusões',
      'Testar uma variável de cada vez e comparar com honestidade',
      'Preparar uma campanha paga simulada: objetivo, público, orçamento, duração',
      'Escrever um relatório mensal de uma página com recomendações',
    ],
    process: 'Objetivo → 4 indicadores → Recolha dos números → Hipóteses → Verificação → Teste → Campanha simulada → Relatório mensal',
    deliverable: 'Relatório mensal',
    sequences: [
      { title: '7.1 As métricas que importam', description: 'Alcance, interações, mensagens, vendas declaradas. O Elísio mostra porque os gostos da Mana Teresa subiram sem que as encomendas acompanhassem.', durationSec: 150 },
      { title: '7.2 Ler as estatísticas e tirar conclusões', description: 'No ecrã: onde encontrar as estatísticas de uma publicação e de uma página. Momento CRIA: dar à IA o quadro de estatísticas fictícias da pastelaria, pedir 3 hipóteses e verificar cada uma com os números.', durationSec: 240 },
      { title: '7.3 Testar e otimizar', description: 'Uma variável de cada vez: o gancho, a hora, o formato, a chamada à ação. Como comparar dois conteúdos sem tirar conclusões apressadas.', durationSec: 150 },
      { title: '7.4 Publicidade paga em simulação', description: 'Objetivo, público, orçamento, duração: preparar uma campanha até ao passo antes do pagamento, ou com dados fornecidos. Nenhum jovem gasta dinheiro. Missão: o teu relatório mensal.', durationSec: 180 },
    ],
    summary: `### As métricas que importam
Os números das redes dividem-se em dois grupos: os que fazem bem ao ego e os que ajudam a decidir. Para um pequeno negócio, escolhe 4 indicadores ligados ao objetivo:

| Indicador | O que mede | Etapa do percurso comercial |
|---|---|---|
| Alcance | Quantas contas diferentes viram o conteúdo | Visibilidade |
| Interações | Gostos, comentários, partilhas, guardados | Interesse e confiança |
| Mensagens | Conversas iniciadas por potenciais clientes | Contacto |
| Vendas declaradas | Encomendas que o dono diz terem vindo das redes | Venda |

As **vendas declaradas** são as que o dono regista quando o cliente diz «vi no Instagram» ou quando a encomenda chega por uma mensagem vinda de uma publicação. Combina com o dono como as registar desde o primeiro dia: sem esse registo, não consegues provar o teu trabalho.

### Taxas simples
- **Taxa de interação** = interações ÷ alcance × 100.
- **Taxa de conversão das mensagens** = encomendas ÷ mensagens × 100.

Exemplo com valores fictícios: 4 000 de alcance e 200 interações dão 5 % de interação; 50 mensagens e 10 encomendas dão 20 % de conversão. Uma taxa sozinha não diz nada: compara-a com o mês anterior do mesmo negócio, não com outras contas.

### Ler as estatísticas e tirar conclusões
1. Recolhe os números do mês numa tabela (Google Sheets ou papel).
2. Compara com o mês anterior: o que subiu, o que desceu?
3. Procura as 3 melhores e as 3 piores publicações pelo indicador que importa (mensagens, não gostos).
4. Escreve **hipóteses**: «As publicações com preço trazem mais mensagens do que as sem preço.»
5. **Verifica** cada hipótese com os números. Se os números não a confirmam, abandona-a.

> Correlação não é causa. Se as vendas subiram no mês do Natal, talvez não tenha sido o teu Reel.

### Testar e otimizar
Muda **uma só variável de cada vez**: o gancho, a hora, o formato, a chamada à ação ou a foto de capa. Mantém o resto igual. Testa durante pelo menos 2 semanas e compara com prudência: com poucos números, uma diferença pequena pode ser acaso. Regista cada teste: hipótese, o que mudaste, resultado, decisão.

### Publicidade paga em simulação
> Regra do percurso: nenhum jovem gasta dinheiro. A campanha é preparada até ao passo antes do pagamento, ou feita com os dados fornecidos.

Uma campanha tem 4 decisões:
- **Objetivo**: mensagens, visitas ao perfil, alcance local? Escolhe o que serve o objetivo de negócio.
- **Público**: zona geográfica, idade aproximada, interesses ligados ao produto. Nem demasiado largo, nem demasiado estreito.
- **Orçamento**: um valor total que o dono aceita perder sem dificuldade se não resultar.
- **Duração**: tempo suficiente para ter dados, curto o bastante para corrigir.

Escreve também o que vais medir e quando decides parar ou continuar. Na vida real, a campanha é paga pelo cliente, com o cartão ou a conta do cliente, depois de aprovar por escrito o orçamento e o anúncio. Tu nunca adiantas dinheiro.

### O relatório mensal de uma página
1. **Objetivo do mês** e resultado (atingido, parcialmente, não atingido).
2. **Os 4 indicadores**: este mês, mês anterior, variação.
3. **O que funcionou** e **o que não funcionou**, com 1 exemplo cada.
4. **O que aprendemos** (hipóteses verificadas).
5. **O que propomos para o mês seguinte**: 3 ações e 1 teste.

Escreve para o dono, não para outro gestor: frases curtas, sem siglas, números arredondados. Usa o modelo «Relatório mensal» do teu Kit.

### Momento CRIA
Dá à IA o quadro de estatísticas fictícias da Doces da Mana Teresa (ficha de caso). Pede 3 hipóteses que expliquem porque os gostos subiram e as encomendas não. Para cada uma, verifica tu mesmo nos números se se confirma. A IA calcula mal com frequência: refaz as contas.

### Passo a passo no telemóvel
**Estatísticas de uma publicação no Instagram**
1. A conta tem de ser profissional (módulo 3).
2. Abre a publicação e toca na opção de ver estatísticas por baixo da imagem.
3. Anota o alcance, as interações, as partilhas, os guardados e, se aparecer, as visitas ao perfil.

**Estatísticas da conta ou da página**
1. No Instagram, abre o painel profissional a partir do perfil.
2. No Meta Business Suite, abre a secção de estatísticas e escolhe o período (últimos 28 ou 30 dias).
3. No TikTok, as estatísticas aparecem nas ferramentas do criador ou da empresa, a partir do perfil.
4. Copia os números para a tua tabela no mesmo dia de cada mês.

**Preparar uma campanha sem pagar**
1. Usa o modelo de campanha simulada do teu Kit, em papel ou no Google Sheets.
2. Se o cliente te pedir para preparar o anúncio na plataforma, para no ecrã do pagamento e envia-lhe uma captura para aprovação. É ele que confirma e paga.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'cria-e-vende-o-teu-servico',
    title: 'Cria e vende o teu serviço',
    hook: 'O primeiro cliente não aparece; vai-se buscá-lo, com uma oferta clara e um preço que se consegue explicar. Hoje vais construir as tuas ofertas, calcular o teu preço e preparar a tua primeira proposta.',
    competency: 'Construir ofertas, prospetar, contratualizar e gerir vários clientes',
    objectives: [
      'Construir 3 ofertas claras com o que está incluído e o que não está',
      'Calcular o preço mensal com a calculadora ABT (margem sobre o preço)',
      'Prospetar com uma mensagem de primeiro contacto pessoal e apresentar uma proposta de uma página',
      'Formalizar o serviço num acordo simples: serviço incluído, preço, duração, pagamento',
      'Organizar o trabalho para 3 a 10 clientes com uma semana-tipo e uma pasta por cliente',
    ],
    process: '3 ofertas → Cálculo do preço → Lista de prospetos → Primeiro contacto → Proposta → Acordo → Portefólio → Gestão de clientes',
    deliverable: 'Dossiê comercial',
    sequences: [
      { title: '8.1 As 3 ofertas', description: 'Presença, Crescimento, Performance: o que inclui cada oferta e para que negócio serve. O Elísio prepara as suas próprias ofertas.', durationSec: 150 },
      { title: '8.2 Calcular o preço com a calculadora', description: 'Horas, valor por hora, custos, margem sobre o preço: a mesma fórmula do módulo 7 do IA no Dia a Dia, aplicada a um cliente de redes sociais.', durationSec: 180 },
      { title: '8.3 Prospetar e apresentar a proposta', description: 'Encontrar prospetos, escrever a primeira mensagem, apresentar uma proposta de uma página. Momento CRIA: personalizar uma proposta e uma mensagem de primeiro contacto para 2 negócios diferentes.', durationSec: 240 },
      { title: '8.4 O acordo, o portefólio e a gestão de 3 a 10 clientes', description: 'O acordo de serviço simples, o portefólio profissional e a semana-tipo de um gestor com vários clientes. Missão: o teu dossiê comercial.', durationSec: 150 },
    ],
    summary: `### As 3 ofertas
Um cliente compra mais facilmente quando pode escolher entre poucas opções claras. Exemplos pedagógicos, sem preços de mercado:

| Oferta | Para quem | O que inclui |
|---|---|---|
| Presença | Negócio que está a começar | 1 rede, 8 publicações por mês, calendário, perfil otimizado |
| Crescimento | Negócio que já vende e quer mais contactos | 2 redes, 12 publicações, 4 vídeos, gestão de mensagens, relatório mensal |
| Performance | Negócio com orçamento para publicidade | 3 redes, 20 publicações, 8 vídeos, campanhas, análise |

Para cada oferta, escreve também **o que não está incluído** (fotografia profissional, orçamento de publicidade, atendimento fora do horário…). Evita mal-entendidos.

### Calcular o preço
Usa a calculadora de preços ABT no portal. A fórmula é a da margem sobre o preço, a mesma do módulo 7 do IA no Dia a Dia:

**Preço = (horas × valor por hora + custos) ÷ (1 − margem)**

| Hipótese (valores fictícios) | Valor |
|---|---|
| Horas por cliente e por mês | 20 h |
| Valor por hora | 3 000 Kz |
| Custos por cliente (dados, transporte) | 15 000 Kz |
| Margem sobre o preço | 25 % |
| Preço mensal calculado | (20 × 3 000 + 15 000) ÷ 0,75 = 100 000 Kz |
| Com 3 clientes | 300 000 Kz por 60 h de trabalho |

Simulação indicativa, sem impostos nem encargos, que não garante clientes nem rendimentos. Os valores são fictícios e não são preços de mercado.

Conta as horas com honestidade: reuniões, produção, respostas, relatório, deslocações. Se o cliente acha caro, reduz o que está incluído, não o teu valor por hora.

### Prospetar
1. **Lista de 10 prospetos**: negócios do teu bairro ou da tua rede com uma presença fraca mas um bom produto. Usa a grelha do módulo 1 para escolher.
2. **Primeiro contacto**: uma mensagem curta e pessoal, com uma observação concreta sobre o negócio e um pedido simples (15 minutos de conversa). Nada de mensagens copiadas para 50 pessoas.
3. **Amostra**: podes oferecer uma mini-auditoria gratuita de uma página. Não ofereças um mês de trabalho grátis.
4. **Seguimento**: uma mensagem de seguimento uma semana depois, e para por aí.

Exemplo de primeiro contacto: «Boa tarde, Sr. Kiala. Vi as suas fotos de casamento no Instagram, a luz é muito bonita. Reparei que a bio não diz como marcar uma sessão. Faço gestão de redes para pequenos negócios. Posso enviar-lhe 3 sugestões gratuitas numa página?»

### A proposta de uma página
Contexto do negócio (o que viste) · objetivo proposto · oferta recomendada e o que inclui · preço, duração e forma de pagamento · próximos passos · validade da proposta. Sem promessas de seguidores, de vendas ou de viralidade.

### O acordo de serviço
Um resumo simples, assinado ou aceite por escrito (uma mensagem basta para começar):
- Serviço incluído e não incluído.
- Preço e forma de pagamento (por exemplo, metade no início do mês).
- Duração e aviso para terminar.
- Acessos: colaborador, nunca a palavra-passe; entrega dos acessos no fim.
- Aprovação: nada é publicado sem aprovação do cliente.

### O portefólio profissional
Uma página de apresentação: quem és, o que fazes, as tuas 3 ofertas, 2 ou 3 casos (projeto final, casos fictícios identificados como tal, clientes reais com autorização), como te contactar. Nunca mostres números ou conteúdos de um cliente sem a autorização dele.

### Gerir 3 a 10 clientes
- **Uma pasta por cliente** (Google Drive): briefing, estratégia, calendário, visuais, aprovações, relatórios.
- **Produção em lote**: um dia por semana para produzir para todos.
- **Circuito de aprovação** com prazo fixo.
- **Respostas rápidas** e respostas-modelo por cliente.
- **Vigilância da concorrência**: 15 minutos por mês por cliente.
- **Relatórios reutilizáveis**: o mesmo modelo, números novos.
- **Semana-tipo**: segunda planear, terça e quarta produzir, quinta enviar para aprovação, sexta relatórios e prospeção; mensagens todos os dias.

### Momento CRIA
Dá à IA a tua proposta-tipo e as notas sobre 2 negócios diferentes (por exemplo, um salão e uma empresa de serviços). Pede uma versão personalizada da proposta e da mensagem de primeiro contacto para cada um. Verifica que nada foi inventado sobre os negócios.

### Passo a passo no telemóvel
**Fazer a tua calculadora no Google Sheets**
1. Cria uma folha nova. Na coluna A escreve: Horas, Valor por hora, Custos, Margem, Preço.
2. Na coluna B introduz os valores: 20, 3000, 15000 e 25 %.
3. Na célula B5 escreve a fórmula =(B1*B2+B3)/(1-B4).
4. Confirma o resultado com a calculadora do portal e muda uma hipótese de cada vez.

**Organizar uma pasta por cliente no Google Drive**
1. Cria uma pasta com o nome do cliente e subpastas: 01 Briefing, 02 Estratégia, 03 Conteúdos, 04 Aprovações, 05 Relatórios.
2. Partilha a pasta com o cliente, escolhendo se ele pode ver, comentar ou editar.
3. Não guardes nesta pasta palavras-passe nem dados dos compradores.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos. Nenhum rendimento é prometido.`,
  },
];

// Títulos genéricos das 4 sequências (mesmo papel que SEQUENCE_TITLES do IA no Dia a Dia);
// os títulos específicos estão em REDES_MODULES[i].sequences.
export const REDES_SEQUENCE_TITLES = ['O caso', 'A ideia-chave', 'Demonstração e Momento CRIA', 'A tua missão'];
