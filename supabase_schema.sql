-- ==============================================================
-- NETTOYAGE (À exécuter pour réinitialiser la base de données)
-- ==============================================================
DROP TABLE IF EXISTS public.workout_sets CASCADE;
DROP TABLE IF EXISTS public.workouts CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.exercises CASCADE;
DROP TABLE IF EXISTS public.exercise_categories CASCADE;

-- Extension pour générer des UUID si nécessaire
create extension if not exists "uuid-ossp";

-- 1. Table des catégories d'exercices
create table public.exercise_categories (
    id uuid default gen_random_uuid() primary key,
    name text not null unique,
    icon text,
    color text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Activation de la sécurité RLS
alter table public.exercise_categories enable row level security;

-- Règle RLS : Tout le monde authentifié peut lire les catégories
create policy "Allow read access for all authenticated users"
on public.exercise_categories for select
to authenticated
using (true);


-- 2. Table des exercices
create table public.exercises (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    category_id uuid references public.exercise_categories(id) on delete cascade not null,
    description text,
    difficulty integer check (difficulty >= 1 and difficulty <= 5),
    muscle_groups text[] default '{}'::text[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Activation RLS
alter table public.exercises enable row level security;

-- Règle RLS : Tout le monde authentifié peut voir les exercices
create policy "Allow read access for all authenticated users"
on public.exercises for select
to authenticated
using (true);


-- 3. Table des profils (liée à auth.users de Supabase)
create table public.profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    full_name text,
    username text unique,
    weight_kg numeric,
    height_cm numeric,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Activation RLS
alter table public.profiles enable row level security;

-- Règles RLS pour la table profiles
create policy "Allow users to read their own profile"
on public.profiles for select
to authenticated
using (auth.uid() = id);

create policy "Allow users to insert their own profile"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "Allow users to update their own profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);


-- 4. Table des séances (workouts)
create table public.workouts (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null,
    title text not null,
    date date default current_date not null,
    duration_minutes integer check (duration_minutes >= 0),
    rating integer check (rating >= 1 and rating <= 5),
    perceived_effort integer check (perceived_effort >= 1 and perceived_effort <= 10),
    notes text,
    status text default 'completed' not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Activation RLS
alter table public.workouts enable row level security;

-- Règles RLS pour les séances
create policy "Allow users to read their own workouts"
on public.workouts for select
to authenticated
using (auth.uid() = user_id);

create policy "Allow users to insert their own workouts"
on public.workouts for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Allow users to update their own workouts"
on public.workouts for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Allow users to delete their own workouts"
on public.workouts for delete
to authenticated
using (auth.uid() = user_id);


-- 5. Table des séries d'exercices (workout_sets)
create table public.workout_sets (
    id uuid default gen_random_uuid() primary key,
    workout_id uuid references public.workouts(id) on delete cascade not null,
    exercise_id uuid references public.exercises(id) on delete cascade not null,
    set_number integer not null check (set_number >= 1),
    reps integer check (reps >= 0),
    weight_kg numeric check (weight_kg >= 0),
    height_cm numeric check (height_cm >= 0),
    rest_seconds integer check (rest_seconds >= 0),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (workout_id, exercise_id, set_number)
);

create index workouts_user_date_idx on public.workouts (user_id, date desc);
create index workout_sets_workout_idx on public.workout_sets (workout_id);
create index workout_sets_exercise_idx on public.workout_sets (exercise_id);
create index exercises_category_idx on public.exercises (category_id);

-- Activation RLS
alter table public.workout_sets enable row level security;

-- Règles RLS pour les séries d'exercices
create policy "Allow users to read sets of their own workouts"
on public.workout_sets for select
to authenticated
using (
    exists (
        select 1 from public.workouts
        where public.workouts.id = public.workout_sets.workout_id
        and public.workouts.user_id = auth.uid()
    )
);

create policy "Allow users to insert sets to their own workouts"
on public.workout_sets for insert
to authenticated
with check (
    exists (
        select 1 from public.workouts
        where public.workouts.id = public.workout_sets.workout_id
        and public.workouts.user_id = auth.uid()
    )
);

create policy "Allow users to update sets of their own workouts"
on public.workout_sets for update
to authenticated
using (
    exists (
        select 1 from public.workouts
        where public.workouts.id = public.workout_sets.workout_id
        and public.workouts.user_id = auth.uid()
    )
)
with check (
    exists (
        select 1 from public.workouts
        where public.workouts.id = public.workout_sets.workout_id
        and public.workouts.user_id = auth.uid()
    )
);

create policy "Allow users to delete sets of their own workouts"
on public.workout_sets for delete
to authenticated
using (
    exists (
        select 1 from public.workouts
        where public.workouts.id = public.workout_sets.workout_id
        and public.workouts.user_id = auth.uid()
    )
);


-- Trigger automatique : créer un profil dans la table public.profiles à l'inscription d'un utilisateur
create or replace function public.handle_new_user()
returns trigger as $$
declare
  base_username text;
begin
  base_username := coalesce(
    nullif(new.raw_user_meta_data->>'user_name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'athlete'
  );

  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 6)
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Mise à jour automatique de profiles.updated_at
create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_profiles_updated_at();


-- RPC transactionnelles de création et modification des séances
create or replace function public.create_workout_with_sets(
  p_workout jsonb,
  p_sets jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_workout_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if btrim(coalesce(p_workout->>'title', '')) = '' then
    raise exception 'Workout title is required';
  end if;

  insert into public.workouts (
    user_id, title, date, duration_minutes, rating, perceived_effort, notes, status
  )
  values (
    auth.uid(),
    btrim(p_workout->>'title'),
    coalesce((p_workout->>'date')::date, current_date),
    nullif(p_workout->>'duration_minutes', '')::integer,
    nullif(p_workout->>'rating', '')::integer,
    nullif(p_workout->>'perceived_effort', '')::integer,
    nullif(p_workout->>'notes', ''),
    coalesce(nullif(p_workout->>'status', ''), 'completed')
  )
  returning id into v_workout_id;

  insert into public.workout_sets (
    workout_id, exercise_id, set_number, reps, weight_kg, height_cm, rest_seconds
  )
  select
    v_workout_id,
    (s->>'exercise_id')::uuid,
    coalesce((s->>'set_number')::integer, 1),
    nullif(s->>'reps', '')::integer,
    nullif(s->>'weight_kg', '')::numeric,
    nullif(s->>'height_cm', '')::numeric,
    nullif(s->>'rest_seconds', '')::integer
  from jsonb_array_elements(coalesce(p_sets, '[]'::jsonb)) as s
  where (s->>'exercise_id') is not null;

  return v_workout_id;
end;
$$;

create or replace function public.update_workout_with_sets(
  p_workout_id uuid,
  p_workout jsonb,
  p_sets jsonb default '[]'::jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_workout_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.workouts
  set
    title = coalesce(nullif(btrim(p_workout->>'title'), ''), title),
    date = coalesce((p_workout->>'date')::date, date),
    duration_minutes = nullif(p_workout->>'duration_minutes', '')::integer,
    rating = nullif(p_workout->>'rating', '')::integer,
    perceived_effort = nullif(p_workout->>'perceived_effort', '')::integer,
    notes = nullif(p_workout->>'notes', ''),
    status = coalesce(nullif(p_workout->>'status', ''), status)
  where id = p_workout_id
    and user_id = auth.uid()
  returning id into v_workout_id;

  if v_workout_id is null then
    raise exception 'Workout not found';
  end if;

  delete from public.workout_sets
  where workout_id = v_workout_id;

  insert into public.workout_sets (
    workout_id, exercise_id, set_number, reps, weight_kg, height_cm, rest_seconds
  )
  select
    v_workout_id,
    (s->>'exercise_id')::uuid,
    coalesce((s->>'set_number')::integer, 1),
    nullif(s->>'reps', '')::integer,
    nullif(s->>'weight_kg', '')::numeric,
    nullif(s->>'height_cm', '')::numeric,
    nullif(s->>'rest_seconds', '')::integer
  from jsonb_array_elements(coalesce(p_sets, '[]'::jsonb)) as s
  where (s->>'exercise_id') is not null;

  return v_workout_id;
end;
$$;

revoke execute on function public.create_workout_with_sets(jsonb, jsonb) from public;
revoke execute on function public.update_workout_with_sets(uuid, jsonb, jsonb) from public;

grant execute on function public.create_workout_with_sets(jsonb, jsonb) to authenticated;
grant execute on function public.update_workout_with_sets(uuid, jsonb, jsonb) to authenticated;


-- ==============================================================
-- SEED DATA : Remplissage initial sécurisé
-- ==============================================================

-- 1. Insertion des catégories
insert into public.exercise_categories (name, icon, color) values
('Pliométrie', '⚡', '#3b82f6'),
('Force', '🏋️', '#4ECDC4'),
('Cardio', '🏃', '#45B7D1'),
('HIIT', '🔥', '#FF4757'),
('Souplesse', '🧘', '#96CEB4')
on conflict (name) do nothing;

-- 2. Insertion des exercices spécifiques à la pliométrie et à la force de base
do $$
declare
    plio_id uuid;
    force_id uuid;
    cardio_id uuid;
    hiit_id uuid;
    souplesse_id uuid;
begin
    select id into plio_id from public.exercise_categories where name = 'Pliométrie';
    select id into force_id from public.exercise_categories where name = 'Force';
    select id into cardio_id from public.exercise_categories where name = 'Cardio';
    select id into hiit_id from public.exercise_categories where name = 'HIIT';
    select id into souplesse_id from public.exercise_categories where name = 'Souplesse';

    -- Exercices de pliométrie
    if not exists (select 1 from public.exercises where name = 'Box Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Box Jump', plio_id, 'Saut vertical explosif sur une boîte stable. Travaille l''extension hanche-genou-cheville.', 2, array['Quadriceps', 'Fessiers', 'Mollets']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Depth Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Depth Jump', plio_id, 'Saut en contre-bas suivi immédiatement d''un rebond vertical maximal. Très avancé.', 4, array['Quadriceps', 'Fessiers', 'Mollets', 'Ischio-jambiers']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Squat Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Squat Jump', plio_id, 'Saut vertical à partir d''une position de squat avec atterrissage contrôlé.', 2, array['Quadriceps', 'Fessiers']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Broad Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Broad Jump', plio_id, 'Saut en longueur départ arrêté, cherchant une distance horizontale maximale.', 3, array['Fessiers', 'Ischio-jambiers', 'Quadriceps']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Tuck Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Tuck Jump', plio_id, 'Saut vertical en montant les genoux vers la poitrine au point culminant.', 3, array['Quadriceps', 'Abdominaux', 'Mollets']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Single Leg Box Jump') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Single Leg Box Jump', plio_id, 'Saut sur boîte sur une seule jambe pour travailler l''unilatéral et la stabilité.', 4, array['Quadriceps', 'Fessiers', 'Mollets']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Ankle Hops') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Ankle Hops', plio_id, 'Rebonds rapides en utilisant principalement l''articulation de la cheville.', 1, array['Mollets', 'Tendons d''Achille']);
    end if;

    -- Exercices de force
    if not exists (select 1 from public.exercises where name = 'Squat arrière (Back Squat)') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Squat arrière (Back Squat)', force_id, 'Squat traditionnel avec barre sur le dos pour construire la force de base.', 3, array['Quadriceps', 'Fessiers', 'Ischio-jambiers']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Soulevé de terre (Deadlift)') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Soulevé de terre (Deadlift)', force_id, 'Soulevé de barre du sol pour renforcer toute la chaîne postérieure.', 3, array['Ischio-jambiers', 'Fessiers', 'Dos']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Fentes bulgares (Bulgarian Split Squat)') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Fentes bulgares (Bulgarian Split Squat)', force_id, 'Squat unilatéral avec un pied surelé à l''arrière.', 3, array['Quadriceps', 'Fessiers']);
    end if;

    -- Exercices de Cardio & HIIT
    if not exists (select 1 from public.exercises where name = 'Burpees') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Burpees', hiit_id, 'Enchaînement d''une flexion, planche, pompe, et d''un saut vertical.', 3, array['Full Body', 'Cardio']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Mountain Climbers') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Mountain Climbers', cardio_id, 'Mouvement de course rapide en position de planche.', 2, array['Abdominaux', 'Cardio']);
    end if;

    -- Exercices de Souplesse
    if not exists (select 1 from public.exercises where name = 'Étirement des mollets') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Étirement des mollets', souplesse_id, 'Étirement statique ou dynamique du triceps sural.', 1, array['Mollets']);
    end if;

    if not exists (select 1 from public.exercises where name = 'Étirement des fléchisseurs de hanche') then
        insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
        ('Étirement des fléchisseurs de hanche', souplesse_id, 'Étirement en fente basse pour libérer les psoas.', 1, array['Psoas', 'Hanches']);
    end if;

end $$;
