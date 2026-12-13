// Formadores virtuais da ABT Academy (personagens fictícias, criadas com IA). Imagens leves (webp, 6–30 KB),
// escondidas no modo poupança de dados (classe « decor »).
export type Pose = 'corpo' | 'busto' | 'neutra' | 'sorriso' | 'explica' | 'surpresa' | 'pensa' | 'polegar' | 'telemovel' | 'aponta' | 'bracos';
export type Quem = 'formadora' | 'formador';

const MASC: Record<string, string> = { neutra: 'neutro' };
export const personagemSrc = (quem: Quem, pose: Pose) => `/personagens/${quem}-${quem === 'formador' ? MASC[pose] ?? pose : pose}.webp`;

export function Personagem({ quem = 'formadora', pose, className = 'h-40 w-auto', alt = '' }: { quem?: Quem; pose: Pose; className?: string; alt?: string }) {
  return <img src={personagemSrc(quem, pose)} alt={alt} aria-hidden={alt ? undefined : true} className={`select-none ${className}`} loading="lazy" decoding="async" draggable={false} />;
}

/** Formador virtual de cada percurso: a Gabriela por defeito, o Elísio no Gestor de Redes Sociais. */
const TRAINER_BY_TRACK: Record<string, { quem: Quem; name: string }> = {
  'gestor-de-redes-sociais': { quem: 'formador', name: 'Elísio' },
};
export const trainerFor = (slug?: string | null) => (slug && TRAINER_BY_TRACK[slug]) || { quem: 'formadora' as Quem, name: 'Gabriela' };
