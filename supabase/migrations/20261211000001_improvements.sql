create index if not exists workouts_user_date_idx
  on public.workouts (user_id, date desc);

create index if not exists workout_sets_workout_idx
  on public.workout_sets (workout_id);

create index if not exists workout_sets_exercise_idx
  on public.workout_sets (exercise_id);

create index if not exists exercises_category_idx
  on public.exercises (category_id);

alter table public.workouts
  drop constraint if exists workouts_duration_non_negative,
  add constraint workouts_duration_non_negative
    check (duration_minutes is null or duration_minutes >= 0);

alter table public.workout_sets
  drop constraint if exists workout_sets_values_non_negative,
  add constraint workout_sets_values_non_negative
    check (
      (reps is null or reps >= 0)
      and (weight_kg is null or weight_kg >= 0)
      and (height_cm is null or height_cm >= 0)
      and (rest_seconds is null or rest_seconds >= 0)
    );

alter table public.workout_sets
  drop constraint if exists workout_sets_set_number_positive,
  add constraint workout_sets_set_number_positive
    check (set_number >= 1);

with ranked as (
  select
    id,
    row_number() over (
      partition by workout_id, exercise_id
      order by set_number, created_at, id
    ) as new_set_number
  from public.workout_sets
)
update public.workout_sets as ws
set set_number = ranked.new_set_number
from ranked
where ws.id = ranked.id
  and ws.set_number <> ranked.new_set_number;

alter table public.workout_sets
  drop constraint if exists workout_sets_workout_exercise_set_key,
  add constraint workout_sets_workout_exercise_set_key
    unique (workout_id, exercise_id, set_number);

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

drop trigger if exists profiles_set_updated_at on public.profiles;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_profiles_updated_at();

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
