import { REDES_PROJECT } from './project-redes';
import { DESIGN_PROJECT } from './project-design';
import projectFr from './i18n-content/fr/project.json';
import projectEn from './i18n-content/en/project.json';

export const ORIENTATIONS = ['EDUCACAO', 'EMPREGO', 'PRODUTIVIDADE', 'EMPREENDEDORISMO', 'IMPACTO_SOCIAL'] as const;
export const NEXT_STEPS = ['EMPREGO', 'INDEPENDENTE', 'PROJETO', 'FORMACAO', 'DESAFIO'] as const; // 'MISSAO' (ABT Studio) retirado até decisão

// Grelha de avaliação do projeto final (100 pontos) — arquitetura pedagógica v2
export const RUBRIC = [
  { key: 'problema', max: 15, label: 'Compreensão do problema', check: 'Problema real, bem delimitado, com as causas identificadas' },
  { key: 'cria', max: 15, label: 'Domínio do método CRIA', check: 'Prompts completos, iterações justificadas' },
  { key: 'ferramentas', max: 20, label: 'Utilização pertinente das ferramentas de IA', check: 'Pelo menos três capacidades, escolhidas com razão' },
  { key: 'resultado', max: 25, label: 'Qualidade do resultado produzido', check: 'Solução utilizável tal como está, clara e adaptada ao contexto' },
  { key: 'verificacao', max: 15, label: 'Verificação e espírito crítico', check: 'Fontes, erros detetados, teste com uma pessoa real' },
  { key: 'apresentacao', max: 10, label: 'Apresentação e autonomia', check: 'Explicação clara, decisões assumidas pelo jovem' },
] as const;

export const PROJECT_FIELDS = [
  { key: 'problema', label: '1. O problema', help: 'Em 5 a 10 linhas: quem é afetado, porquê, o que custa não o resolver.', min: 150 },
  { key: 'processo', label: '2. O processo CRIA', help: 'Os prompts principais, as iterações e as correções que fizeste.', min: 300 },
  { key: 'solucao', label: '3. A solução', help: 'O documento, plano, ferramenta, campanha ou processo, pronto a usar.', min: 300 },
  { key: 'verificacao', label: '4. A verificação', help: 'Fontes consultadas, erros da IA encontrados e o teste com pelo menos uma pessoa real.', min: 150 },
  { key: 'apresentacao', label: '5. A apresentação (2 minutos)', help: 'Texto, ou link para um áudio ou vídeo curto. Escolhe segundo os teus dados móveis.', min: 100 },
] as const;

export type ProjectSpec = {
  intro?: string; // apresentação do projeto (markdown)
  orientations: { key: string; label?: string; note?: string }[]; // label ausente → mensagem project.<key>
  fields: readonly { key: string; label: string; help: string; min: number }[];
  rubric: readonly { key: string; max: number; label: string; check: string }[];
};
const IA_PROJECT: ProjectSpec = { orientations: ORIENTATIONS.map((key) => ({ key })), fields: PROJECT_FIELDS, rubric: RUBRIC };
const SPECS: Record<string, ProjectSpec> = { 'gestor-de-redes-sociais': REDES_PROJECT, 'design-e-conteudo': DESIGN_PROJECT };

// Traduções (mesma estrutura, verificada por npm run i18n:check): src/lib/i18n-content/<língua>/project.json
type Tr = { ia: Pick<ProjectSpec, 'fields' | 'rubric'>; redes: ProjectSpec; design: ProjectSpec };
const TR: Record<string, Tr> = { fr: projectFr as Tr, en: projectEn as Tr };
const TR_KEY: Record<string, 'redes' | 'design'> = { 'gestor-de-redes-sociais': 'redes', 'design-e-conteudo': 'design' };

/** Projeto final de cada percurso (orientações, campos a entregar, grelha de avaliação), na língua pedida. As chaves e os pontos são iguais em todas as línguas. */
export function projectSpec(slug: string, locale = 'pt'): ProjectSpec {
  const tr = TR[locale];
  if (!tr) return SPECS[slug] ?? IA_PROJECT;
  const k = TR_KEY[slug];
  return k ? tr[k] : { ...IA_PROJECT, ...tr.ia };
}
