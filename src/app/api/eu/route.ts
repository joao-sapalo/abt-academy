import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentUser } from '@/lib/auth';

// Exportação dos dados pessoais do utilizador (direito de acesso)
export async function GET() {
  const u = await currentUser();
  if (!u) return new NextResponse('Não autenticado', { status: 401 });
  const data = await db.user.findUnique({
    where: { id: u.id },
    select: {
      displayName: true, phone: true, email: true, birthDate: true, province: true, locale: true, createdAt: true, termsVersion: true, privacyVersion: true, remindersOptIn: true,
      sequenceViews: { select: { sequenceId: true, completed: true, positionSec: true, watchedSec: true, durationSec: true, updatedAt: true } },
      pushSubs: { select: { createdAt: true, lastUsedAt: true } },
      reminders: { select: { stage: true, channels: true, sentAt: true } },
      consents: { select: { parentName: true, relationship: true, grantedAt: true, withdrawnAt: true, mediaConsent: true, textVersion: true } },
      quizAttempts: { select: { moduleId: true, score: true, finishedAt: true } },
      challenges: { select: { challengeId: true, level: true, data: true, createdAt: true } },
      finalProjects: { select: { orientation: true, data: true, status: true, total: true, feedback: true } },
      certificates: { select: { code: true, level: true, issuedAt: true, revokedAt: true } },
      kitItems: { select: { title: true, content: true } },
      prompts: { select: { title: true, category: true, text: true } },
    },
  });
  return new NextResponse(JSON.stringify(data, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="abt-academy-os-meus-dados.json"' } });
}
