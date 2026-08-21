-- Gym Tracker schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`).
-- Single-user app: RLS is enabled but no policies are added, so only the
-- service_role key (used server-side only, never shipped to the client)
-- can read/write. The anon key has no access.

create table if not exists workouts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  day_of_week int not null check (day_of_week between 0 and 6), -- 0 = domingo ... 6 = sabado
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references workouts(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  target_sets int not null,
  rep_min int not null,
  rep_max int not null,
  increment_percent numeric not null default 2.5,
  min_increment_kg numeric not null default 2.5,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists workout_sessions (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references workouts(id) on delete cascade,
  performed_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists logged_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  exercise_id uuid not null references exercises(id) on delete cascade,
  set_number int not null,
  weight_kg numeric not null,
  reps int not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_exercises_workout on exercises(workout_id);
create index if not exists idx_sessions_workout on workout_sessions(workout_id);
create index if not exists idx_logged_sets_session on logged_sets(session_id);
create index if not exists idx_logged_sets_exercise on logged_sets(exercise_id);

alter table workouts enable row level security;
alter table exercises enable row level security;
alter table workout_sessions enable row level security;
alter table logged_sets enable row level security;

-- Seed data: seu split atual
with w as (
  insert into workouts (name, day_of_week, sort_order) values
    ('Força', 3, 1),
    ('Superior', 6, 2),
    ('Inferior', 0, 3)
  returning id, name
)
insert into exercises (workout_id, name, sort_order, target_sets, rep_min, rep_max, increment_percent, min_increment_kg)
select w.id, e.name, e.sort_order, e.target_sets, e.rep_min, e.rep_max, e.increment_percent, e.min_increment_kg
from w
join (values
  ('Força', 'Agachamento', 1, 3, 5, 5, 2.5, 2.5),
  ('Força', 'Supino reto', 2, 3, 5, 5, 2.5, 2.5),
  ('Força', 'Barra fixa', 3, 3, 5, 8, 5, 2.5),
  ('Força', 'Stiff/RDL', 4, 2, 6, 8, 2.5, 2.5),
  ('Força', 'Abdominal', 5, 2, 10, 15, 0, 0),

  ('Superior', 'Supino inclinado', 1, 3, 8, 10, 2.5, 2.5),
  ('Superior', 'Remada', 2, 3, 8, 10, 2.5, 2.5),
  ('Superior', 'Barra fixa', 3, 3, 6, 10, 5, 2.5),
  ('Superior', 'Desenvolvimento', 4, 2, 8, 10, 5, 2.5),
  ('Superior', 'Rosca', 5, 2, 10, 12, 5, 1),
  ('Superior', 'Tríceps', 6, 2, 10, 12, 5, 1),

  ('Inferior', 'Hip thrust', 1, 3, 6, 10, 2.5, 5),
  ('Inferior', 'Búlgaro', 2, 3, 8, 10, 5, 2),
  ('Inferior', 'Mesa flexora', 3, 3, 8, 12, 5, 2.5),
  ('Inferior', 'Extensão de quadril/back extension', 4, 2, 10, 15, 5, 2),
  ('Inferior', 'Panturrilha', 5, 2, 10, 15, 5, 2.5)
) as e(workout_name, name, sort_order, target_sets, rep_min, rep_max, increment_percent, min_increment_kg)
  on e.workout_name = w.name;
