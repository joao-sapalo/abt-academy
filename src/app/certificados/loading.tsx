// Écran de chargement léger : des blocs gris plutôt qu'une page blanche
export default function Loading() {
  return (
    <div className="wrap py-8" aria-busy="true" aria-label="A carregar">
      <div className="skeleton h-5 w-32" />
      <div className="skeleton mt-3 h-9 w-3/4 max-w-md" />
      <div className="skeleton mt-8 h-48 w-full" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="skeleton h-28" /><div className="skeleton h-28" /><div className="skeleton h-28" /></div>
    </div>
  );
}
