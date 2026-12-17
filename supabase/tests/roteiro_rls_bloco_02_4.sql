-- Roteiro pos-aplicacao. Nao executar neste bloco e nao executar no OS Clinica.
-- Projeto autorizado: bxqgbsunyphlfbcmmrki.
-- Rodar no editor SQL como postgres, numa transacao que termina em ROLLBACK.
-- O editor interrompe no primeiro erro; cada bloco esperado como falha esta marcado.

begin;

-- Cenarios cobertos, todos desfeitos no final:
-- 1. administrador le a propria clinica e altera o papel de outro membro;
-- 2. profissional le clinica e membros, e a alteracao de papel falha;
-- 3. funcionario le clinica e membros, sem a auditoria da clinica inteira;
-- 4. usuario desativado nao le clinica nem altera papel;
-- 5. anon nao tem privilegio de leitura;
-- 6. usuario da clinica B nao ve a clinica A nem altera papel dela;
-- 7. autoelevacao falha;
-- 8. rebaixar o ultimo administrador falha;
-- 9. inserir auditoria com ator forjado falha;
-- 10. duas sessoes que rebaixam administradores diferentes: a segunda espera
--     a trava FOR UPDATE e depois falha se o primeiro commit deixou um so admin.

-- Este arquivo nao cria senha. Os usuarios de ensaio precisam nascer no
-- Authentication do proprio projeto, ou numa transacao local descartavel,
-- antes de substituir os UUIDs abaixo. Nao usar pessoas reais.

-- Substituir pelos UUIDs do ensaio e manter o ROLLBACK.
-- v_admin_a, v_prof_a, v_func_a, v_admin_a2, v_admin_b, v_inativo

-- Exemplo de preparo, ainda dentro da transacao, pelo operador:
-- select private.estabelecer_clinica_inicial('Clinica A', null, :'v_admin_a', 'Admin A');
-- O estabelecimento recusa JWT de aplicativo. No editor, auth.uid() fica nulo.

-- Depois dos vinculos de ensaio, como administrador A:
-- select set_config('request.jwt.claims', '{"sub":"<ADMIN_A>","role":"authenticated"}', true);
-- set local role authenticated;
-- select id from public.clinicas;                  -- somente a clinica A
-- select public.definir_papel('<CLINICA_A>', '<PROF_A>', 'funcionario');
-- select ator_id, acao from public.auditoria_eventos;
--   o ator_id precisa ser <ADMIN_A>, nunca um id enviado pelo cliente

-- Como profissional A, a mesma chamada de definir_papel deve lançar
-- 'apenas administrador da clinica' ou 'sessao invalida'.
-- select id from public.auditoria_eventos where ator_id <> '<PROF_A>';
--   precisa voltar vazio.

-- Como funcionario A, a leitura de clinica e membros funciona.
-- A auditoria de outro ator volta vazia.

-- Como usuario desativado, clinicas e membros voltam vazios.
-- definir_papel lanca 'sessao invalida'.

-- Como anon:
-- set local role anon;
-- select id from public.clinicas;
--   esperado: permission denied. Interrompe o editor. Usar savepoint se o
--   cliente SQL continuar depois do erro.

-- Como administrador B:
-- select id from public.clinicas where id = '<CLINICA_A>';  -- vazio
-- select public.definir_papel('<CLINICA_A>', '<PROF_A>', 'administrador');
--   lanca 'apenas administrador da clinica'

-- Autoelevacao, ainda como administrador A:
-- select public.definir_papel('<CLINICA_A>', '<ADMIN_A>', 'profissional');
--   lanca 'o proprio papel nao pode ser alterado'

-- Ultimo administrador: rebaixar o unico admin ativo lanca
-- 'a clinica precisa manter um administrador ativo'

-- Log falso, como profissional:
-- insert into public.auditoria_eventos (clinica_id, ator_id, acao, entidade, detalhes)
-- values ('<CLINICA_A>', '<ADMIN_A>', 'membro.papel_definido', 'clinica_usuarios', '{}');
--   esperado: permissao negada. Se a permissao existisse, o gatilho lancaria
--   'ator da auditoria nao pode ser forjado'

-- Concorrencia, em duas conexoes do editor, sem este ROLLBACK:
-- Sessao A e sessao B chamam public.definir_papel para rebaixar admins diferentes
-- da mesma clinica, ao mesmo tempo. As duas travam public.clinicas FOR UPDATE.
-- A que espera, ao obter a trava, encontra menos de um administrador restante
-- e lanca 'a clinica precisa manter um administrador ativo'.

rollback;
