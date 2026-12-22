-- Carga única: alinha o banco ao conteúdo de src/lib/initial.json.
-- Sobrescreve edições feitas no painel. Não é uma migração.
insert into public.entries (id, kind, slug, title, summary, body, group_name, tags, status, visibility, featured, links, position)
values
('4ff79f50-0b98-4f46-b1a6-000000000001', 'site', 'inicio', 'Gustavo Gomes', 'Assistente de Dados e estudante de Engenharia da Computação. Automatizo processos fiscais e desenvolvo software.', 'Dados, Automação e Desenvolvimento de Software', 'Saturno', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 0),
('4ff79f50-0b98-4f46-b1a6-000000000002', 'site', 'sobre', 'Sobre mim', 'Sou Assistente de Dados na equipe Fiscal da Machado Contabilidade, onde atuo na automação de processos fiscais. Curso Engenharia da Computação e tenho experiência anterior em logística, planejamento e suporte operacional.', 'Desenvolvo projetos com SQL, bancos relacionais, APIs e dashboards.

Tenho interesse em arquitetura de software, APIs, bancos de dados e cibersegurança.', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 1),
('4ff79f50-0b98-4f46-b1a6-000000000003', 'site', 'contato', 'Vamos conversar?', 'Me escreva sobre projetos, oportunidades ou colaborações.', 'ferreiragu84@gmail.com', '', array[]::text[], 'ativo', 'publico', false, '{"github":"https://github.com/zKILLAyt"}'::jsonb, 2),
('4ff79f50-0b98-4f46-b1a6-000000000004', 'site', 'laboratorio', 'Gusta Labs', 'Ferramentas e experimentos que funcionam direto no navegador.', 'O painel reúne meu acervo de desenvolvimento. Contas convidadas podem acessar os recursos liberados na estação.', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 3),
('4ff79f50-0b98-4f46-b1a6-000000000005', 'categoria', 'frontend', 'Front-end', '', '', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 4),
('4ff79f50-0b98-4f46-b1a6-000000000006', 'categoria', 'backend', 'Back-end', '', '', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 5),
('4ff79f50-0b98-4f46-b1a6-000000000007', 'categoria', 'full-stack', 'Full Stack', '', '', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 6),
('4ff79f50-0b98-4f46-b1a6-000000000008', 'categoria', 'seguranca', 'Segurança', '', '', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 7),
('4ff79f50-0b98-4f46-b1a6-000000000009', 'projeto', 'petcare', 'PetCare', 'Catálogo de serviços para pets e fluxo de agendamento em quatro etapas.', '## Contexto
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
Validação por etapa e persistência de informações no navegador.', 'Front-end', array['HTML','CSS','JavaScript']::text[], 'ativo', 'publico', true, '{"repositorio":"https://github.com/zKILLAyt/PetCare","demo":"https://zkillayt.github.io/PetCare/"}'::jsonb, 8),
('4ff79f50-0b98-4f46-b1a6-000000000010', 'projeto', 'restaurant-website', 'Restaurant Website', 'Cardápio responsivo do Gusta Burguer, com personalização de itens e pedidos pelo WhatsApp.', '## Contexto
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
Organização do estado de um carrinho e apresentação de um catálogo em telas de tamanhos diferentes.', 'Front-end', array['HTML','CSS','JavaScript']::text[], 'ativo', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/projetec-restaurant","demo":"https://zkillayt.github.io/projetec-restaurant/"}'::jsonb, 9),
('4ff79f50-0b98-4f46-b1a6-000000000011', 'projeto', 'habitquest', 'HabitQuest', 'Gerenciador de hábitos com XP, níveis e sequência de dias.', '## Contexto
Projeto de gerenciamento de hábitos com elementos de jogos.

## Problema identificado
Quem acompanha um hábito precisa enxergar o progresso ao longo do tempo.

## Solução desenvolvida
Acompanhamento de hábitos com XP, níveis e sequência de dias.

## Arquitetura
Interface web em HTML, CSS e JavaScript.

## Funcionalidades
Gerenciamento de hábitos e exibição de XP, nível e sequência.

## Desafios técnicos
Representar progresso acumulado e continuidade diária na mesma interface.

## Resultados documentados
O projeto apresenta três formas de acompanhar o progresso: XP, nível e sequência.

## Aprendizados
Modelagem visual de regras de progressão na interface.', 'Front-end', array['HTML','CSS','JavaScript']::text[], 'ativo', 'publico', true, '{"repositorio":"https://github.com/zKILLAyt/HabitQuest","demo":"https://zkillayt.github.io/HabitQuest/"}'::jsonb, 10),
('4ff79f50-0b98-4f46-b1a6-000000000012', 'projeto', 'ficha-rpg-semi-deuses', 'Ficha RPG Semi Deuses', 'Ficha digital com perfis, exportação JSON e versão para impressão.', '## Contexto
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
Estruturação de dados em JSON e adaptação de layouts para impressão.', 'Front-end', array['HTML','CSS','JavaScript']::text[], 'ativo', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/Projetec-RPG---Semi-Deuses","demo":"https://zkillayt.github.io/Projetec-RPG---Semi-Deuses/"}'::jsonb, 11),
('4ff79f50-0b98-4f46-b1a6-000000000013', 'projeto', 'api-estoque', 'Estoque Full Stack', 'Controle de estoque com painel em React, API REST e acesso por perfil.', '## Contexto
Aplicação full stack para controlar produtos e movimentações de estoque.

## Problema identificado
O controle de estoque precisa registrar entradas e saídas, manter o histórico e limitar o que cada perfil pode fazer.

## Solução desenvolvida
API REST com autenticação e uma interface web que consome os mesmos dados.

## Arquitetura
Back-end em Node.js com Express e MySQL. Front-end em React com Vite, separado da API.

## Funcionalidades
Login com JWT, perfis admin e operator, cadastro de produtos, entradas e saídas, histórico de movimentações e dashboard com métricas.

## Desafios técnicos
Aplicar o controle de acesso por perfil na API e manter a interface integrada às movimentações.

## Resultados documentados
O repositório reúne a API, a interface web e as instruções para executar as duas partes.

## Aprendizados
Autenticação com JWT, controle de acesso por perfil e integração entre React e uma API REST.', 'Full Stack', array['Node.js','Express','React','MySQL','JWT']::text[], 'ativo', 'publico', true, '{"repositorio":"https://github.com/zKILLAyt/estoque-api","demo":"https://estoque-api-three.vercel.app"}'::jsonb, 12),
('4ff79f50-0b98-4f46-b1a6-000000000055', 'projeto', 'bookstore-manager-cli', 'Bookstore Manager CLI', 'Gerenciamento de livraria pelo terminal, com empréstimos e relatórios em PostgreSQL.', '## Contexto
Atividade avaliativa do curso de Back-end com Node.js, TypeScript e PostgreSQL.

## Problema identificado
Uma livraria precisa controlar o acervo, os clientes e os livros emprestados.

## Solução desenvolvida
Aplicação de linha de comando para cadastros, empréstimos, devoluções e relatórios.

## Arquitetura
Aplicação em TypeScript dividida em menus, controllers, services, repositories e models. Os comandos SQL são executados pela biblioteca pg.

## Funcionalidades
Cadastro de autores, livros e clientes, controle de empréstimos com verificação de disponibilidade e relatórios sobre os dados.

## Desafios técnicos
Relacionar livros, clientes e empréstimos e consultar esses dados com junções e agregações.

## Resultados documentados
O repositório documenta a estrutura do banco, os menus e as consultas disponíveis.

## Aprendizados
Modelagem relacional, consultas SQL e separação de responsabilidades em camadas.', 'Back-end', array['TypeScript','Node.js','PostgreSQL']::text[], 'ativo', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/bookstore-manager-cli"}'::jsonb, 13),
('4ff79f50-0b98-4f46-b1a6-000000000014', 'projeto', 'helpdesk-api', 'HelpDesk API', 'API REST para suporte, com usuários e rotas autenticadas via JWT.', '## Contexto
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
Uso de tokens para autenticação em uma API REST.', 'Back-end', array['Node.js','Express','MySQL','JWT']::text[], 'ativo', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/helpdesk-api"}'::jsonb, 13),
('4ff79f50-0b98-4f46-b1a6-000000000015', 'projeto', 'pokedex-typescript-lite', 'Pokédex TypeScript Lite', 'Aplicação de terminal que consulta a PokéAPI e mantém um catálogo em memória.', '## Contexto
Aplicação de terminal integrada à PokéAPI.

## Problema identificado
Consultar a PokéAPI e organizar um catálogo com os registros selecionados.

## Solução desenvolvida
Consulta por nome ou ID, com operações sobre um catálogo mantido em memória.

## Arquitetura
Aplicação Node.js em TypeScript. O catálogo existe em memória durante a execução.

## Funcionalidades
Consulta por nome ou ID, inclusão sem duplicidade, listagem e remoção de registros, com tratamento de erros.

## Desafios técnicos
Tratar falhas em consultas externas e impedir registros duplicados.

## Resultados documentados
O repositório documenta consulta, inclusão, listagem e remoção no terminal.

## Aprendizados
Integração com serviços externos e tratamento de erros em TypeScript.', 'Back-end', array['TypeScript','Node.js','PokéAPI']::text[], 'ativo', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/pokedex-typescript-lite"}'::jsonb, 14),
('4ff79f50-0b98-4f46-b1a6-000000000016', 'projeto', 'gametracker', 'GameTracker', 'Base de uma aplicação web para acompanhamento de jogos, em estágio inicial.', '## Contexto
Projeto em estágio inicial para acompanhar jogos.

## Arquitetura
Front-end em React e TypeScript, com Vite e Tailwind CSS. Back-end em Express e TypeScript.

## Estado atual
A versão atual tem uma interface inicial e uma rota para verificar o servidor. O gerenciamento de jogos ainda não foi implementado.', 'Full Stack', array['React','TypeScript','Vite','Tailwind CSS','Express']::text[], 'em-desenvolvimento', 'publico', false, '{"repositorio":"https://github.com/zKILLAyt/GameTracker"}'::jsonb, 15),
('4ff79f50-0b98-4f46-b1a6-000000000017', 'projeto', 'cybersecurity', 'CyberSecurity', 'Estudos sobre segurança de aplicações, redes e infraestrutura.', '## Contexto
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
Estudos de Linux, redes, Python e referências do OWASP.', 'Segurança', array['Linux','Redes','OWASP','Python']::text[], 'em-desenvolvimento', 'publico', false, '{}'::jsonb, 16),
('4ff79f50-0b98-4f46-b1a6-000000000018', 'formacao', 'engenharia-computacao', 'Engenharia da Computação', 'Faculdade Impacta Tecnologia', 'Bacharelado em andamento.', 'Previsão: 12/2028', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 17),
('4ff79f50-0b98-4f46-b1a6-000000000019', 'tecnologia', 'javascript', 'JavaScript', 'PetCare, HabitQuest, Ficha RPG e Estoque Full Stack.', '', 'Desenvolvimento frontend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 18),
('4ff79f50-0b98-4f46-b1a6-000000000020', 'tecnologia', 'typescript', 'TypeScript', 'Bookstore Manager CLI, Pokédex TypeScript Lite e GameTracker.', '', 'Desenvolvimento backend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 19),
('4ff79f50-0b98-4f46-b1a6-000000000021', 'tecnologia', 'python', 'Python', 'Frente de estudos CyberSecurity.', '', 'Segurança de aplicações', array['Estudada']::text[], 'ativo', 'publico', false, '{}'::jsonb, 20),
('4ff79f50-0b98-4f46-b1a6-000000000022', 'tecnologia', 'html', 'HTML', 'PetCare, Gusta Burguer e HabitQuest.', '', 'Desenvolvimento frontend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 21),
('4ff79f50-0b98-4f46-b1a6-000000000023', 'tecnologia', 'css', 'CSS', 'PetCare, Gusta Burguer e HabitQuest.', '', 'Desenvolvimento frontend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 22),
('4ff79f50-0b98-4f46-b1a6-000000000024', 'tecnologia', 'node-js', 'Node.js', 'Estoque Full Stack, HelpDesk API, Bookstore Manager CLI e Pokédex TypeScript Lite.', '', 'Desenvolvimento backend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 23),
('4ff79f50-0b98-4f46-b1a6-000000000025', 'tecnologia', 'express', 'Express', 'Estoque Full Stack e HelpDesk API.', '', 'Desenvolvimento backend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 24),
('4ff79f50-0b98-4f46-b1a6-000000000026', 'tecnologia', 'apis-rest', 'APIs REST', 'Estoque Full Stack e HelpDesk API.', '', 'Desenvolvimento backend', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 25),
('4ff79f50-0b98-4f46-b1a6-000000000027', 'tecnologia', 'mysql', 'MySQL', 'Estoque Full Stack e HelpDesk API.', '', 'Banco de dados', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 26),
('4ff79f50-0b98-4f46-b1a6-000000000028', 'tecnologia', 'mongodb', 'MongoDB', 'API de Estoque.', '', 'Banco de dados', array['Usada em projetos']::text[], 'ativo', 'privado', false, '{}'::jsonb, 27),
('4ff79f50-0b98-4f46-b1a6-000000000029', 'tecnologia', 'git', 'Git', 'Controle de versão.', '', 'Engenharia de software', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 28),
('4ff79f50-0b98-4f46-b1a6-000000000030', 'tecnologia', 'github', 'GitHub', 'Repositórios vinculados aos projetos do portfólio.', '', 'Engenharia de software', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 29),
('4ff79f50-0b98-4f46-b1a6-000000000031', 'tecnologia', 'linux', 'Linux', 'Frente de estudos CyberSecurity.', '', 'Infraestrutura e deploy', array['Estudada']::text[], 'ativo', 'publico', false, '{}'::jsonb, 30),
('4ff79f50-0b98-4f46-b1a6-000000000032', 'tecnologia', 'redes', 'Redes', 'Frente de estudos CyberSecurity.', '', 'Infraestrutura e deploy', array['Estudada']::text[], 'ativo', 'publico', false, '{}'::jsonb, 31),
('4ff79f50-0b98-4f46-b1a6-000000000033', 'tecnologia', 'owasp', 'OWASP', 'Referências para estudos de segurança de aplicações.', '', 'Segurança de aplicações', array['Estudada']::text[], 'ativo', 'publico', false, '{}'::jsonb, 32),
('4ff79f50-0b98-4f46-b1a6-000000000034', 'tecnologia', 'seguran-a-web', 'Segurança Web', 'Frente de estudos CyberSecurity.', '', 'Segurança de aplicações', array['Estudada']::text[], 'ativo', 'publico', false, '{}'::jsonb, 33),
('4ff79f50-0b98-4f46-b1a6-000000000035', 'tecnologia', 'jwt', 'JWT', 'Autenticação no Estoque Full Stack e na HelpDesk API.', '', 'Segurança de aplicações', array['Usada em projetos']::text[], 'ativo', 'publico', false, '{}'::jsonb, 34),
('4ff79f50-0b98-4f46-b1a6-000000000036', 'ferramenta', 'base64', 'Conversor Base64', 'Codifique e decodifique texto UTF-8 diretamente no navegador.', 'O texto é processado no seu navegador.', 'Segurança', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 35),
('4ff79f50-0b98-4f46-b1a6-000000000037', 'ferramenta', 'sha256', 'Gerador SHA-256', 'Calcule o hash SHA-256 de um texto diretamente no navegador.', 'O texto é processado no seu navegador.', 'Segurança', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 36),
('4ff79f50-0b98-4f46-b1a6-000000000038', 'experiencia', 'machado-contabilidade', 'Assistente de Dados', 'Machado Contabilidade, equipe Fiscal', 'Atuação na automação de processos fiscais, apoiando as rotinas da equipe Fiscal.', 'Ago 2026 – atual', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 37),
('4ff79f50-0b98-4f46-b1a6-000000000039', 'experiencia', 'azl-logistica', 'Assistente de Logística', 'AZL Armazém e Logística Integrada', 'Emissão e conferência de notas fiscais, romaneios e documentos internos. Atualização de informações em sistema. Suporte administrativo e à equipe de expedição.', 'Ago 2025 – Mar 2026', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 38),
('4ff79f50-0b98-4f46-b1a6-000000000040', 'experiencia', 'besix', 'Assistente de Planejamento', 'Besix', 'Suporte à manutenção de frota via SAP. Controle de equipamentos e combustível. Elaboração de relatórios diários de obra e ordens de serviço. Treinamentos internos.', 'Fev 2025 – Ago 2025', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 39),
('4ff79f50-0b98-4f46-b1a6-000000000041', 'certificacao', 'nanodegree-dev-full-stack', 'Trilha Dev Full Stack', 'Nanodegree', 'Dominando TypeScript, NestJS – Fundamentos, Programando com C# 2025, Desenvolvimento com Web ASP.NET, DevOps Professional, AWS Terraform e SQL – Criando Sistemas de Banco.', '2026', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 40),
('4ff79f50-0b98-4f46-b1a6-000000000042', 'formacao', 'desenvolvimento-software-senai', 'Desenvolvimento de Software', 'SENAI', 'Trilha Rápida.', '2026', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 41),
('4ff79f50-0b98-4f46-b1a6-000000000043', 'certificacao', 'analise-dados-power-bi', 'Análise de Dados com Power BI', 'Fundação Bradesco', '', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 42),
('4ff79f50-0b98-4f46-b1a6-000000000044', 'site', 'curriculo', 'Currículo', 'Assistente de Dados, Automação Fiscal, SQL e Desenvolvimento de Software', '## Projetos selecionados
BookStore Manager CLI (TypeScript, PostgreSQL, SQL): sistema de livraria com cadastros, controle de empréstimos, devoluções e relatórios.
Sistema Full Stack de Estoque (Node.js, Express, MySQL, React): API e interface web para produtos e movimentações, com dashboard, histórico e autenticação por perfil.

## Competências técnicas
Dados: SQL, PostgreSQL, MySQL, Power BI
Desenvolvimento: JavaScript, TypeScript, Node.js, React, HTML, CSS, Firebase
Ferramentas: Git, GitHub, SAP', '', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 43),
('4ff79f50-0b98-4f46-b1a6-000000000045', 'tecnologia', 'sql', 'SQL', 'Bookstore Manager CLI, Estoque Full Stack e HelpDesk API.', '', 'Banco de dados', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 44),
('4ff79f50-0b98-4f46-b1a6-000000000046', 'tecnologia', 'postgresql', 'PostgreSQL', 'Bookstore Manager CLI.', '', 'Banco de dados', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 45),
('4ff79f50-0b98-4f46-b1a6-000000000047', 'tecnologia', 'automacao', 'Automação de processos', 'Automação de rotinas.', '', 'Engenharia de software', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 46),
('4ff79f50-0b98-4f46-b1a6-000000000048', 'tecnologia', 'power-bi', 'Power BI', 'Curso de análise de dados da Fundação Bradesco.', '', 'Análise de dados', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 47),
('4ff79f50-0b98-4f46-b1a6-000000000049', 'tecnologia', 'excel', 'Excel', 'Planilhas.', '', 'Análise de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 48),
('4ff79f50-0b98-4f46-b1a6-000000000050', 'tecnologia', 'tratamento-dados', 'Tratamento de dados', 'Validação de dados.', '', 'Análise de dados', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 49),
('4ff79f50-0b98-4f46-b1a6-000000000051', 'tecnologia', 'react', 'React', 'Estoque Full Stack, GameTracker e este portfólio.', '', 'Desenvolvimento frontend', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 50),
('4ff79f50-0b98-4f46-b1a6-000000000052', 'tecnologia', 'next-js', 'Next.js', 'Este portfólio.', '', 'Desenvolvimento frontend', array[]::text[], 'ativo', 'publico', false, '{}'::jsonb, 51),
('4ff79f50-0b98-4f46-b1a6-000000000053', 'tecnologia', 'supabase', 'Supabase', 'Banco, autenticação e arquivos.', '', 'Infraestrutura', array[]::text[], 'ativo', 'privado', false, '{}'::jsonb, 52),
('4ff79f50-0b98-4f46-b1a6-000000000054', 'tecnologia', 'dotnet', '.NET', 'Formação complementar.', '', 'Backend', array[]::text[], 'em-desenvolvimento', 'privado', false, '{}'::jsonb, 53)
on conflict (id) do update set
  kind = excluded.kind,
  slug = excluded.slug,
  title = excluded.title,
  summary = excluded.summary,
  body = excluded.body,
  group_name = excluded.group_name,
  tags = excluded.tags,
  status = excluded.status,
  visibility = excluded.visibility,
  featured = excluded.featured,
  links = excluded.links,
  position = excluded.position;
