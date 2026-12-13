# Tradução francês e inglês: notas para a revisão humana

A primeira versão das traduções foi feita em dezembro de 2026, a partir do português e seguindo o [glossário](GLOSSARIO.md). Tem cerca de 115 000 palavras por língua. Antes do lançamento, tem de ser revista por um falante nativo de francês e por um de inglês.

## Onde estão os textos

- Conteúdos dos percursos: `prisma/seed-data/i18n/fr/` e `prisma/seed-data/i18n/en/`. Cada ficheiro espelha o ficheiro português com o mesmo nome. `modules-*.json` e `tracks.json` correspondem a `prisma/modules-*.ts`, `prisma/tracks.ts` e `prisma/seed-tracks-text.ts`.
- Projetos finais: `src/lib/i18n-content/fr/project.json` e `en/project.json`.
- Interface: `messages/fr.json` e `messages/en.json`. Também se pode editar no painel: Administração → Rótulos.

## Como corrigir

### Uma correção pontual

Edita o texto no painel (Administração → Conteúdos, escolhendo a língua) ou no ficheiro JSON da tradução.

Atenção: o painel só altera a base de dados. Uma nova carga (`npm run db:seed`) volta a pôr o texto que está no ficheiro.

### Uma revisão completa

Corrige os ficheiros JSON e depois corre, por esta ordem:

```bash
npm run i18n:check   # estrutura igual ao português, identificadores intactos
npm run db:seed      # grava as três línguas na base
```

### Quando o português mudar

Quando se altera um texto em português, a tradução correspondente tem de ser atualizada.

Se se acrescentar ou retirar uma pergunta, um exercício ou um elemento de lista, o `i18n:check` indica o sítio exato onde as estruturas deixaram de coincidir.

## Decisões a confirmar pelos revisores

### Números

- Em francês, os números seguem a notação portuguesa: `2 500 Kz`, `0,75`, `25 %`.
- Em inglês, a notação não ficou uniforme. A maior parte dos ficheiros usa a convenção inglesa (`2,500 Kz`, `0.75`, `25%`). Alguns mantêm o espaço dos milhares (`5 000`), sobretudo em `redes/questions.json` e `design/questions.json`. É preciso escolher uma das duas e uniformizar.

### Nomes e contexto angolano

- **Nomes que ficam em português:** os negócios e associações fictícios (Doces da Mana Teresa, Sabores do Kwanza, Salão Bela Trança, Pano e Estilo, Frio Certo, Kiala Fotografia, Associação Juventude Ativa), as pessoas e os bairros.
- **Formas de tratamento:** «Dona» e «Mana» ficam como estão. «Sr. Adão» passa a «M. Adão» em francês e «Mr Adão» em inglês.
- **Palavras locais com explicação curta:** cantina, calulu, muamba, funge. Siglas: BI, NIF, IVA.
- **Palavras-chave de pesquisa (Redes, módulo 2):** ficam em português, com a tradução ao lado, porque os clientes angolanos pesquisam em português.

### O método CRIA

- A sigla mantém-se: Contexte, Résultat, Instructions, Évaluer et ajuster / Context, Result, Instructions, Assess and adjust.
- Em francês o «A» não corresponde à inicial de «Évaluer». Nas opções de ordenar, escreveu-se «A (évaluer et ajuster)».
- O título do módulo 8 de Redes, «Cria e vende o teu serviço», tem um eco com CRIA que se perde parcialmente na tradução.

### Prompts para a IA

- «Escreve em português de Angola» passou a «Écris en français.» / «Write in English.».
- **Pergunta sobre a variante da língua (IA, questions.json, n.º 31):** a pergunta foi adaptada.
  - Em francês, a IA responde em francês do Quebeque e com «vous».
  - Em inglês, a IA responde em inglês americano.

### Erros propositados

Nos exercícios «identificar o erro» e «corrigir», o erro foi recriado na língua alvo. Alguns exemplos:

| Português | Français | English |
|---|---|---|
| PÃO FRESCOO TODO DIAS | PAIN FRAIIS TOUT LES JOURS | FRESH BREADD EVERY DAYS |
| «x éle» | «iks elle» | «ex ell» |

Confirmar que o erro é evidente para um falante nativo.

### Tom e calão

- Exemplos de tom inadequado: «Trop la galère», «Yo bro, wanna blow up on socials?», «Il fait grave chaud ?».
- **Francês:** as instruções ao aluno usam «tu». As mensagens dirigidas a clientes adultos usam «vous». Na proposta para o Salão Bela Trança ficou «tu», como no original. Pode ser preciso uniformizar.

### Termos técnicos

- Design: fond perdu / bleed, détourer / cut out, plongée verticale / overhead shot.
- «Peça» (gráfica): «création» ou «visuel» em francês, «piece» ou «design» em inglês.

### Ofertas e atalhos

- As ofertas «Presença / Crescimento / Performance» foram traduzidas.
- Os atalhos de respostas rápidas também: `/prix`, `/price`, etc.

### Nomes de ficheiros de exemplo

Foram traduzidos em parte dos ficheiros (Design, módulos) e mantidos em português noutros (Design, desafios). É preciso uniformizar.

### Interface das aplicações

Os nomes de menus e botões do WhatsApp, Instagram e Facebook em francês e inglês (Catalogue, Quick replies, Accounts Centre…) não foram confirmados nas aplicações.

## Ainda não traduzido

- **Termos de Utilização e Política de Privacidade:** só depois da validação jurídica do texto português.
- **Vídeos:** as legendas em francês e inglês serão feitas a partir dos guiões quando os vídeos estiverem prontos. Vão para o campo de transcrição de cada sequência.
- **Painel de administração e espaço do formador:** ficam em português, porque são usados pela equipa.
