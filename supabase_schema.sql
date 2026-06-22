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
    duration_minutes integer,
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
    set_number integer not null,
    reps integer,
    weight_kg numeric,
    height_cm numeric,
    rest_seconds integer,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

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
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'user_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==============================================================
-- SEED DATA : Remplissage initial pour démarrer l'application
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
    insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
    ('Box Jump', plio_id, 'Saut vertical explosif sur une boîte stable. Travaille l''extension hanche-genou-cheville.', 2, array['Quadriceps', 'Fessiers', 'Mollets']),
    ('Depth Jump', plio_id, 'Saut en contre-bas suivi immédiatement d''un rebond vertical maximal. Très avancé.', 4, array['Quadriceps', 'Fessiers', 'Mollets', 'Ischio-jambiers']),
    ('Squat Jump', plio_id, 'Saut vertical à partir d''une position de squat avec atterrissage contrôlé.', 2, array['Quadriceps', 'Fessiers']),
    ('Broad Jump', plio_id, 'Saut en longueur départ arrêté, cherchant une distance horizontale maximale.', 3, array['Fessiers', 'Ischio-jambiers', 'Quadriceps']),
    ('Tuck Jump', plio_id, 'Saut vertical en montant les genoux vers la poitrine au point culminant.', 3, array['Quadriceps', 'Abdominaux', 'Mollets']),
    ('Single Leg Box Jump', plio_id, 'Saut sur boîte sur une seule jambe pour travailler l''unilatéral et la stabilité.', 4, array['Quadriceps', 'Fessiers', 'Mollets']),
    ('Ankle Hops', plio_id, 'Rebonds rapides en utilisant principalement l''articulation de la cheville.', 1, array['Mollets', 'Tendons d''Achille']);

    -- Exercices de force
    insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
    ('Squat arrière (Back Squat)', force_id, 'Squat traditionnel avec barre sur le dos pour construire la force de base.', 3, array['Quadriceps', 'Fessiers', 'Ischio-jambiers']),
    ('Soulevé de terre (Deadlift)', force_id, 'Soulevé de barre du sol pour renforcer toute la chaîne postérieure.', 3, array['Ischio-jambiers', 'Fessiers', 'Dos']),
    ('Fentes bulgares (Bulgarian Split Squat)', force_id, 'Squat unilatéral avec un pied surélevé à l''arrière.', 3, array['Quadriceps', 'Fessiers']);

    -- Exercices de Cardio & HIIT
    insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
    ('Burpees', hiit_id, 'Enchaînement d''une flexion, planche, pompe, et d''un saut vertical.', 3, array['Full Body', 'Cardio']),
    ('Mountain Climbers', cardio_id, 'Mouvement de course rapide en position de planche.', 2, array['Abdominaux', 'Cardio']);

    -- Exercices de Souplesse
    insert into public.exercises (name, category_id, description, difficulty, muscle_groups) values
    ('Étirement des mollets', souplesse_id, 'Étirement statique ou dynamique du triceps sural.', 1, array['Mollets']),
    ('Étirement des fléchisseurs de hanche', souplesse_id, 'Étirement en fente basse pour libérer les psoas.', 1, array['Psoas', 'Hanches']);

end $$;
