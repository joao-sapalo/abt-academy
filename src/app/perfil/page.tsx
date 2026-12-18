import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getT, pageMetadata } from '@/lib/i18n';
import { saveProfile, changePassword, deleteAccount, setReminders } from '@/app/actions/profile';
import { PushToggle } from '@/components/client/push';
import { pushPublicKey } from '@/lib/push';
import { ageOn } from '@/lib/validate';
import { logout, regenerateRecoveryCode } from '@/app/actions/auth';
import { LogoutForm } from '@/components/client/pwa';
import { ActionForm, Submit } from '@/components/client/form';
import { PageTitle } from '@/components/ui';

export const generateMetadata = pageMetadata('meta.profile');
export default async function Page() {
  const u = await requireUser();
  const t = await getT();
  const consent = await db.parentalConsent.findFirst({ where: { userId: u.id, grantedAt: { not: null } }, orderBy: { grantedAt: 'desc' } });
  return (
    <div className="wrap max-w-2xl space-y-6 py-8">
      <PageTitle title={t('profile.title')} />
      <ActionForm action={saveProfile} className="card space-y-4 p-6">
        <div><label className="label" htmlFor="name">{t('auth.name')}</label><input className="field" id="name" name="name" defaultValue={u.displayName} /><p className="help">{t('auth.nameHelp')}</p></div>
        <p className="text-sm muted">{u.phone ?? u.email}</p>
        <div><label className="label" htmlFor="locale">{t('profile.language')}</label>
          <select className="field" id="locale" name="locale" defaultValue={u.locale}><option value="pt">Português</option><option value="fr">Français</option><option value="en">English</option></select></div>
        <label className="flex items-start gap-3"><input type="checkbox" name="dataSaver" defaultChecked={u.dataSaver} className="mt-1 h-5 w-5 accent-malaquite" /><span>{t('profile.dataSaver')}</span></label>
        <Submit className="btn-primary">{t('profile.save')}</Submit>
      </ActionForm>
      {ageOn(u.birthDate) >= 18 && (
        <section className="card space-y-4 p-6" aria-labelledby="lembretes">
          <div><p id="lembretes" className="h3">{t('profile.reminders')}</p><p className="mt-1 text-sm muted">{t('profile.remindersLead')}</p></div>
          {pushPublicKey() && <PushToggle publicKey={pushPublicKey()!} labels={{ on: t('profile.pushOn'), off: t('profile.pushOff'), enabled: t('profile.pushEnabled'), blocked: t('profile.pushBlocked'), unsupported: t('profile.pushUnsupported') }} />}
          <ActionForm action={setReminders} className="space-y-3 border-t border-filete pt-4">
            <label className="flex items-start gap-3"><input type="checkbox" name="remindersOptIn" defaultChecked={u.remindersOptIn} className="mt-1 h-5 w-5 accent-malaquite" /><span>{u.phone ? t('profile.remindersSms') : t('profile.remindersEmail')}</span></label>
            <Submit className="btn-secondary btn-sm">{t('common.save')}</Submit>
          </ActionForm>
        </section>
      )}
      <ActionForm action={changePassword} className="card space-y-4 p-6">
        <p className="h3">{t('profile.changePassword')}</p>
        <input className="field" name="current" type="password" placeholder={t('auth.password')} autoComplete="current-password" />
        <input className="field" name="password" type="password" placeholder={t('auth.newPassword')} autoComplete="new-password" />
        <Submit className="btn-secondary">{t('common.save')}</Submit>
      </ActionForm>
      <ActionForm action={regenerateRecoveryCode} className="card space-y-4 p-6">
        <p className="h3">{t('auth.recoveryCode')}</p>
        <p className="text-sm muted">{u.recoveryHash ? t('profile.recoveryHas') : t('profile.recoveryNone')}</p>
        <input className="field" name="current" type="password" placeholder={t('auth.password')} autoComplete="current-password" />
        <Submit className="btn-secondary">{t('profile.recoveryNew')}</Submit>
      </ActionForm>
      {consent && <div className="card p-6"><p className="h3">{t('profile.consent')}</p><p className="mt-1 text-sm">{consent.parentName} ({consent.relationship}) · {consent.grantedAt?.toLocaleDateString('pt-PT')}</p></div>}
      <div className="card space-y-4 p-6">
        <a href="/api/eu" className="btn-quiet">{t('profile.export')}</a>
        <ActionForm action={deleteAccount} className="space-y-3 border-t border-filete pt-4">
          <p className="h3">{t('profile.delete')}</p>
          <p className="text-sm muted">{t('profile.deleteConfirm')}</p>
          <input className="field" name="confirm" autoComplete="off" />
          <Submit className="btn-secondary">{t('profile.delete')}</Submit>
        </ActionForm>
      </div>
      <LogoutForm action={logout} buttonClassName="btn-quiet w-full" label={t('nav.logout')} />
    </div>
  );
}
