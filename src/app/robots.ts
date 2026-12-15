import type { MetadataRoute } from 'next';
import { appUrl } from '@/lib/validate';

// robots.txt: os motores de busca indexam as páginas públicas; as áreas pessoais e da equipa ficam de fora.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin', '/formador', '/painel', '/perfil', '/kit', '/certificados', '/api/', '/media/',
          '/v/', '/autorizacao/', '/codigo-recuperacao', '/registo/consentimento', '/boas-vindas',
          '/teste-posicionamento', '/conta-suspensa', '/offline', '/offline-videos',
          '/percursos/*/modulo/', '/percursos/*/projeto', '/percursos/*/recursos',
        ],
      },
    ],
    sitemap: `${appUrl()}/sitemap.xml`,
    host: appUrl(),
  };
}
