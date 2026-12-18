import { LegalPage } from '@/components/legal';
import { pageMetadata } from '@/lib/i18n';
export const generateMetadata = pageMetadata('meta.terms', {}, { path: '/termos' });
const TEXT = `Versão 2027-01.

### O serviço
A ABT Academy é uma formação online gratuita da ABT Foundation. A inscrição é gratuita. Algumas ferramentas externas usadas nos exercícios (assistentes de IA) têm as suas próprias condições de utilização e de idade, que deves respeitar.

### A tua conta
A conta é pessoal. Não partilhes a tua palavra-passe. Tens de ter pelo menos 13 anos; dos 13 aos 17 anos é necessária a autorização de um representante legal. No lançamento, as inscrições podem estar limitadas aos 18 anos ou mais.

### O teu trabalho
Os desafios e o projeto final são teus. Ao submetê-los, autorizas a equipa pedagógica a lê-los e a avaliá-los. Não os publicamos sem o teu acordo.

### Regras
- Submete o teu próprio trabalho. Cópias idênticas são recusadas.
- Não publiques dados pessoais de outras pessoas nos teus trabalhos.
- Não uses a imagem ou a voz de uma pessoa real sem autorização.

### Certificados
Os certificados são atestados da ABT Academy. Não são diplomas reconhecidos pelo Estado. Um certificado obtido de forma fraudulenta pode ser revogado.

### Alterações
Podemos atualizar estes termos. Avisamos-te no portal antes de uma alteração importante.`;
export default function Page() {
  return <LegalPage title="Termos de Utilização" text={TEXT} />;
}
