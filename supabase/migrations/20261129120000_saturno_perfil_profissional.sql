-- Atualiza somente os valores padrão da Etapa 4. Preserva alterações do CMS e visibilidade.
update public.entries
set summary = case when summary = 'Desenvolvedor Full Stack e estudante de Engenharia da Computação. Crio interfaces, APIs e ferramentas para resolver problemas reais.' then 'Estudante de Engenharia da Computação. Desenvolvo automações e ferramentas para simplificar operações.' else summary end,
    body = case when body = 'Desenvolvimento Full Stack' then 'Dados, Automação e Desenvolvimento de Software' else body end,
    group_name = case when group_name = 'Disponível para novos projetos' then 'Saturno' else group_name end
where id = '4ff79f50-0b98-4f46-b1a6-000000000001' and kind = 'site' and slug = 'inicio'
  and (summary = 'Desenvolvedor Full Stack e estudante de Engenharia da Computação. Crio interfaces, APIs e ferramentas para resolver problemas reais.' or body = 'Desenvolvimento Full Stack' or group_name = 'Disponível para novos projetos');

update public.entries
set summary = 'Estudo Engenharia da Computação e desenvolvo soluções de software.'
where id = '4ff79f50-0b98-4f46-b1a6-000000000002' and kind = 'site' and slug = 'sobre'
  and summary = 'Estudo Engenharia da Computação e desenvolvo aplicações web de ponta a ponta, da interface à API.';

update public.entries
set summary = case when summary = 'Meu espaço para desenvolver ferramentas, automações e estudos em tecnologia.' then 'Minha central privada para desenvolver ferramentas, organizar projetos e acompanhar experimentos.' else summary end,
    body = case when body = 'Explore os recursos que disponibilizo ao público. A estação dá acesso ao painel para contas convidadas.' then 'O painel reúne meu acervo de desenvolvimento. Contas convidadas podem acessar os recursos liberados na estação.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000004' and kind = 'site' and slug = 'laboratorio'
  and (summary = 'Meu espaço para desenvolver ferramentas, automações e estudos em tecnologia.' or body = 'Explore os recursos que disponibilizo ao público. A estação dá acesso ao painel para contas convidadas.');

update public.entries
set summary = case when summary = 'Interface para cuidados e serviços para pets.' then 'Catálogo de serviços para pets e fluxo de agendamento em quatro etapas.' else summary end,
    body = case when body = '' then '## Contexto
Uma interface para apresentar serviços de pet shop e encaminhar solicitações de agendamento.

## Problema identificado
O visitante precisa filtrar o catálogo e revisar as informações antes de confirmar a solicitação.

## Solução desenvolvida
Catálogo dinâmico e fluxo de agendamento em quatro etapas.

## Arquitetura
Interface executada no navegador com persistência local via localStorage e encaminhamento pelo WhatsApp.

## Funcionalidades
Filtros por categoria, validação de dados, resumo do agendamento e confirmação pelo WhatsApp.

## Desafios técnicos
Organizar a validação e a revisão dos dados ao longo de um fluxo com várias etapas.

## Resultados documentados
O fluxo documentado vai da escolha do serviço até a confirmação pelo WhatsApp.

## Aprendizados
Validação por etapa e persistência de informações no navegador.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000009' and kind = 'projeto' and slug = 'petcare'
  and (summary = 'Interface para cuidados e serviços para pets.' or body = '');

-- A demonstração pública consta no currículo. Preserva links próprios do CMS.
update public.entries
set links = jsonb_set(links, '{demo}', '"https://zkillayt.github.io/PetCare/"'::jsonb)
where id = '4ff79f50-0b98-4f46-b1a6-000000000009' and kind = 'projeto' and slug = 'petcare'
  and not (links ? 'demo')
  and links->>'repositorio' = 'https://github.com/zKILLAyt/PetCare';

update public.entries
set summary = case when summary = 'Site responsivo para restaurante.' then 'Cardápio responsivo do Gusta Burguer, com personalização de itens e pedidos pelo WhatsApp.' else summary end,
    body = case when body = '' then '## Contexto
Página do Gusta Burguer para consulta ao cardápio e seleção de produtos.

## Problema identificado
O visitante precisa montar um pedido com itens personalizados a partir do celular.

## Solução desenvolvida
Cardápio responsivo com filtros, personalização e carrinho.

## Arquitetura
Interface web em HTML, CSS e JavaScript. A finalização do pedido segue pelo WhatsApp.

## Funcionalidades
Filtros do cardápio, personalização de itens, carrinho e encaminhamento do pedido pelo WhatsApp.

## Desafios técnicos
Apresentar opções de personalização e manter a revisão do carrinho acessível em telas menores.

## Resultados documentados
O fluxo documentado reúne consulta ao cardápio, montagem e encaminhamento do pedido.

## Aprendizados
Organização do estado de um carrinho e apresentação de um catálogo em telas de tamanhos diferentes.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000010' and kind = 'projeto' and slug = 'restaurant-website'
  and (summary = 'Site responsivo para restaurante.' or body = '');

update public.entries
set body = case when body = '' then '## Contexto
Ficha digital para mesas de RPG.

## Problema identificado
O jogador precisa salvar perfis e usar a ficha tanto na tela quanto no papel.

## Solução desenvolvida
Ficha digital com perfis salvos, exportação em JSON e versão para impressão.

## Arquitetura
Interface web em HTML, CSS e JavaScript, com JSON como formato de exportação.

## Funcionalidades
Salvamento de perfis, exportação de dados e impressão da ficha.

## Desafios técnicos
Organizar os campos para edição, exportação e impressão.

## Resultados documentados
O catálogo original documenta a ficha digital, a exportação e a versão impressa.

## Aprendizados
Estruturação de dados em JSON e adaptação de layouts para impressão.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000012' and kind = 'projeto' and slug = 'ficha-rpg-semi-deuses'
  and (body = '');

update public.entries
set links = jsonb_set(links, '{repositorio}', '"https://github.com/zKILLAyt/Projetec-RPG---Semi-Deuses"'::jsonb)
where id = '4ff79f50-0b98-4f46-b1a6-000000000012' and kind = 'projeto' and slug = 'ficha-rpg-semi-deuses'
  and links->>'repositorio' = 'https://github.com/zKILLAyt/Projetec-RPG-Semi-Deuses';

update public.entries
set body = case when body = '' then '## Contexto
Projeto de back-end para controle de estoque.

## Problema identificado
Uma aplicação de estoque precisa de uma interface para trabalhar com os dados do inventário.

## Solução desenvolvida
API REST para controle de estoque.

## Arquitetura
Servidor Node.js com Express e persistência em MongoDB.

## Funcionalidades
Acesso a operações de controle de estoque por meio de uma API REST.

## Desafios técnicos
Representar dados de estoque no MongoDB e expor operações pela API.

## Resultados documentados
O portfólio original documenta a API e a integração com MongoDB.

## Aprendizados
Integração entre uma API REST e um banco orientado a documentos.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000013' and kind = 'projeto' and slug = 'api-estoque'
  and (body = '');

update public.entries
set body = case when body = '' then '## Contexto
Projeto de back-end para um sistema de suporte.

## Problema identificado
As rotas restritas precisam identificar quem fez login antes de conceder acesso.

## Solução desenvolvida
API REST com cadastro de usuários, login e rotas autenticadas.

## Arquitetura
Servidor Node.js com Express, persistência no MySQL e autenticação por JWT.

## Funcionalidades
Cadastro de usuários, login por JWT e acesso a rotas autenticadas.

## Desafios técnicos
Integrar a autenticação ao fluxo de requisições e à persistência de usuários.

## Resultados documentados
O portfólio original documenta o cadastro, o login e as rotas autenticadas.

## Aprendizados
Uso de tokens para autenticação em uma API REST.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000014' and kind = 'projeto' and slug = 'helpdesk-api'
  and (body = '');

update public.entries
set summary = case when summary = 'Integração com a PokéAPI e persistência local.' then 'Catálogo local de Pokémon com consultas à PokéAPI por nome ou ID.' else summary end,
    body = case when body = '' then '## Contexto
Projeto de catálogo de Pokémon integrado à PokéAPI.

## Problema identificado
Consultar a PokéAPI e manter um catálogo local dos registros selecionados.

## Solução desenvolvida
Consulta por nome ou ID, com operações sobre o catálogo local.

## Arquitetura
Aplicação Node.js em TypeScript, integrada à PokéAPI e com persistência local.

## Funcionalidades
Consulta por nome ou ID, listagem e remoção de registros, com tratamento de erros.

## Desafios técnicos
Tratar falhas em consultas externas e manter o catálogo local consistente.

## Resultados documentados
O currículo documenta operações de consulta, listagem e remoção no catálogo.

## Aprendizados
Integração com serviços externos e tratamento de erros em TypeScript.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000015' and kind = 'projeto' and slug = 'pokedex-typescript-lite'
  and (summary = 'Integração com a PokéAPI e persistência local.' or body = '');

update public.entries
set body = case when body = '' then '## Contexto
Projeto full stack para gerenciamento de jogos.

## Problema identificado
Organizar a interface e a lógica do aplicativo em uma aplicação de gerenciamento.

## Solução desenvolvida
Aplicação que reúne front-end e back-end para gerenciamento de jogos.

## Arquitetura
Front-end e back-end organizados em partes distintas, com JavaScript no projeto.

## Funcionalidades
Gerenciamento de jogos por meio de uma aplicação full stack.

## Desafios técnicos
Definir a divisão de responsabilidades entre interface e servidor.

## Resultados documentados
O catálogo original identifica o aplicativo full stack e suas duas partes.

## Aprendizados
Organização de uma aplicação em front-end e back-end.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000016' and kind = 'projeto' and slug = 'gametracker'
  and (body = '');

update public.entries
set body = case when body = '' then '## Contexto
Frente de estudos em segurança de aplicações, redes e infraestrutura.

## Problema identificado
Organizar conceitos de segurança que atravessam aplicações e ambientes de execução.

## Solução desenvolvida
Reunir os temas em uma frente de estudos do portfólio.

## Arquitetura
Página temática do portfólio dedicada aos tópicos de segurança.

## Funcionalidades
Apresentação dos temas de estudo em segurança de aplicações, redes e infraestrutura.

## Desafios técnicos
Relacionar fundamentos de redes e sistemas com segurança de aplicações.

## Resultados documentados
A página reúne os temas e registra a frente de estudos como em desenvolvimento.

## Aprendizados
Estudos de Linux, redes, Python e referências do OWASP.' else body end
where id = '4ff79f50-0b98-4f46-b1a6-000000000017' and kind = 'projeto' and slug = 'cybersecurity'
  and (body = '');

update public.entries
set summary = case when summary = '' then 'PetCare, HabitQuest, Ficha RPG e GameTracker.' else summary end,
    group_name = case when group_name = 'Linguagens' then 'Desenvolvimento frontend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000019' and kind = 'tecnologia' and slug = 'javascript'
  and (summary = '' or group_name = 'Linguagens' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Pokédex TypeScript Lite.' else summary end,
    group_name = case when group_name = 'Linguagens' then 'Desenvolvimento backend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000020' and kind = 'tecnologia' and slug = 'typescript'
  and (summary = '' or group_name = 'Linguagens' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Frente de estudos CyberSecurity.' else summary end,
    group_name = case when group_name = 'Linguagens' then 'Segurança de aplicações' else group_name end,
    tags = case when tags = array[]::text[] then array['Estudada']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000021' and kind = 'tecnologia' and slug = 'python'
  and (summary = '' or group_name = 'Linguagens' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'PetCare, Gusta Burguer e HabitQuest.' else summary end,
    group_name = case when group_name = 'Linguagens' then 'Desenvolvimento frontend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000022' and kind = 'tecnologia' and slug = 'html'
  and (summary = '' or group_name = 'Linguagens' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'PetCare, Gusta Burguer e HabitQuest.' else summary end,
    group_name = case when group_name = 'Linguagens' then 'Desenvolvimento frontend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000023' and kind = 'tecnologia' and slug = 'css'
  and (summary = '' or group_name = 'Linguagens' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'API de Estoque, HelpDesk API e Pokédex TypeScript Lite.' else summary end,
    group_name = case when group_name = 'Back-end' then 'Desenvolvimento backend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000024' and kind = 'tecnologia' and slug = 'node-js'
  and (summary = '' or group_name = 'Back-end' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'API de Estoque e HelpDesk API.' else summary end,
    group_name = case when group_name = 'Back-end' then 'Desenvolvimento backend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000025' and kind = 'tecnologia' and slug = 'express'
  and (summary = '' or group_name = 'Back-end' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'API de Estoque e HelpDesk API.' else summary end,
    group_name = case when group_name = 'Back-end' then 'Desenvolvimento backend' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000026' and kind = 'tecnologia' and slug = 'apis-rest'
  and (summary = '' or group_name = 'Back-end' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'HelpDesk API.' else summary end,
    group_name = case when group_name = 'Bancos de dados' then 'Banco de dados' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000027' and kind = 'tecnologia' and slug = 'mysql'
  and (summary = '' or group_name = 'Bancos de dados' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'API de Estoque.' else summary end,
    group_name = case when group_name = 'Bancos de dados' then 'Banco de dados' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000028' and kind = 'tecnologia' and slug = 'mongodb'
  and (summary = '' or group_name = 'Bancos de dados' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Controle de versão.' else summary end,
    group_name = case when group_name = 'Ferramentas' then 'Engenharia de software' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000029' and kind = 'tecnologia' and slug = 'git'
  and (summary = '' or group_name = 'Ferramentas' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Repositórios vinculados aos projetos do portfólio.' else summary end,
    group_name = case when group_name = 'Ferramentas' then 'Engenharia de software' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000030' and kind = 'tecnologia' and slug = 'github'
  and (summary = '' or group_name = 'Ferramentas' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Frente de estudos CyberSecurity.' else summary end,
    group_name = case when group_name = 'Infraestrutura' then 'Infraestrutura e deploy' else group_name end,
    tags = case when tags = array[]::text[] then array['Estudada']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000031' and kind = 'tecnologia' and slug = 'linux'
  and (summary = '' or group_name = 'Infraestrutura' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Frente de estudos CyberSecurity.' else summary end,
    group_name = case when group_name = 'Infraestrutura' then 'Infraestrutura e deploy' else group_name end,
    tags = case when tags = array[]::text[] then array['Estudada']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000032' and kind = 'tecnologia' and slug = 'redes'
  and (summary = '' or group_name = 'Infraestrutura' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Referências para estudos de segurança de aplicações.' else summary end,
    group_name = case when group_name = 'Segurança' then 'Segurança de aplicações' else group_name end,
    tags = case when tags = array[]::text[] then array['Estudada']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000033' and kind = 'tecnologia' and slug = 'owasp'
  and (summary = '' or group_name = 'Segurança' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Frente de estudos CyberSecurity.' else summary end,
    group_name = case when group_name = 'Segurança' then 'Segurança de aplicações' else group_name end,
    tags = case when tags = array[]::text[] then array['Estudada']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000034' and kind = 'tecnologia' and slug = 'seguran-a-web'
  and (summary = '' or group_name = 'Segurança' or tags = array[]::text[]);

update public.entries
set summary = case when summary = '' then 'Autenticação na HelpDesk API.' else summary end,
    group_name = case when group_name = 'Segurança' then 'Segurança de aplicações' else group_name end,
    tags = case when tags = array[]::text[] then array['Usada em projetos']::text[] else tags end
where id = '4ff79f50-0b98-4f46-b1a6-000000000035' and kind = 'tecnologia' and slug = 'jwt'
  and (summary = '' or group_name = 'Segurança' or tags = array[]::text[]);

-- Rascunhos sintéticos para revisão editorial. A publicação é feita pelo CMS.
insert into public.entries (id, kind, slug, title, summary, body, group_name, tags, status, visibility, featured, links, position)
values
('4ff79f50-0b98-4f46-b1a6-000000000038', 'experiencia', 'experiencia-dados', 'Equipe de dados (exemplo)', 'Analista de dados', 'Organização de indicadores e automação de relatórios.', '2025 — 2026', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 37),
('4ff79f50-0b98-4f46-b1a6-000000000039', 'experiencia', 'experiencia-operacoes', 'Equipe de operações (exemplo)', 'Assistente de operações', 'Acompanhamento de processos e revisão de planilhas.', '2024 — 2025', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 38),
('4ff79f50-0b98-4f46-b1a6-000000000040', 'experiencia', 'experiencia-planejamento', 'Equipe de planejamento (exemplo)', 'Assistente de planejamento', 'Organização de cronogramas e atualização de registros.', '2023 — 2024', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 39),
('4ff79f50-0b98-4f46-b1a6-000000000041', 'formacao', 'formacao-backend', 'Desenvolvimento back-end (exemplo)', 'Formação complementar.', 'Estudo de APIs e bancos de dados.', '', array[]::text[], 'em-desenvolvimento', 'privado', false, '{}'::jsonb, 40),
('4ff79f50-0b98-4f46-b1a6-000000000042', 'formacao', 'formacao-software', 'Desenvolvimento de software (exemplo)', '', '', '', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 41),
('4ff79f50-0b98-4f46-b1a6-000000000043', 'certificacao', 'certificacao-dados', 'Análise de dados (exemplo)', '', '', '', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 42),
('4ff79f50-0b98-4f46-b1a6-000000000044', 'site', 'curriculo', 'Currículo', '', '', '', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 43),
('4ff79f50-0b98-4f46-b1a6-000000000045', 'tecnologia', 'sql', 'SQL', 'Consulta e organização de dados.', '', 'Banco de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 44),
('4ff79f50-0b98-4f46-b1a6-000000000046', 'tecnologia', 'postgresql', 'PostgreSQL', 'Banco de dados relacional.', '', 'Banco de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 45),
('4ff79f50-0b98-4f46-b1a6-000000000047', 'tecnologia', 'automacao', 'Automação de processos', 'Automação de rotinas.', '', 'Engenharia de software', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 46),
('4ff79f50-0b98-4f46-b1a6-000000000048', 'tecnologia', 'power-bi', 'Power BI', 'Visualização de dados.', '', 'Análise de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 47),
('4ff79f50-0b98-4f46-b1a6-000000000049', 'tecnologia', 'excel', 'Excel', 'Planilhas.', '', 'Análise de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 48),
('4ff79f50-0b98-4f46-b1a6-000000000050', 'tecnologia', 'tratamento-dados', 'Tratamento de dados', 'Validação de dados.', '', 'Análise de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 49),
('4ff79f50-0b98-4f46-b1a6-000000000051', 'tecnologia', 'react', 'React', 'Interfaces web.', '', 'Frontend', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 50),
('4ff79f50-0b98-4f46-b1a6-000000000052', 'tecnologia', 'next-js', 'Next.js', 'Aplicações web.', '', 'Frontend', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 51),
('4ff79f50-0b98-4f46-b1a6-000000000053', 'tecnologia', 'supabase', 'Supabase', 'Banco, autenticação e arquivos.', '', 'Infraestrutura', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 52),
('4ff79f50-0b98-4f46-b1a6-000000000054', 'tecnologia', 'dotnet', '.NET', 'Formação complementar.', '', 'Backend', array[]::text[], 'em-desenvolvimento', 'privado', false, '{}'::jsonb, 53)
on conflict do nothing;
