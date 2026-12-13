import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, pageMetadata } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { Bandeau, Icon, Progress } from '@/components/ui';
import { kitName } from '@/lib/tracks';

export const generateMetadata = pageMetadata('meta.kit');
export default async function Page() {
  const u = await requireUser();
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const core = await db.track.findFirst({ where: { isCore: true }, include: { modules: { orderBy: { order: 'asc' }, include: { challenge: true } } } });
  const [items, prompts, cert, project] = await Promise.all([
    db.kitItem.findMany({ where: { userId: u.id } }),
    db.promptItem.count({ where: { userId: u.id } }),
    db.certificate.findFirst({ where: { userId: u.id, trackId: core?.id, revokedAt: null } }),
    core ? db.finalProject.findUnique({ where: { userId_trackId: { userId: u.id, trackId: core.id } } }) : null,
  ]);
  const others = await db.track.findMany({ where: { status: 'AVAILABLE', isCore: false }, orderBy: { order: 'asc' }, include: { modules: { where: { published: true }, orderBy: { order: 'asc' }, include: { challenge: true } }, _count: { select: { resources: true } } } });
  const slots = (core?.modules ?? []).filter((m) => m.challenge).map((m) => ({ m, item: items.find((i) => i.type === m.challenge!.kitType) }));
  const done = slots.filter((s) => s.item).length + (project && project.status !== 'DRAFT' ? 1 : 0);

  return (
    <div className="wrap py-8 sm:py-10">
      <p className="eyebrow mb-1">ABT Academy / A minha área</p>
      <h1 className="h2">{t('kit.title')}</h1>
      <p className="muted mt-1">{t('kit.lead')}</p>
      <div className="mt-5 flex max-w-md items-center gap-4"><div className="flex-1"><Progress value={(done / 9) * 100} /></div><span className="text-2xl font-extrabold">{done}/9</span></div>

      <Link href="/kit/cria" className="mt-8 flex items-center gap-4 rounded-3xl bg-malaquite p-5 text-areia">
        <span className="flex gap-1">{['C', 'R', 'I', 'A'].map((k) => <span key={k} className="flex h-8 w-8 items-center justify-center rounded-md bg-areia/15 font-extrabold">{k}</span>)}</span>
        <span className="flex-1 font-extrabold">{t('cria.open')}</span><Icon name="arrow" />
      </Link>
      <Link href="/kit/prompts" className="mt-3 flex items-center gap-4 rounded-3xl bg-noite p-5 text-areia">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-areia/10"><Icon name="copy" className="h-6 w-6" /></span>
        <span className="flex-1"><span className="block font-extrabold">{t('kit.prompts')}</span><span className="text-sm text-areia/70">{prompts}</span></span>
        <Icon name="arrow" />
      </Link>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {slots.map(({ m, item }) => (
          <li key={m.id}>
            <Link href={item ? `/kit/${item.type}` : `/percursos/${core!.slug}/modulo/${m.order}?tab=desafio`} className="card flex h-full items-start gap-4 p-5 transition hover:border-malaquite">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold ${item ? 'bg-malaquite text-areia' : 'bg-areia'}`}>{item ? <Icon name="check" className="h-5 w-5" /> : m.order}</span>
              <span className="flex-1">
                <span className="block font-extrabold">{tr(m.challenge!.kitTitle, locale)}</span>
                <Bandeau tone={item ? 'malaquite' : 'filete'} className="mt-2">{item ? t('kit.available') : t('kit.pending')}</Bandeau>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link href={core ? `/percursos/${core.slug}/projeto` : '#'} className="card flex h-full items-start gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noite text-areia"><Icon name="award" className="h-5 w-5" /></span>
            <span><span className="block font-extrabold">{t('project.title')}</span><Bandeau tone={project && project.status !== 'DRAFT' ? 'malaquite' : 'filete'} className="mt-2">{project && project.status !== 'DRAFT' ? t('kit.available') : t('kit.pending')}</Bandeau></span>
          </Link>
        </li>
        <li>
          <Link href="/certificados" className="card flex h-full items-start gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-areia"><Icon name="qr" className="h-5 w-5" /></span>
            <span><span className="block font-extrabold">Certificado ABT</span><span className="mt-1 block text-sm muted">{cert ? t('kit.available') : t('kit.certAfter')}</span></span>
          </Link>
        </li>
      </ul>

      {others.filter((tk) => tk.modules.some((m) => m.challenge)).map((tk) => (
        <section key={tk.id} className="mt-12">
          <p className="eyebrow mb-1">{tr(tk.title, locale)}</p>
          <h2 className="h3">{kitName(tk.slug)}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {tk._count.resources > 0 && <Link href={`/percursos/${tk.slug}/recursos`} className="flex items-center gap-4 rounded-3xl bg-noite p-5 text-areia"><span className="flex-1 font-extrabold">{t('resources.open')}</span><Icon name="arrow" /></Link>}
            {tk.slug !== 'ia-no-dia-a-dia' && <Link href="/kit/calculadora" className="flex items-center gap-4 rounded-3xl bg-malaquite p-5 text-areia"><span className="flex-1 font-extrabold">{t('calc.title')}</span><Icon name="arrow" /></Link>}
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {tk.modules.filter((m) => m.challenge).map((m) => {
              const item = items.find((i) => i.type === m.challenge!.kitType);
              return (
                <li key={m.id}>
                  <Link href={item ? `/kit/${item.type}` : `/percursos/${tk.slug}/modulo/${m.order}?tab=desafio`} className="card flex h-full items-start gap-4 p-5 transition hover:border-malaquite">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold ${item ? 'bg-malaquite text-areia' : 'bg-areia'}`}>{item ? <Icon name="check" className="h-5 w-5" /> : m.order}</span>
                    <span className="flex-1"><span className="block font-extrabold">{tr(m.challenge!.kitTitle, locale)}</span><Bandeau tone={item ? 'malaquite' : 'filete'} className="mt-2">{item ? t('kit.available') : t('kit.pending')}</Bandeau></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
