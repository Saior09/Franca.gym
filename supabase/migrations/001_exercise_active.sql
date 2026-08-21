-- Adiciona a flag de arquivamento em exercises. Remover um exercício pela
-- tela de edição de treinos não apaga o histórico: só marca active=false,
-- tirando ele da tela de treino do dia e das sugestões, mas mantendo tudo
-- em /historico e /progresso.
alter table exercises add column if not exists active boolean not null default true;
