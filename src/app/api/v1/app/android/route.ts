import { ok } from '@/lib/api';

/**
 * Atualização da aplicação Android distribuída fora da Play Store: GET ?versionCode=<instalada>.
 * Configurado no .env do servidor: ANDROID_VERSION_CODE, ANDROID_VERSION_NAME, ANDROID_APK_URL,
 * ANDROID_MIN_VERSION_CODE (abaixo dela a atualização é obrigatória) e ANDROID_NOTES (opcional).
 */
export const GET = async (req: Request) => {
  const installed = Number(new URL(req.url).searchParams.get('versionCode')) || 0;
  const latest = Number(process.env.ANDROID_VERSION_CODE) || 0;
  const minimum = Number(process.env.ANDROID_MIN_VERSION_CODE) || 0;
  const apkUrl = process.env.ANDROID_APK_URL || '';
  if (!latest || !apkUrl || !/^https:\/\//.test(apkUrl)) return ok({ update: 'none', release: null });
  const update = installed < minimum ? 'required' : installed < latest ? 'optional' : 'none';
  return ok({
    update,
    release: { versionCode: latest, versionName: process.env.ANDROID_VERSION_NAME || String(latest), apkUrl, notes: process.env.ANDROID_NOTES || null },
  });
};
