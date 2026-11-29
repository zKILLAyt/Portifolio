# Homologação do Ecossistema Saturno — Etapa 10

## Migrations para aprovação

- `20261129120000_saturno_perfil_profissional.sql` mantém os projetos e o catálogo-base, sem inserir informações curriculares reais. Cria 17 rascunhos privados, incluindo três experiências sintéticas e a entrada `site/curriculo`. Os registros existentes conservam a visibilidade. A API RLS e as páginas públicas leem apenas conteúdo público. O currículo, sua impressão e seu PDF dependem da publicação explícita no CMS. O sitemap do Preview permanece vazio.
- `20261129120100_saturno_curriculo_pdf.sql` segue no conteúdo original. Mantém o bucket privado, exige publicação do conteúdo e do anexo e substitui a versão pública anterior quando outro PDF é publicado.
- As oito migrations foram executadas no projeto isolado `saturno-homologacao`, com aprovação explícita para as duas pendentes. A conferência encontrou nove projetos públicos, 17 registros privados, nenhum currículo público, 21 políticas RLS e o bucket `saturno-files` privado.
- A branch pública usa `20261129030355_catalogo_publico.sql` para instalações limpas. É uma cópia do catálogo com telefone e e-mail removidos. A migration original aplicada em produção foi preservada no workspace privado. Os canais pessoais também foram retirados do catálogo de homologação.

## Backup e Vault

Em 29 de novembro de 2026 os 12 arquivos do manifesto original passaram na conferência SHA-256 por releitura. O backup privado permanece no local original. A restauração anterior confirmou 51 de 52 relações. A instalação PostgreSQL usada no ensaio não fornecia a extensão Supabase Vault.

Em `saturno-homologacao`, o Vault 0.3.2 apresentou a tabela `vault.secrets` e a visão `vault.decrypted_secrets`. Um valor sintético foi gravado e lido pela visão, o armazenamento cifrado foi conferido e os papéis `anon` e `authenticated` não tinham permissão de leitura na visão. Após rollback, a tabela voltou a ficar vazia. Nenhum arquivo de produção foi enviado.

Como `vault.secrets` estava vazia na origem, o backup não contém segredos para recuperar ou decifrar. O ensaio confirma o funcionamento do Vault isolado. A restauração integral, incluindo catálogo, extensão, proprietários e privilégios, continua pendente em um ambiente local compatível.

## Preview

O projeto Supabase independente foi criado no plano Free, com custo mensal cotado de zero. A Vercel já tem Authentication habilitada para o Preview. As variáveis de aplicação devem ser específicas da branch `homologacao/saturno-v2` e usar apenas o banco de homologação. Convites e recuperação por e-mail ficam indisponíveis no Preview até a configuração e validação do SMTP. O formulário de contato permanece indisponível enquanto o Turnstile e seus demais pré-requisitos estiverem ausentes.
