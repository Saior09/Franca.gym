-- Troca o incremento fixo em kg por dois campos: % de progressão ideal e o
-- menor incremento real carregável (anilha/halter/pino de máquina que você
-- de fato tem disponível). min_increment_kg herda o valor antigo de
-- increment_kg, que já era essencialmente isso.
alter table exercises add column if not exists increment_percent numeric not null default 2.5;
alter table exercises add column if not exists min_increment_kg numeric;

update exercises set min_increment_kg = increment_kg where min_increment_kg is null;

alter table exercises alter column min_increment_kg set not null;
alter table exercises alter column min_increment_kg set default 2.5;

-- % de progressão sugeridas por exercício (chute inicial, ajustável em /treinos)
update exercises set increment_percent = 5 where name in
  ('Barra fixa', 'Desenvolvimento', 'Rosca', 'Tríceps', 'Búlgaro', 'Mesa flexora',
   'Extensão de quadril/back extension', 'Panturrilha');
update exercises set increment_percent = 2.5 where name in
  ('Agachamento', 'Supino reto', 'Stiff/RDL', 'Supino inclinado', 'Remada', 'Hip thrust');
update exercises set increment_percent = 0 where name = 'Abdominal';

alter table exercises drop column increment_kg;
