import { PageTitle } from '@/components/ui';
import { supportWhatsapp } from '@/lib/validate';
import { pageMetadata } from '@/lib/i18n';
export const generateMetadata = pageMetadata('meta.faq');
// O número de WhatsApp vem de SUPPORT_WHATSAPP, lido no servidor em cada pedido (não no build)
export const dynamic = 'force-dynamic';
const QA = [
  ['Esqueci-me da palavra-passe. E agora?', 'Usa «Esqueci a palavra-passe» na página de entrada, com o código de recuperação que guardaste na inscrição. Perdeste também o código? Fala connosco pelo WhatsApp da ABT Academy: depois de confirmarmos a tua identidade, damos-te uma palavra-passe temporária.'],
  ['A formação é mesmo grátis?', 'Sim. A inscrição, os vídeos, os exercícios e os certificados são gratuitos.'],
  ['Preciso de computador?', 'Não. A ABT Academy foi feita para o telemóvel. Podes instalá-la no ecrã inicial.'],
  ['Como poupo dados móveis?', 'Ativa o modo poupança de dados no teu perfil: os vídeos passam para 240p. Quando tiveres Wi-Fi, guarda os vídeos offline e vê-os depois sem gastar dados.'],
  ['Que ferramenta de IA tenho de usar?', 'Nenhuma é obrigatória. Ensinamos as capacidades da IA; podes usar o assistente gratuito que preferires.'],
  ['Que certificados posso obter?', 'Conclusão (percurso essencial realizado), Competência (quizzes com 80 % ou mais, desafios completos e projeto final com 70/100 ou mais) e Excelência (projeto final com 90/100 ou mais, selecionado por um júri).'],
  ['Os certificados são diplomas?', 'Não. São atestados da ABT Academy, verificáveis por código QR. Não são diplomas reconhecidos pelo Estado.'],
  ['Quem corrige os meus desafios?', 'Os desafios são verificados automaticamente e tu fazes a tua autoavaliação. Uma amostra é revista pela equipa. O projeto final é sempre avaliado por um formador.'],
  ['Já sei usar a IA. Tenho de fazer o tronco comum?', 'Podes fazer o teste de posicionamento. Com 80 % ou mais, ficas dispensado do tronco comum para a certificação das especializações.'],
];
export default function Page() {
  const wa = supportWhatsapp('Olá! Tenho uma pergunta sobre a ABT Academy.');
  return (
    <div className="wrap max-w-3xl py-10">
      <PageTitle title="Perguntas frequentes" />
      <div className="space-y-3">{QA.map(([q, a]) => <details key={q} className="card p-5"><summary className="cursor-pointer font-extrabold">{q}</summary><p className="mt-2">{a}</p></details>)}</div>
      {wa && (
        <div className="card mt-6 p-5">
          <p className="font-extrabold">Não encontraste a resposta?</p>
          <p className="mt-1">Fala connosco pelo WhatsApp da ABT Academy.</p>
          <a className="btn-secondary mt-3" href={wa.href} target="_blank" rel="noopener noreferrer">WhatsApp · {wa.display}</a>
        </div>
      )}
    </div>
  );
}
