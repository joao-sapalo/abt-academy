import Link from 'next/link';
import { Logo, FoundationLogo, Icon } from './ui';
import { getT, getLocale, LOCALES } from '@/lib/i18n';
import { currentUser } from '@/lib/auth';
import { setLocale } from '@/app/actions/prefs';
import { logout } from '@/app/actions/auth';
import { LogoutForm } from '@/components/client/pwa';

export async function LocaleSwitch({ dark = false }: { dark?: boolean }) {
  const l = await getLocale();
  return (
    <form action={setLocale} className="flex gap-1" aria-label="Língua">
      {LOCALES.map((x) => (
        <button key={x} name="locale" value={x} className={`rounded px-1.5 py-1 text-xs font-bold uppercase ${x === l ? (dark ? 'bg-areia text-noite' : 'bg-noite text-areia') : dark ? 'text-areia/70' : 'text-ardosia'}`} aria-pressed={x === l}>
          {x}
        </button>
      ))}
    </form>
  );
}

export async function Header() {
  const t = await getT();
  const u = await currentUser();
  return (
    <header className="sticky top-0 z-30 border-b border-filete bg-papel/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">{t('nav.skip')}</a>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href={u ? '/painel' : '/'} aria-label="ABT Academy — início"><Logo className="h-8 w-auto sm:h-10" /></Link>
        <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
          {u ? (
            <>
              <Link href="/painel">{t('nav.dashboard')}</Link>
              <Link href="/percursos">{t('nav.tracks')}</Link>
              <Link href="/kit">{t('nav.kit')}</Link>
              <Link href="/certificados">{t('nav.certificates')}</Link>
              {u.role !== 'LEARNER' && <Link href="/formador">{t('nav.trainer')}</Link>}
              {u.role === 'ADMIN' && <Link href="/admin">{t('nav.admin')}</Link>}
            </>
          ) : (
            <>
              <Link href="/percursos">{t('nav.tracks')}</Link>
              <Link href="/sobre">{t('nav.about')}</Link>
              <Link href="/verificar">{t('nav.verify')}</Link>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block"><LocaleSwitch /></div>
          {u ? (
            <>
              <Link href="/perfil" className="hidden h-10 w-10 items-center justify-center rounded-full bg-areia font-bold md:flex" aria-label={t('nav.profile')}>
                {u.displayName.slice(0, 1).toUpperCase()}
              </Link>
              <LogoutForm action={logout} className="hidden md:block" buttonClassName="text-sm font-bold text-ardosia" label={t('nav.logout')} />
            </>
          ) : (
            <>
              <Link href="/entrar" className="px-2 text-sm font-bold">{t('nav.login')}</Link>
              <Link href="/registo" className="btn-primary btn-sm">{t('nav.register')}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/** Navegação inferior no telemóvel (utilizador com sessão). */
export async function BottomNav() {
  const u = await currentUser();
  if (!u || u.status !== 'ACTIVE') return null;
  const t = await getT();
  const items = [
    ['/painel', 'home', t('nav.dashboard')],
    ['/percursos', 'book', t('nav.tracks')],
    ['/kit', 'kit', t('nav.kit')],
    ['/certificados', 'award', t('nav.certificates')],
    ['/perfil', 'user', t('nav.profile')],
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-filete bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Navegação principal">
      <ul className="grid grid-cols-5">
        {items.map(([href, icon, label]) => (
          <li key={href}>
            <Link href={href} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-ardosia">
              <Icon name={icon} className="h-6 w-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer() {
  const t = await getT();
  return (
    <footer className="mt-16 bg-noite pb-24 pt-10 text-areia md:pb-10">
      <div className="wrap grid gap-8 sm:grid-cols-[1fr_auto]">
        <div>
          <FoundationLogo variant="dark" className="h-9 w-auto" />
          <p className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-areia/80">{t('brand.program')}</p>
          <p className="mt-1 text-sm text-areia/60">{t('brand.signature')}</p>
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          <LocaleSwitch dark />
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-areia/80">
            <li><Link href="/privacidade">{t('footer.privacy')}</Link></li>
            <li><Link href="/termos">{t('footer.terms')}</Link></li>
            <li><Link href="/faq">{t('footer.faq')}</Link></li>
            <li><Link href="/verificar">{t('nav.verify')}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
