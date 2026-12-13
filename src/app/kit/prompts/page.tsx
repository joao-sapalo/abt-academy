import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, getLocale, labelOf } from '@/lib/i18n';
import { tr } from '@/lib/content';
import { savePrompt, deletePrompt, adoptStarter } from '@/app/actions/kit';
import { CopyButton } from '@/components/client/kit';
import { Bandeau, Icon } from '@/components/ui';

const CATS = ['Estudo', 'Trabalho', 'Emprego', 'Negócio', 'Conteúdos', 'Redes sociais', 'Problemas', 'Vida pessoal'];
export default async function Page({ searchParams }: { searchParams: Promise<{ cat?: string; edit?: string }> }) {
  const u = await requireUser();
  const [t, locale, sp] = await Promise.all([getT(), getLocale(), searchParams]);
  const mine = await db.promptItem.findMany({ where: { userId: u.id, ...(sp.cat ? { category: sp.cat } : {}) }, orderBy: { updatedAt: 'desc' } });
  const open = await db.track.findMany({ where: { status: 'AVAILABLE' }, orderBy: { order: 'asc' }, select: { slug: true, title: true } });
  const all = await db.starterPrompt.findMany({ where: { track: { in: open.map((x) => x.slug) } }, orderBy: [{ module: 'asc' }] });
  const groups = open.map((tk) => ({ tk, items: all.filter((s) => s.track === tk.slug) })).filter((g) => g.items.length);
  const editing = sp.edit ? mine.find((m) => m.id === sp.edit) : null;
  const L = { copy: t('kit.copy'), copied: t('kit.copied') };
  return (
    <div className="wrap max-w-4xl py-8">
      <Link href="/kit" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-ardosia"><Icon name="back" className="h-4 w-4" />{t('kit.title')}</Link>
      <h1 className="h2">{t('kit.prompts')}</h1>
      <Link href="/kit/cria" className="mt-4 flex items-center gap-4 rounded-2xl bg-malaquite p-4 text-areia">
        <span className="flex gap-1">{['C', 'R', 'I', 'A'].map((k) => <span key={k} className="flex h-8 w-8 items-center justify-center rounded-md bg-areia/15 font-extrabold">{k}</span>)}</span>
        <span className="flex-1 font-extrabold">{t('cria.open')}</span><Icon name="arrow" />
      </Link>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/kit/prompts" className={`rounded-full px-3 py-1.5 text-sm font-bold ${!sp.cat ? 'bg-noite text-areia' : 'bg-white border border-filete'}`}>{t('kit.all')}</Link>
        {CATS.map((c) => <Link key={c} href={`/kit/prompts?cat=${encodeURIComponent(c)}`} className={`rounded-full px-3 py-1.5 text-sm font-bold ${sp.cat === c ? 'bg-noite text-areia' : 'border border-filete bg-white'}`}>{labelOf(t, 'promptCat', c)}</Link>)}
      </div>

      <form action={savePrompt} className="card mt-6 space-y-3 p-5">
        <p className="h3">{editing ? t('kit.edit') : t('kit.addPrompt')}</p>
        <input type="hidden" name="id" value={editing?.id ?? ''} />
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <input className="field" name="title" placeholder={t('kit.titleField')} defaultValue={editing?.title} />
          <select className="field" name="category" defaultValue={editing?.category ?? 'Estudo'}>{CATS.map((c) => <option key={c} value={c}>{labelOf(t, 'promptCat', c)}</option>)}</select>
        </div>
        <textarea className="field min-h-[120px]" name="text" placeholder={t('kit.textField')} defaultValue={editing?.text} required />
        <button className="btn-primary btn-sm">{t('kit.save')}</button>
      </form>

      <ul className="mt-6 space-y-3">
        {mine.map((p) => (
          <li key={p.id} className="card p-5">
            <div className="flex items-start justify-between gap-3"><p className="font-extrabold">{p.title}</p><Bandeau tone="filete">{labelOf(t, 'promptCat', p.category)}</Bandeau></div>
            <p className="mt-2 whitespace-pre-line text-[15px]">{p.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton text={p.text} labels={L} />
              <Link href={`/kit/prompts?edit=${p.id}`} className="btn-quiet btn-sm">{t('kit.edit')}</Link>
              <form action={deletePrompt}><input type="hidden" name="id" value={p.id} /><button className="btn-quiet btn-sm">{t('kit.delete')}</button></form>
            </div>
          </li>
        ))}
      </ul>

      {groups.map(({ tk, items: starters }) => (<section key={tk.slug}>
      <h2 className="h3 mb-3 mt-10">{t('kit.starter')}{groups.length > 1 && <span className="block text-sm font-bold text-ardosia">{tr(tk.title, locale)}</span>}</h2>
      <ul className="space-y-3">
        {starters.map((s) => (
          <li key={s.id} className="card p-5">
            <div className="flex items-start justify-between gap-3"><p className="font-extrabold">{tr(s.title, locale)}</p><Bandeau tone="filete">{labelOf(t, 'promptCat', s.category)}</Bandeau></div>
            <p className="mt-2 whitespace-pre-line text-[15px] text-ardosia">{tr(s.text, locale)}</p>
            <div className="mt-3 flex gap-2">
              <CopyButton text={tr(s.text, locale)} labels={L} />
              <form action={adoptStarter}><input type="hidden" name="id" value={s.id} /><button className="btn-secondary btn-sm">{t('kit.addToMine')}</button></form>
            </div>
          </li>
        ))}
      </ul>
      </section>))}
    </div>
  );
}
