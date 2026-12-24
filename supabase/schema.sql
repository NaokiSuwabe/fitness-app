-- 1. トレーニングセッション（日ごとの記録やメモ）を管理するテーブル
create table public.workouts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date default current_date not null,
  memo text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. 各セットの 詳細（種目、重量、回数、セット番号）を管理するテーブル
create table public.workout_sets (
  id uuid default gen_random_uuid() primary key,
  workout_id uuid references public.workouts(id) on delete cascade not null,
  exercise_name text not null,
  weight numeric(5,2) not null, -- 例: 100.50kg まで対応
  reps integer not null,
  set_number integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- セキュリティ（RLS: Row Level Security）の有効化
alter table public.workouts enable row level security;
alter table public.workout_sets enable row level security;

-- 3. RLSポリシーの設定（自分のデータのみ読み書き可能にする）
create policy "Users can manage their own workouts"
  on public.workouts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own workout sets"
  on public.workout_sets
  for all
  using (
    exists (
      select 1 from public.workouts
      where workouts.id = workout_sets.workout_id
      and workouts.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.workouts
      where workouts.id = workout_sets.workout_id
      and workouts.user_id = auth.uid()
    )
  );