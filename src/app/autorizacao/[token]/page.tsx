import { db } from '@/lib/db';
import { sha256 } from '@/lib/crypto';
import { getT, pageMetadata } from '@/lib/i18n';
import { grantConsent, withdrawConsent } from '@/app/actions/auth';
import { ActionForm, Submit } from '@/components/client/form';

export const generateMetadata = pageMetadata('meta.consent', { robots: { index: false } });
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  const row = await db.parentalConsent.findUnique({ where: { tokenHash: sha256(token) }, include: { user: { select: { displayName: true } } } });
  if (!row || (!row.grantedAt && row.expiresAt < new Date())) return <div className="wrap py-16"><p className="error">{t('auth.badCode')}</p></div>;
  return (
    <div className="wrap max-w-2xl py-10">
      
      <h1 className="h2 mb-4">{t('auth.consentParentTitle')}</h1>
      <div className="card prose-abt space-y-3 p-6 text-[15px]">
        <p><strong>{row.user.displayName}</strong> pediu para se inscrever na ABT Academy, a formação online gratuita da ABT Foundation (inteligência artificial e competências digitais).</p>
        <p>Recolhemos apenas o necessário: o nome escolhido pelo jovem, o contacto, a data de nascimento, a província (opcional) e o progresso na formação. Não usamos reconhecimento facial, não publicamos o perfil, e o jovem não tem mensagens públicas.</p>
        <p>Os trabalhos submetidos ficam privados. Só a equipa pedagógica os pode ver. As imagens e vídeos do jovem só são usados com a autorização separada abaixo.</p>
        <p>Pode retirar esta autorização a qualquer momento através deste mesmo link: a conta é desativada.</p>
        <p className="text-sm muted">{t('common.legalDraft')} Versão {row.textVersion}.</p>
      </div>
      <div className="mt-6">
        {row.withdrawnAt ? (
          <p className="success">{t('auth.consentWithdrawn')}</p>
        ) : row.grantedAt ? (
          <ActionForm action={withdrawConsent}>
            <p className="success">{t('auth.consentDone')}</p>
            <input type="hidden" name="token" value={token} />
            <Submit className="btn-secondary">{t('auth.consentWithdraw')}</Submit>
          </ActionForm>
        ) : (
          <ActionForm action={grantConsent}>
            <input type="hidden" name="token" value={token} />
            <label className="flex items-start gap-3"><input type="checkbox" name="confirm" className="mt-1 h-5 w-5 accent-malaquite" required />
              <span>Declaro que sou {row.relationship} e representante legal de {row.user.displayName}, e autorizo a inscrição na ABT Academy nas condições acima.</span></label>
            <label className="flex items-start gap-3"><input type="checkbox" name="media" className="mt-1 h-5 w-5 accent-malaquite" />
              <span>{t('auth.consentMedia')}</span></label>
            <Submit>{t('auth.consentGrant')}</Submit>
          </ActionForm>
        )}
      </div>
    </div>
  );
}
