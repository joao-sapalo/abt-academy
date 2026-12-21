# ABT Academy: ponto de situação

Atualizado a 21 de dezembro de 2026.

## Resumo

| Peça | Estado |
|---|---|
| Portal web | **No ar** em https://academy.africabuildstech.ao |
| API da aplicação móvel (`/api/v1`) | **No ar** em https://academy.africabuildstech.ao/api/v1 |
| Aplicação Android 1.1.0 | **Publicada** em https://academy.africabuildstech.ao/app/ABT-Academy-1.1.0.apk. Ainda não foi testada num telemóvel real |
| Conta de administração | Criada. O titular tem de mudar a palavra-passe temporária no primeiro acesso |
| Lembretes diários | Não agendados |
| Cópias de segurança da base de dados | Não agendadas |
| Notificações push na aplicação (FCM) | Não feitas |

## Portal e API

- Repositório: github.com/joao-sapalo/abt-academy, ramo `main`. Último commit: `573c465`.
- Tecnologia: Next.js 15, React 19, Prisma 6, PostgreSQL.
- **Conteúdos em produção:**
  - percursos «IA no Dia a Dia», «Gestor de Redes Sociais» e «Design e Conteúdo» abertos; os restantes aparecem como «Brevemente»;
  - vídeos dos três percursos importados: IA (9 + apresentação), Gestor de Redes Sociais (8, falta o 06) e Design e Conteúdo (8 + apresentação + projeto final);
  - página inicial com o vídeo de apresentação dos formadores virtuais (Vitória, Florbela e Elísio) e o botão para descarregar a aplicação Android;
  - não há contas de demonstração (`SEED_DEMO=false`).
- **API v1:**
  - autenticação com sessão de acesso (1 hora) e de renovação (60 dias, trocada a cada uso);
  - estudo: vídeos com progresso real, exercícios, quiz e desafios;
  - Starter Kit, prompts e projeto final;
  - certificados, perfil, contestações de notas e aviso de versão do APK.
  - Documentação: `docs/API-MOVEL.md` e `/api/v1/openapi.json`.
- **Testes:** 25 unitários (`npm test`) e 31 com base de dados (`npm run test:db`), todos a passar no último commit.

## Servidor (cPanel com CloudLinux e LiteSpeed)

- O portal partilha a conta com aplicações que já estão em produção: restaurante (cozinha, caixa, menu e API), `api.africabuildstech.ao` e o site principal.
- **Limite de processos da conta:** cerca de 100. Não pode ser aumentado.
  - Com tudo ligado, a conta fica entre 73 e 82 processos.
  - A Academy usa cerca de 9, graças às afinações descritas em `docs/PUBLICAR-CPANEL.md` §7b.
- **Publicação:** compila-se no computador e envia-se o pacote pronto (`scripts/publicar-remoto.sh`). Nunca se compila nem se corre `npm install` no servidor.
- **HTTPS obrigatório** na Academy, na cozinha e na caixa do restaurante, pela regra no `.htaccess` de cada domínio.
  - Sem essa regra, o LiteSpeed abria uma cópia da aplicação para `http://` e outra para `https://`.
  - Retirar essas cópias libertou cerca de 22 processos.
- O APK fica na pasta pública do domínio e é entregue pelo servidor web, sem passar pela aplicação Node.

## Aplicação móvel

- Projeto Expo / React Native, no computador do João: `OneDrive\Documentos\abt-academy-mobile`.
  - Só tem histórico git local, sem repositório remoto. Último commit: `8ae92ee`.
- Versão 1.1.0 (versionCode 2), ligada a `https://academy.africabuildstech.ao/api`.
- Compilação na nuvem da Expo (EAS), com a chave de assinatura guardada lá.
  - Cada versão nova instala-se por cima da anterior.
- O APK de 18/12 (versão 1.0.0) aponta para um endereço que não existe e **não deve ser distribuído**.

## O que falta

1. **Testar o APK num Android real:** criar conta, código de recuperação, objetivo, vídeo, quiz e desafio do módulo 1, Kit, perfil.
2. **Agendar as cópias de segurança da base de dados** (`scripts/backup.sh`). Não pode gastar a margem de processos da conta.
3. **Agendar os lembretes diários.**
   - O script precisa do código-fonte e do `tsx`, que não vão no pacote publicado.
   - Opções: correr a partir de outro computador pelo túnel SSH, ou empacotar o script.
4. **Gestor de Redes Sociais, vídeo 06:** o ficheiro original está danificado e precisa de nova exportação.
5. **Notificações na aplicação:** registar o token do Firebase Cloud Messaging e enviar a partir do servidor.
6. **Repositório remoto para a aplicação móvel.**
7. **Segurança das outras aplicações da conta:** há palavras-passe reutilizadas entre aplicações; devem ser mudadas.
8. **Limpeza:** o subdomínio `api.academy.africabuildstech.ao` e uma base antiga `…_abt-academy` não são usados pela Academy. Confirmar com o dono antes de apagar.
