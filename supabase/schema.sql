-- Cola tudo no SQL Editor do Supabase e carrega em Run (podes correr outra vez sem perder dados).
create table if not exists public.scores (
  user_id uuid not null references auth.users(id) on delete cascade,
  game text not null check (game in ('wordle','memoria','reflexos','seq')),
  name text not null, score int not null, updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null, avatar text,
  code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))
);
create table if not exists public.friendships (
  a uuid not null references public.profiles(id) on delete cascade,  -- quem pediu
  b uuid not null references public.profiles(id) on delete cascade,  -- quem recebe
  accepted boolean not null default false, created_at timestamptz not null default now(),
  primary key (a, b), check (a <> b)
);
create unique index if not exists friendships_par on public.friendships (least(a,b), greatest(a,b));
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  from_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('aceite','ultrapassado')),
  game text, seen boolean not null default false, created_at timestamptz not null default now()
);

alter table public.scores enable row level security;
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.notifications enable row level security;
drop policy if exists "ler ranking" on public.scores;
create policy "ler ranking" on public.scores for select using (true);
revoke all on public.scores, public.profiles, public.friendships, public.notifications from anon, authenticated;
grant select on public.scores to anon, authenticated;
-- Perfis, amizades e notificações só são acessíveis pelas funções abaixo.

create or replace function public.me() returns uuid language plpgsql stable set search_path = '' as $$
begin if auth.uid() is null then raise exception 'sem login'; end if; return auth.uid(); end $$;

create or replace function public.sync_profile() returns json language plpgsql security definer set search_path = '' as $$
declare r public.profiles;
begin
  insert into public.profiles (id, name, avatar)
  select u.id, left(coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', 'jogador'),30), u.raw_user_meta_data->>'avatar_url'
    from auth.users u where u.id = public.me()
  on conflict (id) do update set name = excluded.name, avatar = excluded.avatar
  returning * into r;
  return row_to_json(r);
end $$;

create or replace function public.find_people(p_q text)
returns table (id uuid, name text, code text) language sql security definer set search_path = '' as $$
  select p.id, p.name, p.code from public.profiles p
  where p.id <> public.me() and length(trim(p_q)) >= 2
    and (p.code = upper(trim(p_q)) or strpos(lower(p.name), lower(trim(p_q))) > 0)
  order by p.name limit 10
$$;

create or replace function public.send_request(p_to uuid) returns text language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.me(); f public.friendships;
begin
  if p_to = eu or not exists (select 1 from public.profiles where id = p_to) then raise exception 'pessoa invalida'; end if;
  select * into f from public.friendships where least(a,b) = least(eu,p_to) and greatest(a,b) = greatest(eu,p_to);
  if found then
    if f.accepted then return 'amigos'; end if;
    if f.a = eu then return 'pendente'; end if;
    perform public.answer_request(p_to, true); return 'aceite';
  end if;
  if (select count(*) from public.friendships where a = eu and not accepted) >= 30 then raise exception 'demasiados pedidos'; end if;
  insert into public.friendships (a, b) values (eu, p_to);
  return 'enviado';
end $$;

create or replace function public.answer_request(p_from uuid, p_accept boolean) returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.me();
begin
  if p_accept then
    update public.friendships set accepted = true where a = p_from and b = eu and not accepted;
    if found then insert into public.notifications (user_id, from_id, type) values (p_from, eu, 'aceite'); end if;
  else
    delete from public.friendships where a = p_from and b = eu and not accepted;
  end if;
end $$;

create or replace function public.remove_friend(p_id uuid) returns void language sql security definer set search_path = '' as $$
  delete from public.friendships where (a = public.me() and b = p_id) or (b = public.me() and a = p_id)
$$;

create or replace function public.social() returns json language sql security definer set search_path = '' as $$
  select json_build_object(
    'requests', coalesce((select json_agg(json_build_object('id',p.id,'name',p.name) order by f.created_at desc)
       from public.friendships f join public.profiles p on p.id = f.a where f.b = public.me() and not f.accepted), '[]'::json),
    'friends', coalesce((select json_agg(json_build_object('id',p.id,'name',p.name) order by p.name)
       from public.friendships f join public.profiles p on p.id = case when f.a = public.me() then f.b else f.a end
       where public.me() in (f.a, f.b) and f.accepted), '[]'::json),
    'notes', coalesce((select json_agg(x) from (select n.id, n.type, n.game, n.seen, p.name
       from public.notifications n join public.profiles p on p.id = n.from_id
       where n.user_id = public.me() order by n.id desc limit 20) x), '[]'::json))
$$;

create or replace function public.mark_seen() returns void language sql security definer set search_path = '' as $$
  update public.notifications set seen = true where user_id = public.me()
$$;

create or replace function public.friends_ranking(p_game text)
returns table (user_id uuid, name text, score int) language sql security definer set search_path = '' as $$
  select s.user_id, s.name, s.score from public.scores s
  where s.game = p_game and (s.user_id = public.me() or exists (
    select 1 from public.friendships f where f.accepted and ((f.a = public.me() and f.b = s.user_id) or (f.b = public.me() and f.a = s.user_id))))
  order by case when p_game = 'memoria' then s.score else -s.score end, s.updated_at limit 10
$$;

-- Guarda o melhor resultado, recusa valores impossíveis e avisa os amigos ultrapassados.
create or replace function public.submit_score(p_game text, p_score int) returns void language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.me(); v_name text; antes int; sinal int;
begin
  if p_score is null or not (
       (p_game = 'wordle'   and p_score between 1 and 6)
    or (p_game = 'memoria'  and p_score between 8 and 500)
    or (p_game = 'reflexos' and p_score between 1 and 80)
    or (p_game = 'seq'      and p_score between 1 and 100))
  then raise exception 'pontuacao invalida'; end if;
  sinal := case when p_game = 'memoria' then -1 else 1 end;
  v_name := public.sync_profile()->>'name';
  select score into antes from public.scores where user_id = eu and game = p_game;
  if antes is not null and p_score * sinal <= antes * sinal then return; end if;
  insert into public.scores (user_id, game, name, score) values (eu, p_game, v_name, p_score)
  on conflict (user_id, game) do update set score = excluded.score, name = excluded.name, updated_at = now();
  insert into public.notifications (user_id, from_id, type, game)
  select s.user_id, eu, 'ultrapassado', p_game from public.scores s
  join public.friendships f on f.accepted and ((f.a = eu and f.b = s.user_id) or (f.b = eu and f.a = s.user_id))
  where s.game = p_game and p_score * sinal > s.score * sinal and (antes is null or antes * sinal <= s.score * sinal);
end $$;

revoke all on function public.me(), public.sync_profile(), public.find_people(text), public.send_request(uuid), public.answer_request(uuid,boolean),
  public.remove_friend(uuid), public.social(), public.mark_seen(), public.friends_ranking(text), public.submit_score(text,int) from public, anon;
grant execute on function public.sync_profile(), public.find_people(text), public.send_request(uuid), public.answer_request(uuid,boolean),
  public.remove_friend(uuid), public.social(), public.mark_seen(), public.friends_ranking(text), public.submit_score(text,int) to authenticated;
