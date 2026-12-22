# Saturno e Gusta Labs

Portfólio multipágina de Gustavo Gomes e painel privado para manter o conteúdo. A aplicação usa Next.js App Router, React, TypeScript e Supabase. As páginas públicas consultam somente o conteúdo liberado. O painel usa a sessão do Supabase Auth e as mesmas regras de autorização do PostgreSQL.

## Início rápido

Requer Node.js 22 ou superior e pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abra http://localhost:3000. Sem variáveis do Supabase, as páginas públicas mostram a cópia do conteúdo original. O painel e o envio de contato dependem de um backend configurado.

O conteúdo publicado sem banco fica em `src/lib/initial.json`. Edite esse arquivo e publique de novo para atualizar o site. Experiência e currículo aparecem quando têm registros com visibilidade `publico`. Se o Supabase for configurado, o conteúdo do banco prevalece. Se o banco não responder, as páginas públicas usam essa cópia e o painel fica indisponível. Para levar esse conteúdo a um banco novo, rode `supabase/carga/conteudo-publicado.sql` uma única vez, depois das migrações. A carga sobrescreve edições feitas no painel.

## Supabase para desenvolvimento

1. Inicie o Docker e rode `pnpm exec supabase start` nesta pasta. A CLI usa `supabase/config.jsonc` e aplica as migrações. Use as chaves que a CLI informar.
2. Copie `.env.example` para `.env.local`. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Use um único endereço local em todo o fluxo. O Supabase local está configurado para `http://127.0.0.1:3000`, portanto use esse endereço também em `NEXT_PUBLIC_SITE_URL` e no navegador.
3. Configure `SUPABASE_SECRET_KEY` apenas no servidor para convites, escrita de anexos e envio de contato. O contato também requer as duas chaves Turnstile e um valor aleatório independente de pelo menos 32 bytes para `CONTACT_RATE_SECRET`. Autorize o host da aplicação no Turnstile. No Vercel, o limite usa o IP encaminhado pela plataforma quando disponível. Nos demais casos, a chave do limite é derivada do e-mail.
4. Crie sua primeira conta em **Authentication → Users** no Studio. Depois de confirmar o e-mail, crie o perfil inicial pelo SQL Editor. Substitua o endereço pelo da conta que acabou de criar.

```sql
insert into public.profiles(id, email, access_role)
select id, email, 'OWNER'
from auth.users
where lower(email) = lower('seu-email@example.com')
  and email_confirmed_at is not null
  and not is_anonymous;
```

5. Abra `/estacao`, entre e gerencie o portfólio pelo painel. Use o capturador de e-mail local listado pela CLI para testar os convites e a recuperação.

## Conteúdo e permissões

- A tabela `entries` reúne projetos, ferramentas, categorias, tecnologias, experiências, formação, certificações e conteúdo do site. O catálogo filtra por grupo e etiquetas. As categorias e tecnologias cadastradas servem de sugestões no editor.
- Edite os registros de site `inicio`, `sobre`, `laboratorio` e `contato`. Em `contato`, use o campo principal para o e-mail e o campo correspondente para LinkedIn.
- Em **Gerenciar currículo**, use a visibilidade do registro `curriculo` para publicar ou retirar a página e o PDF. A página usa a experiência, a formação e as certificações públicas do CMS. Envie o PDF aprovado e marque a opção de publicação. Ao enviar uma nova versão pública, a anterior fica no acervo privado.
- Use **Adicionar recurso** para cadastrar itens no Gusta Labs. Escolha a categoria, informe os links ou anexe arquivos. Novos registros começam privados. A visibilidade **Público** inclui o recurso na vitrine em `/laboratorio`. A visibilidade dos arquivos é configurada no upload.
- Para publicar um projeto, selecione **Público**. Para colocá-lo na home, marque **Mostrar em destaque**. Mantenha o identificador se quiser preservar a URL. O menor número no campo Ordem aparece primeiro.
- Os anexos ficam em bucket privado. Somente o servidor grava e remove arquivos após validar a permissão do editor. A publicação de um anexo exige a seleção correspondente no upload e um registro pai público. A rota de download consulta as permissões do Supabase a cada requisição e serve o conteúdo sem cache. As validações aceitam PNG, JPEG, WebP, PDF e ZIP de até 3,5 MiB.
- `pnpm storage:orphans` consulta até 100 órfãos do bucket com mais de 24 horas. Para remover o lote confirmado, execute `pnpm storage:orphans --apply`. A limpeza usa a API do Storage para remover os objetos.
- **OWNER** gerencia perfis, funções, concessões individuais e conteúdo. **ADMIN** opera o CMS. **USER** vê conteúdo privado concedido e administra as próprias preferências e favoritos. O banco confirma a sessão, o segundo fator quando configurado e a concessão, conforme a operação.
- Os convites são feitos por OWNER. As contas autenticadas também precisam de um perfil autorizado. TOTP usa aplicativo autenticador. Minha conta permite ver as sessões e encerrar as demais.
- O OWNER consulta mensagens de contato e o histórico administrativo em **Atividade e mensagens**.
- `feedbacks` guarda dados do formulário legado. A tabela tem RLS, sem políticas públicas, e os papéis da API pública não têm privilégios sobre ela. O formulário atual grava em `contact_messages`.

## Homologação e implantação

O [guia do domínio oficial](docs/dominio-oficial.md) reúne as configurações para `gustavogomes.dev.br`, Resend, Supabase, Vercel e Turnstile.

O [relatório da Etapa 6](docs/homologacao-etapa-6.md) registra as verificações, os campos de configuração manual e os bloqueios de publicação.

O projeto `gustavo-portfolio` foi usado para verificar o banco e a API hospedados. As versões em `supabase/migrations/` refletem o histórico registrado pelo Supabase.

1. Revise as tabelas e políticas do destino e faça backup antes de aplicar mudanças em um banco existente. Em um projeto vazio de homologação, vincule com `pnpm exec supabase link --project-ref <referência>`. Confira `pnpm exec supabase db push --linked --dry-run` e aplique com `pnpm exec supabase db push --linked`. A migração de portfólio insere os registros iniciais e preserva conflitos por tipo e identificador.
2. Em **Authentication → URL Configuration**, configure a URL canônica e permita o destino exato `/estacao/confirmar` no ambiente correspondente. Desabilite cadastros públicos e anônimos. Use senha mínima de 12 caracteres, exija a senha atual para alterações iniciadas pelo painel e habilite TOTP. Use validade de 3.600 segundos para o token de acesso e rotação de refresh tokens. Os limites nativos por inatividade e duração total de sessão dependem do plano.
3. Em **Authentication → Emails → SMTP Settings**, configure o host, a porta, o usuário, a senha ou token e o nome e endereço verificado do remetente. Desative o rastreamento de cliques no provedor SMTP para preservar os links de autenticação. Em **Templates**, copie `confirmation.html`, `invite.html`, `recovery.html` e `password-changed.html` para **Confirm sign up**, **Invite user**, **Reset password** e **Password changed**, respectivamente. Ative a notificação de alteração de senha.
4. Em **Vercel → Project → Settings → Environment Variables**, selecione o ambiente correspondente da tabela abaixo. A aplicação usa o preset Next.js e `pnpm build`. Para publicar sem banco, deixe as variáveis do Supabase ausentes. Para usar o painel, configure as três variáveis de URL e identificação pública.
5. Antes de promover, verifique login, convite, recuperação, MFA, encerramento de sessão, papéis OWNER/ADMIN/USER, publicação e retirada de projetos, download restrito, upload e contato com SMTP e Turnstile reais. Após despublicar, verifique a URL direta do projeto e a do arquivo.
6. Revise os registros profissionais da Etapa 5 com Gustavo Gomes, confirme a formação complementar informada, valide os links dos projetos e publique no CMS a versão do PDF aprovada para compartilhamento.

| Ambiente | Origem da aplicação | Backend e Turnstile |
| --- | --- | --- |
| Development | `http://127.0.0.1:3000` em `.env.local` | Supabase local ou de homologação. Para validar Turnstile de ponta a ponta, use um widget próprio que autorize o host de desenvolvimento. |
| Preview | Origem HTTPS estável do Preview | Projeto Supabase e widget de homologação separados. Cadastre a origem exata no Auth e no widget. |
| Production | `https://gustavogomes.dev.br` | Projeto Supabase e widget de produção. Cadastre o domínio exato no Auth e no widget. |

A lista de variáveis está em `.env.example`. Marque `SUPABASE_SECRET_KEY`, `CONTACT_RATE_SECRET` e `TURNSTILE_SECRET_KEY` como sensíveis para Preview e Production. Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` com a chave pública do mesmo widget.

## Verificação local

```bash
pnpm test
pnpm run typecheck
pnpm run build
pnpm exec playwright install chromium
pnpm run test:browser
```

Para testar a versão sem banco no PowerShell:

```powershell
$env:NEXT_PUBLIC_SUPABASE_URL=''; $env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=''; pnpm run build
$env:PORTFOLIO_STATIC='1'; pnpm run test:browser
```

Os testes SQL executam as migrações no PGlite com tabelas de apoio para Auth e Storage. Eles verificam as políticas PostgreSQL e não executam os serviços hospedados. A suíte Playwright verifica a experiência pública, o redirecionamento anônimo, SEO, navegação móvel e teclado, ferramentas locais e acessibilidade automatizada.

## Restauração

`portfolio-original-2026-11-28.zip` contém o HTML, os assets e o README anteriores. Extraia em uma pasta separada para verificar e visualizar a cópia. Os arquivos HTML e assets originais também continuam na raiz fora da aplicação Next.js. As rotas antigas redirecionam para as versões novas. A análise de URL externa e o terminal do site antigo ficam na cópia original. O novo laboratório inclui Base64 e SHA-256 executados no navegador.

