// Percurso Design e Conteúdo — conteúdos da arquitetura pedagógica v2 (nível iniciante)
// Formadora virtual: Gabriela. Textos em português, a reler por um locutor angolano antes da publicação.
// Todos os negócios, pessoas e valores são fictícios. Os passos descritos devem ser
// confirmados num telemóvel Android de gama baixa antes da publicação.
export const DESIGN_MODULES = [
  {
    slug: 'olhar-criativo-e-direcao-artistica',
    title: 'Olhar criativo e direção artística',
    hook: 'Dois bolos iguais, duas imagens diferentes. Um parece caseiro, o outro parece de uma pastelaria cara. A diferença não é o bolo. Hoje vais aprender a ver o que separa uma criação amadora de uma criação profissional, e a explicar porquê.',
    competency: 'Analisar uma peça, construir um moodboard e um briefing criativo',
    objectives: [
      'Reconhecer as 5 regras de base de qualquer peça visual: hierarquia, contraste, alinhamento, proximidade e espaço negativo',
      'Analisar uma peça em 4 passos e justificar a crítica com as regras, sem ficar pelo «gosto» ou «não gosto»',
      'Explicar como a imagem muda o valor que o cliente dá a um produto',
      'Construir um moodboard de 9 referências com licença conhecida e justificar as escolhas',
      'Escrever um briefing criativo completo antes de criar qualquer peça',
    ],
    process: 'Observar → Aplicar as 5 regras → Ligar ao objetivo → Procurar referências → Moodboard → Briefing criativo',
    deliverable: 'Dossiê de direção artística',
    sequences: [
      { title: '1.1 Porque umas criações parecem profissionais e outras não', description: 'A Gabriela mostra duas fotografias do mesmo bolo da Doces da Mana Teresa: uma parece caseira, a outra parece de uma pastelaria cara. Explica o que é a direção artística e como a imagem muda o preço que o cliente acha justo.', durationSec: 150 },
      { title: '1.2 As regras que se veem em todo o lado', description: 'Hierarquia, contraste, alinhamento, proximidade e espaço negativo, mostrados num telemóvel genérico com comparações antes/depois de cartazes e publicações fictícias. A Gabriela analisa uma peça em 4 passos.', durationSec: 180 },
      { title: '1.3 Referências e moodboard', description: 'Quatro universos visuais: luxo, juventude, tecnologia e identidade cultural africana contemporânea. Caso complementar: o moodboard do Salão Bela Trança. Momento CRIA: a Gabriela pede à IA três direções de universo visual e escolhe uma, justificando com as regras.', durationSec: 240 },
      { title: '1.4 O briefing criativo', description: 'As perguntas a fazer ao cliente antes de criar: marca, público, objetivo, peça, formato, destino, obrigatório e proibido. A Gabriela preenche o briefing da Mana Teresa. Missão: o teu dossiê de direção artística.', durationSec: 150 },
    ],
    summary: `### Porque umas criações parecem profissionais
Dois bolos iguais, duas fotografias diferentes. A diferença está nas escolhas: a luz, o fundo, o enquadramento, as cores, o espaço à volta. Um criador não «faz bonito»: decide, e sabe explicar porquê.

Chama-se **direção artística** a esse trabalho: imaginar o universo visual de uma marca (cores, luz, ambiente, letras, estilo das fotografias) e garantir que todas as peças lhe obedecem. A imagem muda o **valor percebido**, o preço que o cliente acha justo antes de provar: uma fotografia escura faz um bom bolo parecer barato.

### As 5 regras que se veem em todo o lado
| Regra | O que quer dizer | A pergunta a fazer |
|---|---|---|
| Hierarquia | O mais importante vê-se primeiro: maior, mais forte, mais isolado | O que vejo em primeiro, em segundo, em terceiro? |
| Contraste | Diferença clara entre claro e escuro, grande e pequeno | O texto lê-se num ecrã pequeno, ao sol? |
| Alinhamento | Os elementos seguem linhas invisíveis | Os textos começam todos na mesma linha? |
| Proximidade | O que vai junto fica junto | O preço está perto do produto certo? |
| Espaço negativo | O espaço vazio à volta dos elementos | A peça respira ou está apertada? |

### Analisar uma peça em 4 passos
1. **Descreve sem julgar**: o que vês e em que ordem o teu olho passa.
2. **Aplica as 5 regras**: para cada uma, funciona ou não, e porquê.
3. **Liga ao objetivo**: a peça serve o que a marca quer vender, e a quem?
4. **Propõe uma melhoria concreta** que se possa fazer já.

«Não gosto» não é uma crítica. «O preço perde-se porque tem o mesmo tamanho que o resto do texto» é.

### Referências e moodboard
Uma **referência** é uma imagem que mostra uma ideia: uma luz, uma cor, um ambiente, um tipo de letra. Um **moodboard** (painel de ambiente) junta 9 referências numa só página para mostrar a direção antes de criar. Quatro universos para treinar o olhar:
- **Luxo**: muito espaço vazio, poucas cores, letra fina, luz suave.
- **Juventude**: cores vivas, movimento, texto grande, ângulos ousados.
- **Tecnologia**: linhas limpas, azuis e cinzentos, ecrãs, formas geométricas.
- **Identidade cultural africana contemporânea**: padrões, tecidos, cores da terra e cores vivas, pessoas e lugares de hoje, sem cair no cliché nem copiar o trabalho de um artista.

As referências servem para inspirar, não para copiar. Anota a origem de cada imagem (autor, ligação). O moodboard é um documento de trabalho entre ti e o cliente: não o publicas como se fosse teu.

### O briefing criativo
É o resumo escrito do pedido, aprovado pelo cliente antes de começares: marca, público, objetivo, peça, formato e destino (ecrã ou impressão), mensagem principal, obrigatório, proibido, prazo e orçamento. Sem briefing, o cliente pede revisões sem fim. Usa o modelo «Briefing criativo» do Creative Kit.

### Momento CRIA — Criação Visual
| Letra | O que dizer à IA |
|---|---|
| C — Contexto | Marca, produto, público, objetivo comercial, referências |
| R — Resultado | Cartaz, fotografia, publicidade, ilustração; formato e destino |
| I — Instruções | Sujeito, composição, luz, cores, ângulo, ambiente, texturas, o que deve ser preservado |
| A — Avaliar e Ajustar | Fidelidade ao produto real, defeitos, correções, nova versão |

Dá à IA o briefing da Mana Teresa e pede três direções de universo visual diferentes, cada uma com 5 palavras, 3 cores e um tipo de fotografia. Escolhe uma e justifica com o briefing e com as 5 regras. A decisão é tua, não da IA.

### Direitos e ética
- Uma imagem visível na internet não é livre. Numa peça final, usa as tuas fotografias ou imagens com licença livre.
- Nunca copies o nome, o logótipo ou o estilo reconhecível de outra marca.

### Passo a passo no telemóvel
**Montar um moodboard de 9 referências no Canva**
1. Abre o Canva e cria um design quadrado ou em formato A4.
2. Procura nos elementos uma grelha de 3 × 3 e insere-a na página.
3. Arrasta para cada quadrado uma referência: fotografias tuas ou imagens da biblioteca com licença indicada.
4. Por baixo da grelha, junta 3 a 5 quadrados de cor e escreve o nome de 2 fontes.
5. Escreve 3 palavras que resumem o universo (por exemplo: «caseiro, quente, festivo»).
6. Exporta em PNG para partilhar ou em PDF para apresentar.

Para poupar dados, guarda as ligações das referências numa nota em vez de descarregar dezenas de imagens.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'identidade-visual-e-branding',
    title: 'Identidade visual e branding',
    hook: 'A Mana Teresa usa cinco cores e três letras diferentes. Ninguém reconhece as publicações dela. Hoje vais aprender a construir uma identidade simples e coerente, que se reconhece num segundo.',
    competency: 'Criar a identidade simples e coerente de uma marca',
    objectives: [
      'Definir o posicionamento e a personalidade de uma marca em poucas palavras',
      'Construir uma paleta de 3 a 5 cores coerente e com contraste suficiente para ser lida',
      'Associar duas fontes de licença livre, uma para os títulos e outra para o texto',
      'Criar um logótipo simples, legível em pequeno, em 3 versões',
      'Resumir tudo num mini guia de marca que outra pessoa consiga seguir',
    ],
    process: 'Posicionamento → Personalidade → Paleta → Contraste → Fontes → Logótipo → Mini guia de marca',
    deliverable: 'Mini guia de marca',
    sequences: [
      { title: '2.1 Posicionamento e personalidade', description: 'A Gabriela mostra as publicações da Mana Teresa, cada uma com cores e letras diferentes. Explica o que é uma marca, o posicionamento numa frase e a personalidade em 3 palavras.', durationSec: 150 },
      { title: '2.2 Teoria da cor e contraste', description: 'Cor principal, secundária e de destaque, a regra 60-30-10 e o contraste entre o texto e o fundo. Caso complementar: a identidade sóbria da Frio Certo para clientes empresariais. Momento CRIA: gerar paletas a partir do moodboard e verificar o contraste à mão.', durationSec: 240 },
      { title: '2.3 Tipografia e logótipo simples', description: 'As famílias de letra, como associar duas fontes de licença livre e como desenhar um logótipo simples no Canva sem copiar ninguém. Comparação antes/depois de três logótipos fictícios.', durationSec: 180 },
      { title: '2.4 O mini guia de marca e a coerência', description: 'Reunir posicionamento, paleta, fontes, logótipo e exemplos de uso numa página. A Gabriela aplica o guia a três publicações da Mana Teresa. Missão: o teu mini guia de marca.', durationSec: 150 },
    ],
    summary: `### O que é uma marca
Uma marca não é só um logótipo. É a ideia que as pessoas guardam de um negócio: o que vende, para quem, com que estilo. A **identidade visual** é a parte que se vê: logótipo, cores, letras, estilo das fotografias. Quando cada publicação usa cores e letras diferentes, como as da Mana Teresa, a marca nunca fica na memória.

### Posicionamento e personalidade
O **posicionamento** diz o lugar da marca na cabeça do cliente, numa frase:
Para [público], [marca] é [o quê] que [diferença].
Exemplo fictício: «Para as famílias de Viana, a Doces da Mana Teresa é a pastelaria de festa com sabor de casa, entregue no dia.»

A **personalidade** resume-se em 3 palavras que guiam todas as escolhas visuais. «Caseira, calorosa, festiva» pede cores quentes e letras redondas. «Fiável, técnica, rápida», como na Frio Certo, pede azuis, cinzentos e letras direitas e sóbrias.

### Teoria da cor e contraste
Uma paleta simples tem 3 a 5 cores:
- **Cor principal**: a que se associa à marca.
- **Cor secundária**: acompanha a principal.
- **Cor de destaque**: só para o que deve saltar à vista (preço, botão, chamada à ação).
- **Duas cores neutras**: um claro e um escuro para fundos e textos.

A **regra 60-30-10** ajuda a equilibrar: cerca de 60 % de cor dominante, 30 % de secundária, 10 % de destaque. É um ponto de partida, não uma lei.

Cada cor tem um **código hexadecimal**, um # seguido de 6 letras ou números (por exemplo #7A3E2B). É esse código que garante que a mesma cor aparece em todas as peças.

O **contraste** é a diferença de luminosidade entre o texto e o fundo. Texto amarelo sobre branco não se lê, sobretudo ao sol. Os verificadores de contraste gratuitos dão uma razão: para texto pequeno, procura pelo menos 4,5 para 1; para títulos grandes, pelo menos 3 para 1.

### Tipografia
| Família | Aspeto | Transmite |
|---|---|---|
| Com serifa | Pequenos «pés» nas letras | Tradição, elegância |
| Sem serifa | Letras limpas, sem pés | Modernidade, clareza |
| Manuscrita | Parece escrita à mão | Proximidade, festa; só para palavras curtas |

Usa no máximo duas fontes: uma para os títulos, outra para o texto. Escolhe-as em bibliotecas de licença livre e confirma que a licença permite uso comercial.

### O logótipo simples
Um bom logótipo de iniciante é simples: o nome numa fonte bem escolhida, eventualmente com um pequeno símbolo. Testa-o assim: lê-se do tamanho de uma unha? Funciona a uma só cor? Prepara 3 versões:
1. **Principal**, a cores.
2. **Compacta**, só o símbolo ou as iniciais, para a foto de perfil.
3. **Monocromática**, preta ou branca, para fundos escuros, carimbos e impressão barata.

Nunca copies o nome, o logótipo ou o estilo reconhecível de outra marca, nem uses um ícone sem licença. Um logótipo copiado pode obrigar o cliente a mudar tudo.

### O mini guia de marca
Uma ou duas páginas que qualquer pessoa consegue seguir: posicionamento, personalidade, paleta com os códigos, as duas fontes, as 3 versões do logótipo, o que fazer e o que não fazer, e 2 exemplos de uso. Usa o modelo «Guia de marca» do Creative Kit.

### Momento CRIA
Descreve à IA o teu moodboard e a personalidade da marca e pede 3 paletas de 5 cores com os códigos hexadecimais. Depois verifica tu o contraste de cada par texto/fundo num verificador gratuito. A IA erra muitas vezes nos contrastes: a verificação é tua.

### Passo a passo no telemóvel
**Guardar a paleta e as fontes da marca no Canva**
1. Cria um design em branco e chama-lhe «Guia — nome da marca».
2. Desenha 5 quadrados e toca em cada um para mudar a cor: escreve o código hexadecimal no campo de cor.
3. Escreve por baixo de cada quadrado o seu código e o seu papel (principal, secundária, destaque, neutras).
4. Escreve um título e um parágrafo com as duas fontes escolhidas.
5. Se a tua versão gratuita não guardar um kit de marca, duplica esta página no início de cada novo design.

**Verificar o contraste**
1. Abre um verificador de contraste gratuito no navegador.
2. Cola o código da cor do texto e o da cor do fundo e lê a razão indicada.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'design-grafico-profissional',
    title: 'Design gráfico profissional',
    hook: 'O cliente pediu o logótipo para imprimir numa lona. Recebeu uma captura de ecrã. A lona saiu desfocada. Hoje vais aprender a compor peças legíveis e a entregar sempre o ficheiro certo para o sítio certo.',
    competency: 'Compor peças legíveis e entregar os ficheiros certos',
    objectives: [
      'Compor uma peça com grelha, margens e espaço negativo',
      'Criar um cartaz, um menu ou catálogo simples e uma publicação com a mesma identidade',
      'Recortar um produto do fundo e integrá-lo sem alterar o que ele é',
      'Escolher o formato certo: JPG, PNG, PDF, SVG, com ou sem transparência',
      'Preparar uma peça para impressão: resolução, margens de segurança e sangria',
    ],
    process: 'Briefing → Formato e destino → Grelha e margens → Hierarquia → Imagem → Texto → Verificação → Exportação',
    deliverable: 'Coleção gráfica',
    sequences: [
      { title: '3.1 Grelha e composição', description: 'A Gabriela mostra a lona desfocada e começa pelo princípio: margens, colunas, regra dos terços e espaço negativo, com comparações antes/depois num telemóvel genérico.', durationSec: 150 },
      { title: '3.2 Cartaz, menu e publicação', description: 'A ordem de leitura de um cartaz, a organização de um menu com preços alinhados e a adaptação a uma publicação. Caso complementar: o menu do Sabores do Kwanza. Momento CRIA: escrever e testar os textos curtos de cada peça.', durationSec: 240 },
      { title: '3.3 Recortar e integrar um produto', description: 'Fotografar para recortar melhor, remover o fundo, acrescentar uma sombra suave e montar um catálogo simples para a Pano e Estilo, sem mudar o produto real.', durationSec: 150 },
      { title: '3.4 Formatos de ficheiro, ecrã e impressão', description: 'JPG, PNG, PDF, SVG, transparência, resolução e sangria explicados com exemplos. A Gabriela prepara a lona outra vez, desta vez bem. Missão: a tua coleção gráfica.', durationSec: 150 },
    ],
    summary: `### Grelha e composição
Uma peça profissional parece simples porque está organizada. Três ferramentas:
- **Margens**: uma faixa vazia à volta da peça onde não pões texto. Numa publicação de 1080 px, deixa pelo menos 60 a 80 px de cada lado.
- **Grelha**: colunas invisíveis que alinham os elementos. Para começar, 2 ou 3 colunas chegam.
- **Regra dos terços**: divide a peça em 3 × 3 e põe o elemento principal num dos cruzamentos.

O **espaço negativo** não é espaço perdido: é o que deixa o olho descansar e faz o importante sobressair.

### Cartaz, menu e publicação
Um cartaz lê-se em 3 segundos, de longe. Ordem de leitura:
1. **Título** curto (o quê).
2. **Imagem** forte (o produto ou a situação).
3. **Informação** essencial (quando, onde, preço).
4. **Chamada à ação** (como encomendar ou participar) e logótipo.

Um menu organiza-se por categorias, com os nomes à esquerda e os preços alinhados à direita, na mesma coluna. Um catálogo de uma página mostra 4 a 6 produtos com o mesmo fundo, o mesmo tamanho e a mesma informação. Uma publicação retoma a identidade do cartaz, mas com menos texto: no telemóvel, ninguém lê um parágrafo numa imagem.

### Recortar e integrar um produto
**Recortar** é separar o produto do fundo para o colocar noutro fundo. Para recortar bem:
- Fotografa o produto sobre um fundo liso e diferente da cor do produto.
- Usa uma ferramenta gratuita de remoção de fundo: alguns editores de fotos e assistentes de IA fazem-no. No Canva, esta função pode estar reservada à versão paga.
- Verifica os contornos (cabelos de um tecido, bordas de um bolo) e corrige com a borracha.
- Acrescenta uma sombra suave por baixo, para o produto não parecer a flutuar.

O produto recortado tem de continuar igual ao real: mesma cor, mesma forma, mesmo tamanho relativo.

### Formatos de ficheiro
| Formato | Para quê | Atenção |
|---|---|---|
| JPG | Fotografias, publicações | Sem transparência; perde qualidade se for guardado muitas vezes |
| PNG | Logótipos e peças para ecrã | Aceita **transparência** (fundo invisível) |
| PDF | Impressão, menus, documentos | Guarda textos nítidos; escolhe a opção de impressão |
| SVG | Logótipos que vão ser ampliados | Ficheiro **vetorial**: desenhado por linhas e formas, aumenta sem perder qualidade |

Nem todas as versões gratuitas exportam em SVG. Nesse caso, entrega um PNG grande com transparência e um PDF de impressão, e explica-o ao cliente.

### Ecrã e impressão
- A **resolução** é a quantidade de pontos (pixels) de uma imagem. Para ecrã, 1080 px de largura chegam. Para impressão, conta 300 pontos por polegada: um A4 precisa de cerca de 2480 × 3508 px.
- Uma captura de ecrã tem pouca resolução: nunca serve para imprimir.
- A **sangria** é uma faixa a mais, normalmente de 3 mm, à volta de uma peça impressa com fundo a cor. A gráfica corta nessa faixa, e assim não fica um filete branco.
- A **margem de segurança** é a faixa interior onde não pões texto, para nada importante ser cortado.

| Destino | Dimensões habituais |
|---|---|
| Publicação quadrada | 1080 × 1080 px |
| Publicação vertical | 1080 × 1350 px |
| Story ou estado | 1080 × 1920 px |
| Folha A4 | 210 × 297 mm |

### Momento CRIA
Dá à IA o briefing e a peça (cartaz, menu ou publicação) e pede 5 títulos de 5 palavras no máximo e 3 chamadas à ação. Testa os melhores na peça, no tamanho real do ecrã do telemóvel, e corta o que não se lê.

### Passo a passo no telemóvel
**Preparar um cartaz A4 para impressão no Canva**
1. Cria um design com as dimensões 210 × 297 mm.
2. Nas opções de visualização, ativa as réguas, as margens e a sangria, se estiverem disponíveis.
3. Estende as imagens de fundo até ao limite da sangria e mantém os textos dentro das margens.
4. Exporta em PDF para impressão, com marcas de corte e sangria se a gráfica as pedir.
5. Para ecrã, exporta a mesma peça em PNG ou JPG.

**Dar nomes claros aos ficheiros**
- Exemplo: «ManaTeresa_cartaz_A4_impressao.pdf», «ManaTeresa_logotipo_transparente.png».

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'fotografia-e-edicao-profissional',
    title: 'Fotografia e edição profissional',
    hook: 'Uma janela, um cartão branco e um telemóvel. É tudo o que precisas para um estúdio. Hoje vais aprender a fotografar produtos, pratos e retratos com luz natural, e a editar sem nunca enganar o cliente.',
    competency: 'Fotografar produtos, pratos e retratos num estúdio improvisado e editar com sobriedade',
    objectives: [
      'Montar um estúdio improvisado com uma janela, um fundo liso e um cartão branco',
      'Controlar a luz, a exposição, o foco e o balanço de brancos com o telemóvel',
      'Escolher o ângulo certo para um produto, um prato e um retrato',
      'Dirigir uma pessoa com respeito e obter a sua autorização escrita',
      'Editar com sobriedade e retoque seletivo, sem mudar o produto real',
    ],
    process: 'Plano da sessão → Estúdio e luz → Exposição, foco e brancos → Ângulos → Disparo → Seleção → Edição → Entrega',
    deliverable: 'Série fotográfica',
    sequences: [
      { title: '4.1 O estúdio improvisado e a luz natural', description: 'A Gabriela monta um estúdio ao lado de uma janela com uma cartolina e um cartão branco, e mostra a diferença entre luz direta, luz suave e flash nos bolos da Mana Teresa.', durationSec: 150 },
      { title: '4.2 Exposição, foco, balanço de brancos e ângulos', description: 'Tocar para focar, ajustar a exposição, evitar luzes misturadas e escolher o ângulo: de frente, a 45 graus ou de cima. Momento CRIA: preparar com a IA o plano da sessão, com a lista de planos, os acessórios e a luz.', durationSec: 210 },
      { title: '4.3 Produto, prato e retrato', description: 'Fotografar um prato do Sabores do Kwanza e um retrato no Salão Bela Trança, com autorização escrita. Como dirigir uma pessoa sem a deixar desconfortável.', durationSec: 180 },
      { title: '4.4 Edição e retoque', description: 'Endireitar, recortar, corrigir a luz e as cores, apagar uma migalha, mas nunca mudar o produto nem o corpo de alguém. Comparação antes/depois. Missão: a tua série fotográfica.', durationSec: 150 },
    ],
    summary: `### O estúdio improvisado
Não precisas de material caro. Precisas de:
- **Uma janela** com luz do dia, sem sol direto (ou com uma cortina fina que suaviza o sol).
- **Um fundo liso**: uma cartolina curvada entre a mesa e a parede, um pano passado a ferro, uma tábua de madeira.
- **Um cartão branco** (cartolina, esferovite, folha A3) para servir de **rebatedor**: colocado do lado oposto à janela, devolve luz e clareia as sombras.
- **Um apoio** para o telemóvel: uma pilha de livros, um copo, um tripé barato se tiveres.

Desliga o flash. Apaga as lâmpadas da sala: misturar a luz amarela das lâmpadas com a luz azulada da janela dá cores estranhas. Limpa a lente com um pano macio antes de começar.

### Exposição, foco e balanço de brancos
- A **exposição** é a quantidade de luz que a fotografia recebe. Demasiada: os brancos ficam «queimados», sem pormenor. Pouca: a imagem fica escura e com grão.
- O **foco** é a zona nítida da imagem. Toca no ecrã sobre o produto para o telemóvel focar aí; na maioria dos telemóveis, deslizas depois o dedo para cima ou para baixo para ajustar a exposição.
- O **balanço de brancos** é o equilíbrio das cores para que um branco pareça branco, e não amarelo ou azul. A melhor forma de o acertar é usar uma só fonte de luz.

Evita o zoom digital: aproxima-te do produto. Ativa a grelha da câmara nas definições para alinhar o horizonte e aplicar a regra dos terços.

### Os ângulos
| Sujeito | Ângulo | Porquê |
|---|---|---|
| Garrafas, bolos altos, roupa | De frente, à altura do produto | Mostra a altura e a forma |
| Pratos, bebidas com copo | A cerca de 45 graus | Como quem se senta à mesa |
| Pratos planos, conjuntos | De cima (zenital) | Mostra tudo e cria composições |
| Texturas, pormenores | Muito perto (detalhe) | Mostra a qualidade |

### Produto, prato e retrato
- **Produto**: limpo, sem pó, etiquetas direitas. Fotografa várias posições e um pormenor.
- **Prato**: serve-o quente e fotografa depressa. Limpa a borda do prato. Um ou dois acessórios (talheres, guardanapo), não mais.
- **Retrato**: a pessoa perto da janela, de lado ou de frente para a luz, com um fundo simples. Conversa com ela, mostra-lhe as fotografias, pede pequenas mudanças: «roda um pouco os ombros», «olha para a janela». Nunca toques na pessoa sem lhe pedir.

### Autorização e ética
- Pede uma **autorização escrita** a cada pessoa reconhecível antes de usar a sua imagem. Usa o modelo «Autorização de imagem» do Creative Kit.
- Nunca fotografes menores para uma marca sem a autorização escrita dos pais ou do responsável.
- A edição nunca muda o produto real: nem a cor, nem o tamanho, nem a quantidade. Num retrato, não mudes a forma do corpo nem a cor da pele.

### Edição e retoque
Ordem de trabalho, com um editor de fotos gratuito:
1. **Endireitar e recortar** o enquadramento.
2. **Luz**: brilho e contraste, com moderação.
3. **Cor**: temperatura (mais quente ou mais fria) até os brancos parecerem brancos; saturação ligeira.
4. **Retoque seletivo**: apagar uma migalha, uma mancha na mesa, um fio solto. Só o que é acidental.
5. **Coerência**: aplica os mesmos ajustes a toda a série, para as 6 fotografias parecerem da mesma sessão.

Uma boa edição não se nota. Compara sempre com o original: se o produto parece diferente do que o cliente vai receber, voltaste atrás demais.

### Momento CRIA
Dá à IA o briefing e o produto e pede o plano da sessão: lista de 8 planos com ângulo e acessórios, a hora do dia com melhor luz na tua janela, e a lista do material. Corrige o que não tens e o que não faz sentido no teu espaço.

### Passo a passo no telemóvel
**Antes de disparar**
1. Nas definições da câmara, ativa a grelha e desativa o flash.
2. Toca no produto para focar e desliza o dedo para ajustar a exposição.
3. Tira 3 fotografias de cada plano: escolhes depois.

**Editar num editor de fotos gratuito (por exemplo, o Snapseed)**
1. Abre a fotografia e procura a ferramenta para recortar e endireitar.
2. Na ferramenta de ajuste da imagem, mexe no brilho, no contraste, na saturação e no calor (temperatura).
3. Usa a ferramenta de correção pontual para apagar pequenos defeitos, tocando sobre eles.
4. Exporta uma cópia: o original fica guardado.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'producao-audiovisual-e-motion-design',
    title: 'Produção audiovisual e motion design',
    hook: 'Um bom vídeo de 30 segundos é decidido antes de carregar em gravar. Hoje vais aprender o processo de produção, a linguagem dos planos e os gestos de montagem que fazem um vídeo parecer profissional.',
    competency: 'Conceber, filmar, montar e animar um vídeo curto',
    objectives: [
      'Seguir o processo em 6 etapas: conceito, pré-produção, filmagem, montagem, pós-produção e entrega',
      'Usar os tipos de planos: geral, médio, grande plano, detalhe, zenital e por cima do ombro',
      'Filmar estável, com luz e som limpos',
      'Montar com ritmo, corrigir a cor, legendar e animar um texto e um logótipo',
      'Exportar e comprimir o vídeo para o destino certo',
    ],
    process: 'Conceito → Guião e storyboard → Filmagem → Montagem → Cor, som e legendas → Motion simples → Exportação',
    deliverable: 'Vídeo promocional',
    sequences: [
      { title: '5.1 Conceito, guião e storyboard', description: 'A Gabriela apresenta as 6 etapas da produção e transforma uma ideia para o Sabores do Kwanza num conceito, num guião e num storyboard. Momento CRIA: uma ideia transformada em storyboard de 6 planos com duração e texto.', durationSec: 210 },
      { title: '5.2 Os planos e a filmagem', description: 'Os 6 tipos de planos mostrados na cozinha do Sabores do Kwanza, como filmar estável sem tripé, com luz de janela e som limpo, e porquê filmar sempre a mais.', durationSec: 180 },
      { title: '5.3 Montagem, cor e som', description: 'Cortar com ritmo, ordenar os planos, igualar as cores e equilibrar a voz e a música autorizada, num editor de vídeo gratuito num telemóvel genérico.', durationSec: 150 },
      { title: '5.4 Legendas, motion simples e exportação', description: 'Corrigir as legendas automáticas, animar um título e um logótipo com dois pontos-chave, exportar e comprimir. Missão: o teu vídeo promocional.', durationSec: 150 },
    ],
    summary: `### As 6 etapas de uma produção
1. **Conceito**: a ideia do vídeo numa frase. Exemplo fictício: «O prato do dia do Sabores do Kwanza, da panela à mesa, em 30 segundos.»
2. **Pré-produção**: guião, storyboard, lista de planos, lugar, hora, autorizações, material.
3. **Filmagem**: gravar todos os planos previstos, e alguns a mais.
4. **Montagem**: escolher, ordenar e cortar os planos.
5. **Pós-produção**: cor, som, legendas, títulos e animações.
6. **Entrega**: exportar no formato certo e entregar ao cliente.

### Guião e storyboard
O **guião** escreve o que se ouve e o que se lê: a voz, os textos no ecrã, a música. O **storyboard** mostra o que se vê, plano a plano: um desenho simples ou uma descrição, com a duração e o texto de cada plano. Um storyboard de 6 planos para 30 segundos dá cerca de 5 segundos por plano.

### Os planos
| Plano | O que mostra | Para quê |
|---|---|---|
| Geral | O lugar inteiro | Situar: onde estamos |
| Médio | Uma pessoa da cintura para cima | Mostrar uma ação, uma conversa |
| Grande plano | Um rosto ou um produto a encher o ecrã | Emoção, atenção |
| Detalhe | Uma parte muito pequena: o molho, uma costura | Qualidade, desejo |
| Zenital | Visto de cima, a direito | Mesas, mãos a trabalhar |
| Por cima do ombro | A cena vista atrás de alguém | Pôr o espectador no lugar da pessoa |

Variar os planos dá ritmo. Três planos gerais seguidos aborrecem.

### Filmar bem com o telemóvel
- **Orientação**: decide antes. Vertical para estados e vídeos curtos; horizontal para ecrãs e apresentações.
- **Estabilidade**: segura o telemóvel com as duas mãos, cotovelos junto ao corpo, ou apoia-o num móvel. Move-te devagar.
- **Luz**: a mesma do módulo 4. De frente para a janela, nunca de costas para ela.
- **Som**: grava num sítio calmo, longe da rua e das ventoinhas, com o telemóvel perto de quem fala. Um auricular com microfone já ajuda muito.
- Grava cada plano durante pelo menos 5 segundos, e começa a gravar 2 segundos antes da ação.

### Montagem, cor e som
- **Ritmo**: planos de 2 a 4 segundos num vídeo promocional. Corta assim que a ideia foi percebida.
- **Cor**: iguala a temperatura dos planos para parecerem filmados no mesmo dia.
- **Som**: voz clara primeiro; a música fica baixa por baixo da voz.
- **Música**: só com licença. Usa a biblioteca da aplicação e confirma se o uso comercial é permitido.

### Legendas e motion simples
Muita gente vê vídeos sem som: legenda sempre. As legendas automáticas erram nomes e palavras angolanas, por isso corrige-as linha a linha.

O **motion design** é dar movimento a textos e formas. Para começar, chega animar um título e o logótipo com **pontos-chave**: marcas no tempo onde dizes «aqui o logótipo está pequeno e invisível» e «um segundo depois está grande e visível». A aplicação calcula o movimento entre os dois.

### Exportar e comprimir
Exporta em MP4, com resolução 1080p e 30 imagens por segundo: chega para quase todos os usos. **Comprimir** é reduzir o peso do ficheiro para o enviar mais depressa. Verifica se a versão gratuita acrescenta marca de água ou um final com o logótipo da aplicação, e retira-o só se as condições o permitirem.

### Direitos
Autorização escrita de quem aparece; nunca menores sem autorização dos pais; música e imagens só com licença.

### Momento CRIA
Dá à IA o conceito e o briefing e pede um storyboard de 6 planos, com o tipo de plano, a duração, a ação e o texto no ecrã. Verifica que tudo pode ser filmado por ti, com o teu telemóvel, no lugar real.

### Passo a passo no telemóvel
**Montar num editor de vídeo gratuito (por exemplo, o CapCut ou o VN)**
1. Cria um projeto e escolhe o formato (9:16 vertical ou 16:9 horizontal).
2. Importa os planos pela ordem do storyboard.
3. Toca em cada plano e corta o início e o fim; separa um plano em dois para retirar uma parte.
4. Acrescenta a música da biblioteca da aplicação e reduz o volume.
5. Gera as legendas automáticas e corrige cada linha.
6. Para animar o logótipo, coloca-o numa camada, acrescenta um ponto-chave no início (pequeno, transparente) e outro um segundo depois (tamanho normal, opaco).
7. Exporta em 1080p e 30 imagens por segundo.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'inteligencia-artificial-criativa',
    title: 'Inteligência artificial criativa',
    hook: 'A IA desenha um bolo perfeito em 30 segundos. Mas não é o bolo da Mana Teresa, e a cliente vai reparar. Hoje vais aprender a gerar, editar e compor imagens com IA de forma útil e honesta.',
    competency: 'Gerar, editar e compor imagens com IA de forma responsável',
    objectives: [
      'Usar o CRIA — Criação Visual para escrever um pedido de imagem preciso',
      'Gerar imagens a partir de texto com uma ferramenta gratuita',
      'Transformar uma imagem existente: mudar o fundo, criar variações, apagar um elemento, alargar um cenário',
      'Manter a coerência de uma personagem ou de um estilo em várias imagens',
      'Conhecer o que existe em vídeo e áudio com IA e as regras que os acompanham',
    ],
    process: 'Briefing → Pedido CRIA → Geração → Avaliação → Ajuste → Composição com o real → Declaração de uso',
    deliverable: 'Coleção de criações IA',
    sequences: [
      { title: '6.1 O que a IA criativa faz bem e mal', description: 'A Gabriela gera um bolo «perfeito» e compara-o com o bolo real da Mana Teresa. O que a IA faz bem (ambientes, ilustrações, variações) e mal (mãos, texto, produtos reais, logótipos).', durationSec: 150 },
      { title: '6.2 Texto para imagem com o CRIA — Criação Visual', description: 'Contexto, Resultado, Instruções, Avaliar e Ajustar aplicados a um pedido de imagem. Momento CRIA: a Gabriela escreve, avalia e corrige três versões de um mesmo pedido num assistente gratuito.', durationSec: 240 },
      { title: '6.3 Editar, compor e manter a coerência', description: 'Mudar o fundo, apagar um elemento, alargar um cenário e juntar a foto real de uma peça da Pano e Estilo a um cenário gerado, sem alterar o produto. Como manter o mesmo estilo de imagem para imagem.', durationSec: 180 },
      { title: '6.4 Descoberta: vídeo e áudio com IA, e as regras', description: 'O que existe hoje em vídeo e voz gerados por IA, mostrado sem ser exigido. As regras: o rosto ou a voz de uma pessoa real só com a sua autorização escrita, «criada com IA» quando pode enganar, condições de uso comercial. Missão: a tua coleção de criações IA.', durationSec: 150 },
    ],
    summary: `### O que a IA criativa faz bem e mal
| Faz bem | Faz mal |
|---|---|
| Ambientes, cenários, fundos | Reproduzir um produto real exatamente como é |
| Ilustrações e estilos gráficos | Mãos, dedos, objetos pequenos |
| Variações rápidas de uma ideia | Texto escrito dentro da imagem |
| Pesquisa de direções visuais | Logótipos e marcas (risco de cópia) |
| Alargar ou limpar uma imagem | Manter a mesma personagem sem ajuda |

A IA não conhece o bolo da Mana Teresa. Quando pedes «um bolo de aniversário», inventa um. Por isso, uma imagem gerada **nunca** substitui a fotografia real do produto que o cliente vai comprar.

### Obrigatório e descoberta
Neste percurso, gerar e editar imagens com uma ferramenta gratuita é obrigatório. O vídeo e a voz gerados por IA são apenas mostrados: ninguém tem de os usar para obter o certificado.

### Texto para imagem com o CRIA — Criação Visual
- **C — Contexto**: marca, produto, público, objetivo comercial, referências do moodboard.
- **R — Resultado**: que tipo de imagem (ilustração, cenário, fundo, cartaz sem texto), formato (quadrado, vertical) e destino.
- **I — Instruções**: sujeito, composição, luz, cores (com os códigos da paleta), ângulo, ambiente, texturas, e o que deve ser preservado.
- **A — Avaliar e Ajustar**: verifica a fidelidade, procura os defeitos (mãos, objetos deformados, letras inventadas), pede uma correção precisa e gera uma nova versão.

Exemplo de pedido (caso fictício): «Contexto: pastelaria caseira em Viana, marca calorosa e festiva, paleta castanho #7A3E2B, creme #F4E6D0, laranja #E07A2F. Resultado: cenário vertical 9:16 para servir de fundo a um estado, sem texto e sem bolo. Instruções: mesa de madeira clara junto a uma janela, luz suave da manhã vinda da esquerda, toalha creme, balões laranja desfocados ao fundo, espaço vazio ao centro para colocar a foto real do bolo. Avaliar: não quero pessoas nem letras; indica-me o que devo verificar.»

Repara: a IA cria o cenário, e o bolo real entra depois, fotografado.

### Editar e compor
- **Mudar o fundo** de uma fotografia real, sem tocar no produto.
- **Criar variações** de uma ilustração ou de um cenário.
- **Apagar um elemento** que distrai (um fio, um objeto na mesa).
- **Alargar um cenário**: a IA acrescenta imagem à volta para passar de quadrado a vertical.
- **Compor**: juntar a fotografia real recortada de um produto a um cenário gerado, com sombra e luz coerentes. Mostra sempre o antes e o depois.

### Manter a coerência
Escreve uma descrição fixa (estilo, cores, traço, roupa da personagem) e copia-a igual em cada pedido; usa a primeira imagem aprovada como referência, se a ferramenta o permitir; muda só uma coisa de cada vez.

### As regras
- Nunca apresentar uma imagem gerada como fotografia real de um produto.
- Rosto ou voz de uma pessoa real: só com a sua autorização escrita, para um uso combinado com ela, sempre indicado como criado com IA. Nunca de menores, nunca de quem não autorizou (incluindo pessoas famosas), nunca para lhe atribuir palavras ou recomendações que ela não aprovou.
- Indicar «criada com IA» quando a imagem pode enganar quem a vê.
- Não pedir o estilo reconhecível de um artista vivo nem o logótipo de outra marca.
- Verificar as condições de uso comercial da ferramenta antes de entregar ao cliente, e guardar o prompt de cada imagem entregue.

### Descoberta: vídeo e áudio com IA
Já existem ferramentas que animam uma imagem, geram um vídeo a partir de texto ou criam uma voz. Muitas são pagas e gastam muitos dados. As mesmas regras aplicam-se: nunca a voz ou o rosto de uma pessoa real sem a sua autorização escrita, sempre a indicação de que foram geradas.

### Momento CRIA
Escreve um pedido CRIA para um cenário da tua marca, gera 3 versões, anota os defeitos de cada uma e escreve o pedido corrigido. Guarda os três pedidos: fazem parte do teu desafio.

### Passo a passo no telemóvel
**Gerar e corrigir uma imagem num assistente de IA gratuito**
1. Abre o assistente e confirma nas condições se a geração de imagens é gratuita e se o uso comercial é permitido.
2. Escreve o pedido CRIA completo numa só mensagem.
3. Observa a imagem em tamanho grande: mãos, bordas, letras, objetos.
4. Responde com uma correção precisa: «mantém tudo, mas retira as letras da toalha».
5. Guarda a imagem e copia o pedido para uma nota com a data.

**Compor no Canva**
1. Coloca o cenário gerado como fundo.
2. Insere por cima a fotografia real do produto já recortada.
3. Acrescenta uma sombra suave e ajusta o tamanho sem deformar o produto.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'storytelling-e-campanhas-criativas',
    title: 'Storytelling e campanhas criativas',
    hook: 'Cinco publicações bonitas não fazem uma campanha. Uma ideia forte, sim. Hoje vais aprender a passar de um briefing a um conceito, e de um conceito a várias peças que contam a mesma história, legíveis por todos.',
    competency: 'Construir uma campanha coerente e acessível em vários formatos',
    objectives: [
      'Passar de um briefing a um conceito criativo numa frase',
      'Contar uma história em 5 imagens',
      'Declinar uma peça em vários formatos sem perder a coerência',
      'Tornar as peças acessíveis: contraste, tamanho do texto, texto alternativo e legendas',
      'Apresentar a campanha ao cliente numa página',
    ],
    process: 'Briefing → Conceitos → Escolha → História em 5 imagens → Peça-mãe → Declinações → Acessibilidade → Apresentação',
    deliverable: 'Campanha multiformato',
    sequences: [
      { title: '7.1 Do briefing ao conceito', description: 'A Gabriela recebe o briefing da Associação Juventude Ativa para uma campanha de recolha de material escolar. Explica a diferença entre um tema, um conceito e um slogan. Momento CRIA: gerar 5 conceitos, escolher um com o briefing e decliná-lo.', durationSec: 210 },
      { title: '7.2 A história em 5 imagens', description: 'Situação, problema, mudança, resultado, convite: a estrutura aplicada à campanha da associação e a uma campanha de festa da Mana Teresa.', durationSec: 150 },
      { title: '7.3 Declinações e coerência', description: 'A peça-mãe e as suas declinações em publicação, estado, cartaz A4 e faixa horizontal: o que fica igual e o que muda. Comparação antes/depois num telemóvel genérico.', durationSec: 150 },
      { title: '7.4 Acessibilidade e apresentação', description: 'Contraste, tamanho do texto, cor que não diz tudo sozinha, texto alternativo e legendas. A Gabriela apresenta a campanha numa página. Missão: a tua campanha multiformato.', durationSec: 150 },
    ],
    summary: `### Do briefing ao conceito
Uma campanha é um conjunto de peças que contam a mesma ideia durante um tempo definido, para um objetivo. Três palavras que se confundem:
- **Tema**: o assunto. «Material escolar.»
- **Conceito**: a ideia criativa que dá a volta ao tema. «Cada caderno é um ano inteiro de futuro.»
- **Slogan**: a frase curta que resume o conceito nas peças. «Um caderno, um futuro.»

Um bom conceito responde ao briefing (público, objetivo, mensagem), é fácil de explicar numa frase e pode dar muitas peças diferentes. Testa-o assim: consegues imaginar já 5 imagens diferentes a partir dele? Se não, procura outro.

### A história em 5 imagens
Uma estrutura simples que funciona num carrossel, numa série de estados ou num vídeo:
1. **Situação**: quem é a personagem e onde está.
2. **Problema**: o que lhe falta ou o que a preocupa.
3. **Mudança**: o que acontece (a ação da marca, a ajuda da comunidade).
4. **Resultado**: como fica a situação depois.
5. **Convite**: o que o público pode fazer agora.

Exemplo fictício para a Associação Juventude Ativa: uma mochila vazia sobre uma carteira; uma lista de material por riscar; mãos de voluntários a encher caixas; a mesma mochila cheia; «Deixa o teu caderno no ponto de recolha, sábado, das 9h às 12h.»

### Peça-mãe e declinações
A **peça-mãe** é a peça principal da campanha, onde fixas o conceito, a imagem-chave, o slogan e a composição. As **declinações** são as versões noutros formatos.

| Fica sempre igual | Muda em cada formato |
|---|---|
| Conceito e slogan | Composição e posição dos elementos |
| Paleta e fontes da marca | Quantidade de texto |
| Imagem-chave ou personagem | Tamanho dos elementos |
| Logótipo e chamada à ação | Recorte da imagem |

Formatos habituais: publicação quadrada ou vertical, estado (9:16), cartaz A4 para afixar, faixa horizontal para uma capa ou um ecrã. Não te limites a esticar a peça: recompõe-a para cada formato.

### Acessibilidade
Uma peça acessível pode ser lida pelo maior número de pessoas, incluindo quem vê mal, quem lê devagar ou quem vê sem som.
- **Contraste** suficiente entre texto e fundo (módulo 2).
- **Tamanho do texto**: numa publicação de 1080 px, nada abaixo de cerca de 28 px; o essencial bem maior.
- **A cor não diz tudo sozinha**: se «verde = disponível», escreve também a palavra.
- **Texto alternativo**: uma descrição curta da imagem, lida em voz alta pelos leitores de ecrã. Diz o que a imagem mostra e porque está ali, em 1 ou 2 frases, sem começar por «imagem de».
- **Legendas** em todos os vídeos.
- **Linguagem simples**: frases curtas, palavras do dia a dia.

Exemplo de texto alternativo: «Mochila escolar azul, cheia de cadernos e lápis, sobre uma carteira de sala de aula. Por cima, o texto: Um caderno, um futuro.»

### Apresentar a campanha
Uma página chega: o objetivo e o público, o conceito numa frase, a história em 5 imagens, as peças em cada formato, o calendário de publicação e o que precisas que o cliente aprove. Explica as tuas escolhas com o briefing, não com o teu gosto.

### Pessoas e menores
Numa campanha comunitária aparecem muitas vezes crianças. Sem autorização escrita dos pais, não as mostres: prefere ilustrações, objetos, mãos de adultos voluntários com autorização, ou planos onde ninguém é reconhecível e que a família aceitou.

### Momento CRIA
Dá à IA o briefing e pede 5 conceitos diferentes, cada um com uma frase de conceito, um slogan e 3 ideias de imagem. Escolhe um com a ajuda do briefing e pede-lhe as declinações para 3 formatos. Corrige tudo o que soar falso ou exagerado.

### Passo a passo no telemóvel
**Declinar uma peça no Canva**
1. Termina a peça-mãe e faz uma cópia do design.
2. Na cópia, muda as dimensões para o novo formato; se a tua versão gratuita não redimensionar, cria um design novo e copia os elementos.
3. Recompõe: reposiciona o título, recorta a imagem, reduz o texto.
4. Repete para cada formato e coloca todas as peças lado a lado para verificar a coerência.

**Escrever o texto alternativo**
1. Quando publicas uma imagem, procura nas opções avançadas o campo de texto alternativo.
2. Escreve a descrição curta e verifica que não repete apenas a legenda.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos.`,
  },
  {
    slug: 'portefolio-clientes-e-negocio-criativo',
    title: 'Portefólio, clientes e negócio criativo',
    hook: 'O cliente não compra o teu talento. Compra o que consegue ver que já fizeste. Hoje vais aprender a mostrar o teu trabalho, a calcular um preço justo, a gerir as revisões e a entregar os ficheiros certos com os direitos explicados.',
    competency: 'Apresentar, orçamentar, gerir revisões e entregar',
    objectives: [
      'Conhecer as prestações que um criador iniciante pode vender e a quem',
      'Montar um portefólio de 6 a 10 trabalhos apresentados como casos',
      'Calcular o preço com a calculadora do portal, a partir do tempo e dos custos reais',
      'Escrever uma proposta com as regras de revisão e os prazos',
      'Entregar os ficheiros certos e explicar ao cliente os direitos de uso',
    ],
    process: 'Prestações → Portefólio → Primeiro contacto → Briefing → Preço → Proposta → Revisões → Entrega e direitos',
    deliverable: 'Dossiê comercial',
    sequences: [
      { title: '8.1 O que vender e a quem', description: 'A Gabriela apresenta as prestações ao alcance de um iniciante (identidade simples, cartazes, menus, fotografia de produto, retratos, vídeo promocional, convites digitais, apresentações) e os clientes possíveis perto de ti.', durationSec: 150 },
      { title: '8.2 O portefólio', description: 'Escolher os melhores trabalhos, apresentá-los como casos e pedir autorização para os mostrar. Caso complementar: o portefólio de Kiala Fotografia. Momento CRIA: escrever a apresentação do portefólio e uma proposta personalizada para 2 clientes.', durationSec: 240 },
      { title: '8.3 Preço, proposta e revisões', description: 'Calcular o preço com a calculadora do portal, escrever a proposta e fixar o número de revisões incluídas, com valores fictícios.', durationSec: 180 },
      { title: '8.4 Entrega e direitos de uso', description: 'A pasta de entrega, os nomes dos ficheiros, os formatos para cada uso e o que o cliente pode e não pode fazer com eles. Missão: o teu dossiê comercial.', durationSec: 150 },
    ],
    summary: `### O que vender e a quem
Com o que aprendeste neste percurso, podes propor prestações simples e úteis:
- identidade visual simples (logótipo, paleta, mini guia de marca);
- cartazes, menus, catálogos de uma página;
- fotografia de produto ou de pratos;
- retratos profissionais;
- vídeo promocional curto;
- convites digitais (casamentos, aniversários, eventos);
- apresentações.

Os primeiros clientes estão muitas vezes perto de ti: os negócios do bairro, as associações, as igrejas, as escolas, as pessoas que organizam festas. Vende um resultado («um menu legível que os clientes leem em 10 segundos»), não só horas de trabalho.

### O portefólio
O portefólio é a prova do que sabes fazer. Regras simples:
- **6 a 10 trabalhos**, os melhores, não todos.
- Cada trabalho apresentado como um **caso**: o cliente (ou «caso fictício»), o pedido, o que fizeste e porquê, a imagem final e, quando faz sentido, o antes e o depois.
- Os exercícios feitos com os negócios fictícios do portal são indicados como **exercícios de formação**.
- Para mostrar o trabalho de um cliente real, pede-lhe autorização. Nunca inventes resultados («as vendas duplicaram») que não podes provar.
- Formato leve: um PDF de poucas páginas ou uma pasta partilhada bem organizada, que se abre no telemóvel.

### O preço
O preço parte sempre do teu tempo e dos teus custos reais. Usa a calculadora de preços do portal, que aplica a margem sobre o preço:

**Preço = (horas × valor por hora + custos) ÷ (1 − margem)**

| Hipótese (valores fictícios) | Identidade visual simples |
|---|---|
| Horas (briefing, criação, revisões, entrega) | 12 h |
| Valor por hora | 2 500 Kz |
| Custos (dados móveis, transporte) | 6 000 Kz |
| Margem sobre o preço | 25 % |
| Preço calculado | (12 × 2 500 + 6 000) ÷ (1 − 0,25) = 36 000 ÷ 0,75 = 48 000 Kz |

Valores fictícios, não são preços de mercado. Conta todas as horas: reuniões, deslocações, revisões e preparação dos ficheiros também são trabalho.

### A proposta e as revisões
A proposta cabe numa página: o que o cliente pediu, o que entregas (lista precisa), o prazo, o preço, as condições de pagamento (por exemplo, uma parte no início e o resto na entrega), o número de revisões incluídas e o que não está incluído.

Uma **revisão** é uma ronda de correções pedidas pelo cliente. Fixa por escrito quantas estão incluídas (por exemplo, 2) e que uma mudança completa de direção, depois de o briefing ter sido aprovado, é orçamentada à parte. Junta as correções numa só mensagem em cada ronda, para não trabalhares aos bocados.

### A entrega e os direitos de uso
Entrega uma pasta organizada, com nomes de ficheiros claros:
- **Logótipo**: PNG com transparência, JPG, PDF e SVG se a tua ferramenta o permitir, em cada versão.
- **Peças gráficas**: PNG ou JPG para ecrã, PDF para impressão.
- **Fotografias**: JPG em alta resolução.
- **Vídeo**: MP4 em 1080p.
- **Guia de marca** e a lista das fontes com a ligação para a sua licença.

Os **direitos de uso** dizem o que o cliente pode fazer com os ficheiros: usar nas redes, imprimir, pôr na fachada, durante quanto tempo. Escreve-os no resumo do acordo. Explica também que as fontes, as músicas e as imagens de bancos seguem as suas próprias licenças, e que as imagens geradas por IA dependem das condições da ferramenta. Pergunta se podes mostrar o trabalho no teu portefólio.

### Momento CRIA
Dá à IA as notas sobre 2 clientes diferentes (por exemplo, um salão e uma empresa de serviços) e a tua proposta-tipo. Pede a apresentação do teu portefólio em 5 linhas e uma versão personalizada da proposta para cada cliente. Verifica que nada foi inventado sobre os clientes nem sobre os teus trabalhos.

### Passo a passo no telemóvel
**Organizar a pasta de entrega num serviço de armazenamento na nuvem**
1. Cria uma pasta com o nome do cliente e subpastas: 01 Logotipo, 02 Pecas graficas, 03 Fotografias, 04 Video, 05 Guia e licencas.
2. Dá nomes claros: «FrioCerto_logotipo_principal_transparente.png».
3. Partilha a pasta com o cliente só em modo de leitura.
4. Envia com a pasta a lista de entrega e o resumo dos direitos de uso.

**Calcular o preço**
1. Abre a calculadora de preços do portal.
2. Introduz as horas, o valor por hora, os custos e a margem, e muda uma hipótese de cada vez.

> Passos escritos em dezembro de 2026. As aplicações mudam: se um botão não estiver no mesmo sítio, procura a função com outro nome.

Situações e valores fictícios e ilustrativos. Nenhum rendimento é prometido.`,
  },
];

// Títulos genéricos das 4 sequências (mesmo papel que REDES_SEQUENCE_TITLES);
// os títulos específicos estão em DESIGN_MODULES[i].sequences.
export const DESIGN_SEQUENCE_TITLES = ['O caso', 'A ideia-chave', 'Demonstração e Momento CRIA', 'A tua missão'];
