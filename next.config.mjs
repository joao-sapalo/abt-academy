import { fileURLToPath } from 'node:url';
const prod = process.env.NODE_ENV === 'production';
// HTTPS obrigatório só quando o portal está publicado em https (APP_URL); em testes locais (http://localhost) quebraria a página
const https = prod && (process.env.APP_URL || '').startsWith('https://');

// Política de conteúdo: só scripts, estilos e ligações do próprio portal.
// Vídeos e imagens de capa podem vir de um CDN (https). 'unsafe-inline' é exigido pelos scripts de arranque do Next.js;
// 'unsafe-eval' só em desenvolvimento (recarregamento a quente).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${prod ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https:${prod ? '' : ' ws:'}`,
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(https ? ['upgrade-insecure-requests'] : []),
].join('; ');

const security = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // HTTPS obrigatório durante 2 anos
  ...(https ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
];

// Páginas com dados pessoais, códigos ou áreas da equipa: nunca guardadas em cache (navegador, proxy ou modo offline)
const noStore = [{ key: 'Cache-Control', value: 'private, no-store, max-age=0' }];
const PRIVATE = ['/admin/:path*', '/formador/:path*', '/perfil', '/codigo-recuperacao', '/registo/:path*', '/entrar', '/recuperar', '/autorizacao/:path*', '/api/:path*'];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Compilação para publicar sem compilar no servidor (scripts/publicar-remoto.sh): pasta autónoma com as dependências usadas
  // A raiz é esta pasta (há outro package-lock.json mais acima, que o Next.js tomaria pela raiz)
  ...(process.env.NEXT_OUTPUT === 'standalone' ? {
        output: 'standalone',
        outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
      } : {}),
  experimental: { serverActions: { bodySizeLimit: '2mb' } },
  async headers() {
    return [
      { source: '/(.*)', headers: security },
      ...PRIVATE.map((source) => ({ source, headers: noStore })),
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};
export default nextConfig;
