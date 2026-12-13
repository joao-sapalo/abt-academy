# ABT Academy — Pacote de produção dos vídeos

**Percursos:** três, com 10 vídeos cada (apresentação, 8 episódios, projeto final) e 9 excertos verticais por percurso.

| Percurso | Formador virtual | Prefixo dos ficheiros | Guiões |
| --- | --- | --- | --- |
| IA no Dia a Dia (tronco comum) | Gabriela | M | `guioes/M*.md` |
| Gestor de Redes Sociais | Elísio | R | `guioes/redes/R*.md` |
| Design e Conteúdo | Gabriela | D | `guioes/design/D*.md` |
**Este documento é a instrução de montagem.** Quem monta (pessoa ou agente de IA) segue-o à letra. Em caso de dúvida, a charte (`marca/charte-abt.pdf`) faz fé.

> Rascunho a validar por Leslie DIBY. Os textos em português devem ser relidos por um locutor angolano antes da gravação da voz.

---

## 1. Conteúdo do pacote

| Pasta / ficheiro | Conteúdo |
| --- | --- |
| `guioes/` | Um guião por vídeo, com cenas numeradas, tempos, fala da Gabriela, texto no ecrã, grafismos e conteúdo exato dos ecrãs de telemóvel |
| `personagens/` | A Gabriela em 12 poses (`formadora-*`) e o Elísio em 11 poses (`formador-*`), fundo transparente (WEBP), e as pranchas originais |
| `marca/` | Logótipos oficiais, treillis oficiais (texture, presence, trace allumée) e a charte em PDF |
| `modelo/` | O piloto de 30 s (`piloto-m1-gancho.mp4`) e o seu código (`cena.html`, `render.cjs`): referência de estilo e de ritmo |
| `01-BIBLIA-VISUAL.md` | Personagens, cores, tipografia, planos-tipo (A a H), ecrã de telemóvel, abertura e fecho |
| `02-LISTA-DE-VIDEOS.md` | Lista de todos os ficheiros a entregar, com nomes e durações |

## 2. Regras que não se negociam

1. **Logótipos:** usar só os ficheiros de `marca/`, na versão certa para o fundo (`_light` em fundo claro, `_malachite` em fundo malaquite, `_dark` em fundo escuro). Nunca redesenhar, deformar, recolorir, nem pousar o logótipo sobre o treillis.
2. **Cores:** malaquite `#1F7A5C`, areia `#F2E6D3`, papel `#FBF7F0`, bleu nuit `#111B2E`. O laranja `#E8642C` só para o ponto de partida do símbolo, os botões e o nível Excelência.
3. **Tipografia:** Montserrat apenas (800 títulos, 700 legendas e bandeaux em capitais espaçadas, 400 texto).
4. **Treillis:** nunca sob texto nem sob a personagem a falar com texto ao lado; uma única linha acesa por vídeo (na abertura). Usar os ficheiros oficiais.
5. **Gabriela e Elísio:** usar só as poses fornecidas (o Elísio não tem pose de três quartos: usar `formador-busto`). Não inventar outro rosto, outra roupa ou outra cor. Se for preciso uma pose nova, gerá-la a partir de `personagens/formadora-planche.webp` mantendo exatamente o mesmo estilo, e submetê-la a validação.
6. **Transparência:** em cada episódio, mostrar uma vez (no primeiro aparecimento do formador) a menção «Gabriela · formadora virtual criada com IA» ou «Elísio · formador virtual criado com IA».
7. **Situações fictícias:** em cada cena com uma personagem de caso (bíblia visual §2 e §2 bis: Djamila, Mauro, Mana Teresa, Dona Esperança, Sr. Adão…), mostrar «Situação fictícia» no canto inferior; «Valores fictícios» sempre que aparecem números.
8. **Nenhuma marca nem interface real de aplicação** no ecrã (assistentes de IA, redes sociais, editores). Os ecrãs são maquetes neutras: «Assistente IA», «rede social genérica», «editor gráfico genérico», descritas nas fichas de produção dos guiões. Os nomes das ferramentas só se dizem na voz.
9. **Nenhum dado pessoal real** nos ecrãs: números, nomes de empresas reais, rostos reais.
10. **Legendas sempre visíveis**, a partir do texto da fala (não da transcrição automática, que tende para o português do Brasil).

## 3. A voz

- Uma só voz para a Gabriela em todos os vídeos dela: feminina, jovem adulta, calorosa, ritmo calmo (cerca de 130 palavras por minuto).
- Uma só voz para o Elísio: masculina, jovem adulta, enérgica e próxima, cerca de 130 a 138 palavras por minuto.
- As duas vozes em **português europeu ou angolano, nunca brasileiro**.
- Frase de teste do sotaque: «Abre o teu telemóvel, toca no ecrã e regista-te.»
- Gerar um ficheiro de áudio por cena, com o nome `{prefixo}{n}-C{cc}.mp3` (ex.: `M3-C05.mp3`, `R3-C05.mp3`, `D3-C05.mp3`). O texto a dizer é o campo **Voz** de cada cena, exatamente.
- Os tempos dos guiões são indicativos: o áudio manda. Ajustar a duração de cada cena à duração do seu áudio, mais 0,3 s de respiração.

## 4. Animação dos formadores

- Animação 2D simples: entrada em deslize (0,6 s), respiração ligeira em repouso, pequeno balanço quando fala, troca de pose em corte suave (fundido 0,2 s) quando o guião o indica.
- Boca: se a ferramenta permitir, sincronizar a boca com o áudio (alternar `formadora-neutra` / `formadora-explica` / `formadora-surpresa` para os planos de rosto). Se não, manter a pose e o balanço: é aceitável.
- Altura no ecrã (1920×1080): poses de rosto (`explica`, `sorriso`, `polegar`, `pensa`, `surpresa`, `neutra`) cerca de 780 px; poses de meio corpo (`aponta`, `telemovel`, `bracos`, `busto`, `tresquartos`) cerca de 980 px; `corpo` cerca de 1000 px. A cabeça deve ter sempre o mesmo tamanho aparente.

## 5. Exportação

| Versão | Formato | Uso |
| --- | --- | --- |
| Mestre | 1920×1080, H.264, 25 fps, áudio AAC 128 kbps | Arquivo |
| Portal 360p | `-vf scale=-2:360 -crf 28 -profile:v main -b:a 64k -ac 1 -movflags +faststart` | Streaming |
| Portal 240p | `-vf scale=-2:240 -crf 30 -profile:v baseline -b:a 48k -ac 1 -movflags +faststart` | Descarregar / poupança de dados |
| Excerto | 1080×1920 (9:16), 60–90 s, legendas grandes queimadas na imagem | Redes sociais |

Cada episódio é cortado em **4 sequências** para o portal (o portal já tem as 4 sequências criadas por módulo). Os pontos de corte estão indicados em cada guião (`▌ CORTE SEQUÊNCIA`).

Nomes: `{prefixo}{n}-S{s}-{240p|360p}.mp4` (ex.: `M2-S3-240p.mp4`, `R2-S3-240p.mp4`), `{prefixo}{n}-mestre.mp4`, `{prefixo}{n}-excerto-9x16.mp4`; apresentações e projetos finais: ver a linha «Ficheiros» de cada guião e `02-LISTA-DE-VIDEOS.md`.

## 6. Controlo de qualidade antes de entregar

- [ ] Todos os textos no ecrã sem erros e em português europeu/angolano (telemóvel, ecrã, registo, equipa).
- [ ] Logótipo certo para o fundo; nenhum logótipo sobre o treillis.
- [ ] Uma só linha acesa (abertura); treillis nunca sob texto.
- [ ] Menção «formadora/formador virtual criado(a) com IA», «Situação fictícia» e «Valores fictícios» presentes.
- [ ] Nenhuma marca nem interface real de aplicação, nenhum dado real, nenhum menor reconhecível.
- [ ] Legendas sincronizadas e legíveis no telemóvel (mín. 42 px em 1080p).
- [ ] Ficheiros 240p com menos de 2,5 MB por minuto.
- [ ] Validação de Leslie DIBY antes de publicar.
