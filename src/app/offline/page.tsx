import Link from 'next/link';
export const dynamic = 'force-static';
export default function Page() {
  return (
    <div className="wrap py-16 text-center">
      <h1 className="h2">Estás sem ligação</h1>
      <p className="muted mx-auto mt-2 max-w-md">Os vídeos e as páginas que já abriste continuam disponíveis. Volta a tentar quando tiveres rede.</p>
      <Link href="/offline-videos" className="btn-primary mt-6">Ver os vídeos guardados</Link>
    </div>
  );
}
