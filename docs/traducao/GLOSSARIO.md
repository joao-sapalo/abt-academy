# Glossário e regras de tradução (francês, inglês)

O português é a fonte. As traduções ficam em ficheiros paralelos com a mesma estrutura:

- `prisma/seed-data/i18n/fr/…` e `prisma/seed-data/i18n/en/…`: conteúdos dos percursos;
- `src/lib/i18n-content/fr/project.json` e `en/project.json`: projetos finais.

Verificação automática: `npm run i18n:check`. Para os revisores, este glossário é a referência.

## Público e tom

- Jovens dos 16 aos 30 anos, que estudam e trabalham no telemóvel, muitas vezes com poucos dados móveis.
- Frases curtas, concretas, sem jargão. Francês: **tutoiement** («tu»), como na interface. Inglês: «you», britânico simples (*enrol*, *programme*, *neighbourhood*).
- O contexto é angolano e fica angolano: nomes de pessoas (Djamila, Osvaldo, Mana Teresa…), bairros (Viana, Cazenga…), Luanda, kwanzas (Kz), Multicaixa Express, Unitel, candongueiro… Não se adaptam a França nem ao Reino Unido. Uma palavra local pouco conhecida pode levar uma explicação curta entre parênteses, na primeira vez.
- Os valores, datas, preços e números ficam iguais.

## Termos fixos

| Português | Français | English |
|---|---|---|
| ABT Academy, ABT Foundation, Africa Builds Tech | (iguais) | (iguais) |
| Starter Kit, Social Media Kit, Creative Kit | (iguais) | (iguais) |
| método CRIA: Contexto, Resultado, Instruções, Avaliar e Ajustar | méthode CRIA : Contexte, Résultat, Instructions, Évaluer et ajuster | CRIA method: Context, Result, Instructions, Assess and adjust |
| Momento CRIA | Moment CRIA | CRIA Moment |
| tronco comum | tronc commun | core track |
| percurso | parcours | track |
| percurso essencial / completo | parcours essentiel / complet | essential / full track |
| módulo | module | module |
| sequência (de vídeo) | séquence | sequence |
| desafio | défi | challenge |
| exercício | exercice | exercise |
| projeto final | projet final | final project |
| entregável | livrable | deliverable |
| ficha-resumo | fiche-résumé | summary sheet |
| teste de posicionamento | test de positionnement | placement test |
| formador / formadora virtual | formateur / formatrice virtuelle | trainer / virtual trainer |
| Certificado de Conclusão / Competência / Excelência | Certificat Fin de formation / Compétence / Excellence | Certificate of Completion / Competency / Excellence |
| telemóvel | téléphone | phone |
| dados móveis | données mobiles | mobile data |
| modo poupança de dados | mode économie de données | data saver mode |
| assistente de IA | assistant IA | AI assistant |
| prompt | prompt | prompt |
| capacidades da IA | capacités de l'IA | AI capabilities |
| informação inventada | information inventée | made-up information |
| gestor de redes sociais | gestionnaire de réseaux sociaux | social media manager |
| design e conteúdo | design et création de contenu | design & content creation |
| moodboard, briefing, portefólio | moodboard, brief, portfolio | moodboard, brief, portfolio |

Os nomes dos percursos já traduzidos na interface: *L'IA au quotidien / AI in Everyday Life*, *Gestionnaire de réseaux sociaux / Social Media Manager*, *Design et création de contenu / Design & Content Creation*.

## O que nunca se altera

- **Identificadores**: os valores das chaves `type`, `key`, `slug`, `kind`, `category`, `module`, `modules`, `modulos`, `numero`, `challengeKitType`, `letra`, e todos os números (`correct`, `minLength`, `min`, `max`, `minutes`, `durationSec`, `pontos`…). O verificador recusa qualquer alteração.
- **A ordem das listas.** Nas perguntas, `correct` aponta para a posição da resposta certa. Nas perguntas de ordenar, as opções estão na ordem correta. Trocar a ordem estraga a correção.
- **A formatação Markdown**: títulos (`###`), negrito (`**…**`), listas, tabelas (o mesmo número de colunas), citações (`>`), linhas em branco, espaços a preencher (`______`), emojis e setas (`→`).
- **Os marcadores** entre chavetas, por exemplo `{name}`.
- **Marcas e nomes de aplicações**: WhatsApp, Instagram, Facebook, TikTok, CapCut, Canva, ChatGPT…

## Casos especiais

- **Prompts para a IA** (textos que o jovem copia para o assistente): traduzir para a língua alvo, mantendo a estrutura CRIA. «Escreve em português de Angola» passa a «Écris en français.» / «Write in English.».
- **Exemplos de mensagens de clientes**, citações e diálogos: traduzir com naturalidade, mantendo os nomes.
- **Erros propositados** (exercícios «identificar o erro», «corrigir»): o erro tem de continuar lá, e do mesmo tipo (um número errado, um facto inventado, um tom inadequado…). Um erro de ortografia portuguesa passa a um erro equivalente na língua alvo.
- **Trocadilhos ou expressões angolanas** sem equivalente: traduzir o sentido; não inventar expressões francesas ou inglesas.
- **Siglas portuguesas** (NIF, IVA, BI…): manter a sigla, com explicação curta na primeira vez se for útil («NIF (numéro d'identification fiscale)»).
