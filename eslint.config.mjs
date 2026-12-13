import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'public/sw.js', 'producao-video/**', 'video/**', 'scripts/**', 'next-env.d.ts'] },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    // Imagens leves (SVG da charte, WebP) servidas tal como estão, também offline pelo service worker
    rules: { '@next/next/no-img-element': 'off' },
  },
  {
    // Scripts de carga: leem JSON sem tipos
    files: ['prisma/**'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
  {
    // Arranque do Passenger (cPanel): CommonJS
    files: ['app.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
];

export default config;
