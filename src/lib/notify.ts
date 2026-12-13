import 'server-only';

// Envio de SMS e e-mail com prestador configurável (ver .env.example).
// "console": os códigos aparecem nos registos do servidor (desenvolvimento e testes).

export async function sendSms(to: string, text: string) {
  const p = process.env.SMS_PROVIDER || 'console';
  if (p === 'console') {
    console.log(`[SMS → ${to}] ${text}`);
    return true;
  }
  if (p === 'http') {
    const r = await fetch(process.env.SMS_HTTP_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.SMS_HTTP_TOKEN}` },
      body: JSON.stringify({ to, from: process.env.SMS_SENDER, text }),
    });
    if (!r.ok) console.error('SMS falhou', r.status);
    return r.ok;
  }
  throw new Error(`SMS_PROVIDER desconhecido: ${p}`);
}

export async function sendEmail(to: string, subject: string, text: string) {
  const p = process.env.EMAIL_PROVIDER || 'console';
  if (p === 'console') {
    console.log(`[E-MAIL → ${to}] ${subject}\n${text}`);
    return true;
  }
  if (p === 'smtp-http') {
    const r = await fetch(process.env.EMAIL_HTTP_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.EMAIL_HTTP_TOKEN}` },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    });
    return r.ok;
  }
  throw new Error(`EMAIL_PROVIDER desconhecido: ${p}`);
}

export async function sendTo(contact: string, subject: string, text: string) {
  return contact.includes('@') ? sendEmail(contact, subject, text) : sendSms(contact, text);
}
