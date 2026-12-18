import { LegalPage } from '@/components/legal';
import { pageMetadata } from '@/lib/i18n';
export const generateMetadata = pageMetadata('meta.privacy', {}, { path: '/privacidade' });
const TEXT = `Versão 2027-01. Esta política explica que dados a ABT Academy recolhe, para quê, e quais são os teus direitos. Aplica-se a Lei n.º 22/11, de 17 de junho, sobre a Proteção de Dados Pessoais.

### Quem é responsável
O responsável pelo tratamento é a ABT Foundation (denominação jurídica a confirmar após o registo: Fundação Africa Builds Tech). Contacto do encarregado de proteção de dados: [a definir].

### Que dados recolhemos (o mínimo necessário)
- O nome que escolhes mostrar (aparece no teu certificado).
- O teu telemóvel ou e-mail, para entrares e recuperares a conta.
- A tua data de nascimento, só para aplicar as regras de proteção de menores.
- A província (opcional), para estatísticas agregadas.
- O teu progresso: vídeos vistos (incluindo onde paraste e quanto viste), exercícios, quizzes, desafios, projeto final, certificados.
- Se ativares as notificações: o endereço técnico de notificação do teu navegador (não identifica o aparelho nem a tua localização).
- Para os 13–17 anos: o nome, a relação e o contacto do representante legal, e a prova da autorização (data e versão do texto).

Não recolhemos documentos de identidade nem fotografias de perfil, e não usamos reconhecimento facial.

### Para que usamos os dados
- Dar-te acesso à formação e guardar o teu progresso.
- Lembrar-te onde ficaste se parares de estudar (3, 7 e 14 dias, no máximo 3 mensagens por pausa): por notificação, se a ativaste, e por SMS ou e-mail só se o aceitaste no perfil. Podes desligar a qualquer momento em Perfil → Lembretes. Nunca enviamos lembretes a menores.
- Emitir certificados verificáveis.
- Melhorar a formação, com estatísticas agregadas e anónimas.
- Medir o impacto do programa (por exemplo, inquéritos aos 3 e 6 meses), só com o teu acordo.

### Quem vê os teus dados
Só tu e a equipa pedagógica e técnica da ABT Academy. A página pública de verificação de um certificado mostra apenas o nome no certificado, o percurso, o nível e a data. Não vendemos dados a ninguém.

### Onde ficam guardados
Os dados ficam guardados em servidores [localização a definir]. Se os dados forem guardados fora de Angola, a transferência cumprirá as condições da Lei n.º 22/11, incluindo a eventual autorização da autoridade competente.

### Durante quanto tempo
Enquanto a tua conta estiver ativa. Se apagares a conta, os dados pessoais são apagados e os certificados são revogados. Os registos técnicos de segurança são conservados durante [prazo a definir].

### Os teus direitos
Podes consultar, corrigir, descarregar e apagar os teus dados a qualquer momento, na página Perfil. O representante legal de um menor pode retirar a autorização através do link recebido.

### Segurança
As palavras-passe são cifradas, as ligações são protegidas (HTTPS) e o acesso da equipa é limitado e registado.`;
export default function Page() {
  return <LegalPage title="Política de Privacidade" text={TEXT} />;
}
