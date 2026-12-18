import { appUrl } from '@/lib/validate';

/** Dados estruturados (schema.org) para o Google. «<» escapado: o texto nunca fecha a etiqueta. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export const organizationLd = () => ({
  '@type': 'EducationalOrganization',
  '@id': `${appUrl()}/#organizacao`,
  name: 'ABT Academy',
  url: appUrl(),
  logo: `${appUrl()}/icons/icon-512.png`,
  slogan: 'Aprende. Cria. Transforma.',
  parentOrganization: { '@type': 'NGO', name: 'ABT Foundation' },
  areaServed: { '@type': 'Country', name: 'Angola' },
});

export function courseLd(c: { slug: string; name: string; description: string; modules: number; hours?: string | null }) {
  const h = c.hours?.match(/\d+/)?.[0];
  return {
    '@type': 'Course',
    '@id': `${appUrl()}/percursos/${c.slug}#curso`,
    name: c.name,
    description: c.description,
    url: `${appUrl()}/percursos/${c.slug}`,
    inLanguage: ['pt', 'fr', 'en'],
    isAccessibleForFree: true,
    provider: { '@id': `${appUrl()}/#organizacao` },
    educationalCredentialAwarded: 'Certificado ABT Academy (Conclusão, Competência, Excelência)',
    numberOfCredits: c.modules,
    offers: [{ '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'AOA' }],
    hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: 'Online', ...(h ? { courseWorkload: `PT${h}H` } : {}) }],
  };
}
