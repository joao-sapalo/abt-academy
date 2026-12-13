import { getT, pageMetadata } from '@/lib/i18n';
import { FoundationLogo, Bandeau, ButtonLink } from '@/components/ui';
export const generateMetadata = pageMetadata('meta.about');
export default async function Page() {
  const t = await getT();
  return (
    <div className="wrap max-w-3xl py-10">
      <p className="eyebrow">ABT Academy</p>
      <h1 className="h2 mt-2">{t('brand.initiative')}</h1>
      <p className="mt-4 text-[17px]">A ABT Academy é o programa de formação gratuita da ABT Foundation, a área de impacto do ecossistema Africa Builds Tech. Ensina os jovens a usar a inteligência artificial e as ferramentas digitais para estudar, trabalhar, encontrar oportunidades, criar e empreender.</p>
      <p className="mt-4 text-[17px]">A formação está organizada por profissões, não por ferramentas. Cada módulo parte de um problema concreto, mostra a solução no telemóvel, põe o jovem a praticar e termina com um desafio.</p>
      <h2 className="h3 mt-10">ABT Foundation</h2>
      <ul className="mt-3 space-y-2">
        <li className="flex items-center gap-3"><Bandeau tone="malaquite">Academy</Bandeau> Formação gratuita</li>
        <li className="flex items-center gap-3"><Bandeau tone="filete">Accelerator</Bandeau> Acompanhamento de projetos até ao mercado</li>
        <li className="flex items-center gap-3"><Bandeau tone="filete">Desafios</Bandeau> Desafios de empresas resolvidos por equipas de estudantes</li>
      </ul>
      <div className="mt-10 rounded-3xl bg-noite p-6"><FoundationLogo variant="dark" className="h-10 w-auto" /><p className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-areia/80">{t('brand.signature')}</p></div>
      <ButtonLink href="/registo" className="mt-8">{t('home.ctaStart')}</ButtonLink>
    </div>
  );
}
