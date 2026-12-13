// Nome do kit de cada percurso (o tronco comum usa o ABT AI Starter Kit).
const KIT_NAME: Record<string, string> = {
  'gestor-de-redes-sociais': 'O meu Social Media Kit',
  'design-e-conteudo': 'O meu Creative Kit',
};
export const kitName = (slug: string) => KIT_NAME[slug] ?? 'ABT AI Starter Kit';
