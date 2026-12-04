-- SINNER 19차: 장터마당 윷놀이
-- 기존 데이터/테이블을 삭제하지 않는 추가 마이그레이션입니다.
begin;

create table if not exists public.sinner_yut_rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null default '장터마당 윷놀이',
  game_mode text not null check (game_mode in ('solo','team')),
  capacity integer not null check (
    (game_mode='solo' and capacity between 2 and 4) or
    (game_mode='team' and capacity between 2 and 16)
  ),
  reward_points integer not null default 10 check (reward_points between 1 and 100),
  host_id uuid not null references public.members(id),
  phase text not null default 'waiting' check (phase in ('waiting','playing','finished')),
  players jsonb not null default '[]'::jsonb,
  game jsonb not null default '{}'::jsonb,
  current_player uuid references public.members(id),
  winner_team text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sinner_yut_rooms_phase_created_idx on public.sinner_yut_rooms(phase, created_at desc);

create table if not exists public.sinner_yut_presence (
  member_id uuid primary key references public.members(id) on delete cascade,
  nickname text not null,
  x integer not null default 600,
  y integer not null default 720,
  direction integer not null default 0 check (direction between 0 and 3),
  appearance jsonb not null default '{}'::jsonb,
  emote text,
  emote_until timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists sinner_yut_presence_updated_idx on public.sinner_yut_presence(updated_at desc);

create table if not exists public.sinner_yut_chat (
  id bigint generated always as identity primary key,
  room_key text not null,
  member_id uuid not null references public.members(id) on delete cascade,
  nickname text not null,
  body text not null check (length(body) between 1 and 100),
  created_at timestamptz not null default now()
);
create index if not exists sinner_yut_chat_room_id_idx on public.sinner_yut_chat(room_key, id desc);

create table if not exists public.sinner_yut_snacks (
  member_id uuid not null references public.members(id) on delete cascade,
  snack_code text not null check (snack_code in ('yeot','sikhye','yakgwa','hotteok','tteok')),
  quantity integer not null default 0 check (quantity >= 0),
  primary key(member_id, snack_code)
);

create table if not exists public.sinner_yut_stats (
  member_id uuid primary key references public.members(id) on delete cascade,
  played integer not null default 0,
  wins integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.sinner_yut_rooms enable row level security;
alter table public.sinner_yut_presence enable row level security;
alter table public.sinner_yut_chat enable row level security;
alter table public.sinner_yut_snacks enable row level security;
alter table public.sinner_yut_stats enable row level security;
revoke all on public.sinner_yut_rooms, public.sinner_yut_presence, public.sinner_yut_chat, public.sinner_yut_snacks, public.sinner_yut_stats from anon, authenticated;

create or replace function public.sinner_yut_next_node(p_current integer, p_previous integer, p_branch text)
returns integer language plpgsql immutable as $$
begin
  if p_current = 0 then return 1;
  elsif p_current between 1 and 4 then return p_current + 1;
  elsif p_current = 5 then return case when p_branch='diagonal' then 20 else 6 end;
  elsif p_current between 6 and 9 then return p_current + 1;
  elsif p_current = 10 then return case when p_branch='diagonal' then 25 else 11 end;
  elsif p_current between 11 and 14 then return p_current + 1;
  elsif p_current between 15 and 18 then return p_current + 1;
  elsif p_current = 19 then return 0;
  elsif p_current = 20 then return 21;
  elsif p_current = 21 then return 22;
  elsif p_current = 22 then
    if p_previous = 21 then return 23;
    elsif p_previous = 26 then return 27;
    else return 23;
    end if;
  elsif p_current = 23 then return 24;
  elsif p_current = 24 then return 15;
  elsif p_current = 25 then return 26;
  elsif p_current = 26 then return 22;
  elsif p_current = 27 then return 28;
  elsif p_current = 28 then return 0;
  end if;
  return null;
end $$;

create or replace function public.sinner_yut_action(
  p_action text,
  p_room uuid default null,
  p_arg jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
  me uuid := auth.uid();
  r public.sinner_yut_rooms%rowtype;
  v_players jsonb;
  v_teams jsonb;
  v_team jsonb;
  v_pieces jsonb;
  v_piece jsonb;
  v_game jsonb;
  v_roll jsonb;
  v_sticks jsonb := '[]'::jsonb;
  v_team_members jsonb;
  v_team_id text;
  v_team_idx integer;
  v_idx integer;
  v_j integer;
  v_k integer;
  v_n integer;
  v_flat integer := 0;
  v_mark_flat boolean := false;
  v_backdo boolean := false;
  v_steps integer;
  v_piece_id integer;
  v_start integer;
  v_current integer;
  v_previous integer;
  v_next integer;
  v_dest integer;
  v_branch text := coalesce(p_arg->>'branch','outer');
  v_trail jsonb;
  v_newtrail jsonb;
  v_done boolean := false;
  v_capture boolean := false;
  v_bonus boolean := false;
  v_winner text;
  v_reward integer;
  v_points integer;
  v_turn_started timestamptz;
  v_name text;
  v_mode text;
  v_capacity integer;
  v_room_name text;
  v_color text;
  v_player jsonb;
  v_current_id uuid;
  v_next_id uuid;
  v_turn_index integer;
  v_next_index integer;
  v_pos integer;
  v_has_piece boolean := false;
  v_notify uuid;
  v_list jsonb;
  v_stats jsonb;
  v_snack text;
  v_price integer;
begin
  if me is null or not coalesce(public.is_member(),false) then
    raise exception '승인 회원만 이용할 수 있습니다.';
  end if;
  if p_action is null then raise exception '잘못된 요청입니다.'; end if;

  if p_action='list' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'id',q.id,'name',q.name,'game_mode',q.game_mode,'capacity',q.capacity,
      'reward_points',q.reward_points,'host_id',q.host_id,'phase',q.phase,
      'players',jsonb_array_length(q.players),'created_at',q.created_at
    ) order by q.created_at desc),'[]'::jsonb)
    into v_list
    from (select * from public.sinner_yut_rooms where phase in ('waiting','playing') order by created_at desc limit 40) q;
    return jsonb_build_object('rooms',v_list);
  elsif p_action='rank' then
    select coalesce(jsonb_agg(jsonb_build_object('member_id',s.member_id,'nickname',m.nickname,'played',s.played,'wins',s.wins) order by s.wins desc,s.played desc,s.updated_at asc),'[]'::jsonb)
    into v_stats from public.sinner_yut_stats s join public.members m on m.id=s.member_id where m.approved limit 30;
    return jsonb_build_object('ranking',v_stats);
  elsif p_action='create' then
    v_mode:=coalesce(p_arg->>'game_mode','team');
    v_capacity:=coalesce((p_arg->>'capacity')::integer,4);
    v_room_name:=left(coalesce(nullif(trim(p_arg->>'name'),''),'장터마당 윷놀이'),30);
    if v_mode not in ('solo','team') or
       (v_mode='solo' and v_capacity not between 2 and 4) or
       (v_mode='team' and v_capacity not between 2 and 16) then
      raise exception '개인전은 2~4명, 팀전은 2~16명까지 만들 수 있습니다.';
    end if;
    if exists(select 1 from public.sinner_yut_rooms z, lateral jsonb_array_elements(z.players) a(v)
              where z.phase in ('waiting','playing') and v->>'id'=me::text) then
      raise exception '이미 다른 윷놀이 방에 참가 중입니다.';
    end if;
    select nickname into v_name from public.members where id=me;
    insert into public.sinner_yut_rooms(name,game_mode,capacity,reward_points,host_id,players)
    values(v_room_name,v_mode,v_capacity,10,me,
      jsonb_build_array(jsonb_build_object('id',me,'nickname',coalesce(v_name,'회원'),'ready',true,'seat',1,'team_id',null,'left',false)))
    returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',true);
  end if;

  if p_action in ('state','join','watch','ready','leave','start','throw','move','skip','timeout') then
    if p_room is null then raise exception '방 정보가 없습니다.'; end if;
    if p_action in ('state','watch') then
      select * into r from public.sinner_yut_rooms where id=p_room;
    else
      select * into r from public.sinner_yut_rooms where id=p_room for update;
    end if;
    if not found then raise exception '윷놀이 방을 찾을 수 없습니다.'; end if;
  end if;

  if p_action='state' or p_action='watch' then
    return jsonb_build_object('room',to_jsonb(r),'is_player',exists(select 1 from jsonb_array_elements(r.players) a(v) where v->>'id'=me::text and not coalesce((v->>'left')::boolean,false)), 'is_host',r.host_id=me);

  elsif p_action='join' then
    if r.phase<>'waiting' then raise exception '진행 중인 게임은 관전만 가능합니다.'; end if;
    if exists(select 1 from jsonb_array_elements(r.players) a(v) where v->>'id'=me::text) then
      return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);
    end if;
    if jsonb_array_length(r.players)>=r.capacity then raise exception '빈자리가 없습니다.'; end if;
    if exists(select 1 from public.sinner_yut_rooms z, lateral jsonb_array_elements(z.players) a(v)
              where z.id<>r.id and z.phase in ('waiting','playing') and v->>'id'=me::text) then
      raise exception '이미 다른 윷놀이 방에 참가 중입니다.';
    end if;
    select nickname into v_name from public.members where id=me;
    v_players:=r.players||jsonb_build_array(jsonb_build_object('id',me,'nickname',coalesce(v_name,'회원'),'ready',false,'seat',jsonb_array_length(r.players)+1,'team_id',null,'left',false));
    update public.sinner_yut_rooms set players=v_players,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',false);

  elsif p_action='ready' then
    if r.phase<>'waiting' then raise exception '게임이 이미 시작됐습니다.'; end if;
    v_players:=r.players;
    v_has_piece:=false;
    for v_idx in 0..jsonb_array_length(v_players)-1 loop
      v_player:=v_players->v_idx;
      if v_player->>'id'=me::text then
        v_player:=v_player||jsonb_build_object('ready',not coalesce((v_player->>'ready')::boolean,false));
        v_players:=jsonb_set(v_players,array[v_idx::text],v_player,true);
        v_has_piece:=true;
      end if;
    end loop;
    if not v_has_piece then raise exception '이 방의 참가자가 아닙니다.'; end if;
    update public.sinner_yut_rooms set players=v_players,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);

  elsif p_action='leave' then
    if r.phase='playing' then raise exception '게임 중에는 나갈 수 없습니다. 관전 화면으로 돌아가거나 경기가 끝난 뒤 나가 주세요.'; end if;
    select coalesce(jsonb_agg(a.v order by a.ord),'[]'::jsonb) into v_players
    from jsonb_array_elements(r.players) with ordinality a(v,ord) where a.v->>'id'<>me::text;
    if jsonb_array_length(v_players)=jsonb_array_length(r.players) then
      return jsonb_build_object('room',to_jsonb(r),'is_player',false,'is_host',false);
    end if;
    if jsonb_array_length(v_players)=0 then
      delete from public.sinner_yut_rooms where id=r.id;
      return jsonb_build_object('deleted',true,'is_player',false,'is_host',false);
    end if;
    v_current_id:=r.host_id;
    if r.host_id=me then v_current_id:=(v_players->0->>'id')::uuid; end if;
    update public.sinner_yut_rooms set players=v_players,host_id=v_current_id,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',false,'is_host',false);

  elsif p_action='start' then
    if r.host_id<>me then raise exception '방장만 게임을 시작할 수 있습니다.'; end if;
    if r.phase<>'waiting' then raise exception '이미 시작된 게임입니다.'; end if;
    v_n:=jsonb_array_length(r.players);
    if v_n<2 then raise exception '두 명 이상 참가해야 합니다.'; end if;
    if exists(select 1 from jsonb_array_elements(r.players) a(v) where not coalesce((v->>'ready')::boolean,false)) then
      raise exception '모든 참가자가 준비해야 시작할 수 있습니다.';
    end if;
    v_players:=r.players;
    v_teams:='[]'::jsonb;
    if r.game_mode='solo' then
      for v_idx in 0..v_n-1 loop
        v_team_id:='team-'||(v_idx+1)::text;
        v_color:=case v_idx when 0 then '#b94f65' when 1 then '#397c9b' when 2 then '#63854b' else '#9465a8' end;
        v_team:=jsonb_build_object('id',v_team_id,'name',coalesce(v_players->v_idx->>'nickname','회원')||' 팀','color',v_color,
          'members',jsonb_build_array(v_players->v_idx->>'id'),
          'pieces',jsonb_build_array(
            jsonb_build_object('id',0,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',1,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',2,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',3,'trail','[]'::jsonb,'done',false)));
        v_teams:=v_teams||jsonb_build_array(v_team);
        v_players:=jsonb_set(v_players,array[v_idx::text],(v_players->v_idx)||jsonb_build_object('team_id',v_team_id),true);
      end loop;
    else
      for v_idx in 0..1 loop
        v_team_id:='team-'||(v_idx+1)::text;
        v_color:=case v_idx when 0 then '#b94f65' else '#397c9b' end;
        select coalesce(jsonb_agg(a.v->>'id' order by a.ord),'[]'::jsonb) into v_team_members
        from jsonb_array_elements(v_players) with ordinality a(v,ord)
        where mod(a.ord-1,2)=v_idx;
        v_team:=jsonb_build_object('id',v_team_id,'name',case v_idx when 0 then 'A팀' else 'B팀' end,'color',v_color,
          'members',v_team_members,
          'pieces',jsonb_build_array(
            jsonb_build_object('id',0,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',1,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',2,'trail','[]'::jsonb,'done',false),
            jsonb_build_object('id',3,'trail','[]'::jsonb,'done',false)));
        v_teams:=v_teams||jsonb_build_array(v_team);
      end loop;
      for v_idx in 0..v_n-1 loop
        v_team_id:=case when mod(v_idx,2)=0 then 'team-1' else 'team-2' end;
        v_players:=jsonb_set(v_players,array[v_idx::text],(v_players->v_idx)||jsonb_build_object('team_id',v_team_id),true);
      end loop;
    end if;
    v_game:=jsonb_build_object('teams',v_teams,'turn_index',0,'turn_player_id',v_players->0->>'id','turn_started_at',now(),'roll',null,'last_event','게임 시작!','history','[]'::jsonb);
    update public.sinner_yut_rooms set phase='playing',players=v_players,game=v_game,current_player=(v_players->0->>'id')::uuid,winner_team=null,updated_at=now()
    where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',true);

  elsif p_action='throw' then
    if r.phase<>'playing' then raise exception '진행 중인 게임이 아닙니다.'; end if;
    if r.current_player<>me then raise exception '아직 본인 차례가 아닙니다.'; end if;
    if r.game->'roll' is not null and r.game->'roll'<>'null'::jsonb then raise exception '먼저 윷말을 이동해 주세요.'; end if;
    for v_idx in 1..4 loop
      v_mark_flat:=random()<0.5;
      if v_mark_flat then v_flat:=v_flat+1; end if;
      v_sticks:=v_sticks||jsonb_build_array(jsonb_build_object('flat',v_mark_flat,'marked',v_idx=1));
    end loop;
    v_backdo:=v_flat=1 and coalesce((v_sticks->0->>'flat')::boolean,false);
    v_steps:=case when v_backdo then -1 when v_flat=0 then 5 when v_flat=4 then 4 else v_flat end;
    v_name:=case when v_backdo then '빽도' when v_flat=0 then '모' when v_flat=1 then '도' when v_flat=2 then '개' when v_flat=3 then '걸' else '윷' end;
    v_roll:=jsonb_build_object('sticks',v_sticks,'flat_count',v_flat,'steps',v_steps,'name',v_name,'backdo',v_backdo,'at',now());
    v_game:=jsonb_set(r.game,'{roll}',v_roll,true);
    v_game:=jsonb_set(v_game,'{last_event}',to_jsonb(v_name||'!'),true);
    update public.sinner_yut_rooms set game=v_game,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);

  elsif p_action='skip' then
    if r.phase<>'playing' or r.current_player<>me then raise exception '본인 차례가 아닙니다.'; end if;
    v_roll:=r.game->'roll';
    if v_roll is null or v_roll='null'::jsonb or not coalesce((v_roll->>'backdo')::boolean,false) then raise exception '넘길 수 있는 차례가 아닙니다.'; end if;
    v_players:=r.players;
    select a.v->>'team_id' into v_team_id from jsonb_array_elements(v_players) a(v) where a.v->>'id'=me::text;
    if not exists(select 1 from jsonb_array_elements(r.game->'teams') as tt(team), lateral jsonb_array_elements(tt.team->'pieces') as pp(piece) where tt.team->>'id'=v_team_id and jsonb_array_length(coalesce(pp.piece->'trail','[]'::jsonb))>0 and not coalesce((pp.piece->>'done')::boolean,false)) then
      raise exception '빽도로 이동할 말이 없습니다.';
    end if;
    v_current_id:=me;
    v_turn_index:=coalesce((r.game->>'turn_index')::integer,0);
    v_next_index:=(v_turn_index+1)%jsonb_array_length(v_players);
    v_next_id:=(v_players->v_next_index->>'id')::uuid;
    v_game:=jsonb_set(r.game,'{roll}','null'::jsonb,true);
    v_game:=jsonb_set(v_game,'{turn_index}',to_jsonb(v_next_index),true);
    v_game:=jsonb_set(v_game,'{turn_player_id}',to_jsonb(v_next_id::text),true);
    v_game:=jsonb_set(v_game,'{turn_started_at}',to_jsonb(now()),true);
    v_game:=jsonb_set(v_game,'{last_event}',to_jsonb('빽도 · 이동할 말이 없어 차례를 넘겼습니다.'),true);
    update public.sinner_yut_rooms set game=v_game,current_player=v_next_id,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);

  elsif p_action='timeout' then
    if r.phase<>'playing' then raise exception '진행 중인 게임이 아닙니다.'; end if;
    v_turn_started:=nullif(r.game->>'turn_started_at','')::timestamptz;
    if v_turn_started is null or now()<v_turn_started+interval '45 seconds' then raise exception '차례 시간이 아직 남았습니다.'; end if;
    v_players:=r.players;
    v_turn_index:=coalesce((r.game->>'turn_index')::integer,0);
    v_next_index:=(v_turn_index+1)%jsonb_array_length(v_players);
    v_next_id:=(v_players->v_next_index->>'id')::uuid;
    v_game:=jsonb_set(r.game,'{roll}','null'::jsonb,true);
    v_game:=jsonb_set(v_game,'{turn_index}',to_jsonb(v_next_index),true);
    v_game:=jsonb_set(v_game,'{turn_player_id}',to_jsonb(v_next_id::text),true);
    v_game:=jsonb_set(v_game,'{turn_started_at}',to_jsonb(now()),true);
    v_game:=jsonb_set(v_game,'{last_event}',to_jsonb('45초 동안 응답이 없어 차례가 넘어갔습니다.'),true);
    update public.sinner_yut_rooms set game=v_game,current_player=v_next_id,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);

  elsif p_action='move' then
    if r.phase<>'playing' or r.current_player<>me then raise exception '본인 차례가 아닙니다.'; end if;
    v_roll:=r.game->'roll';
    if v_roll is null or v_roll='null'::jsonb then raise exception '먼저 윷을 던져 주세요.'; end if;
    v_piece_id:=coalesce((p_arg->>'piece_id')::integer,-1);
    if v_piece_id not between 0 and 3 then raise exception '윷말을 선택해 주세요.'; end if;
    v_players:=r.players;
    select a.v->>'team_id' into v_team_id from jsonb_array_elements(v_players) a(v) where a.v->>'id'=me::text;
    if v_team_id is null then raise exception '참가자 정보를 찾을 수 없습니다.'; end if;
    v_teams:=r.game->'teams';
    v_team_idx:=null;
    for v_idx in 0..jsonb_array_length(v_teams)-1 loop
      if v_teams->v_idx->>'id'=v_team_id then v_team_idx:=v_idx; end if;
    end loop;
    if v_team_idx is null then raise exception '팀 정보를 찾을 수 없습니다.'; end if;
    v_team:=v_teams->v_team_idx;
    v_pieces:=v_team->'pieces';
    v_piece:=v_pieces->v_piece_id;
    if coalesce((v_piece->>'done')::boolean,false) then raise exception '이미 완주한 말입니다.'; end if;
    v_trail:=coalesce(v_piece->'trail','[]'::jsonb);
    v_n:=jsonb_array_length(v_trail);
    v_start:=case when v_n=0 then -1 else (v_trail->>(v_n-1))::integer end;
    v_steps:=(v_roll->>'steps')::integer;
    v_newtrail:=v_trail;
    v_done:=false;
    if v_steps=-1 then
      if v_n=0 then raise exception '빽도로 이동할 말이 없습니다.'; end if;
      if v_n=1 then v_newtrail:='[]'::jsonb;
      else v_newtrail:=v_trail-(v_n-1); end if;
      v_dest:=case when jsonb_array_length(v_newtrail)=0 then -1 else (v_newtrail->>(jsonb_array_length(v_newtrail)-1))::integer end;
    else
      if v_n=0 then v_newtrail:='[0]'::jsonb; end if;
      for v_k in 1..v_steps loop
        v_n:=jsonb_array_length(v_newtrail);
        v_current:=(v_newtrail->>(v_n-1))::integer;
        v_previous:=case when v_n>=2 then (v_newtrail->>(v_n-2))::integer else null end;
        v_next:=public.sinner_yut_next_node(v_current,v_previous,v_branch);
        if v_next is null then raise exception '윷판 이동 경로 오류'; end if;
        v_newtrail:=v_newtrail||to_jsonb(v_next);
        if v_next=0 and v_current in (19,28) then v_done:=true; exit; end if;
      end loop;
      v_dest:=case when v_done then -2 else (v_newtrail->>(jsonb_array_length(v_newtrail)-1))::integer end;
    end if;

    -- 같은 팀의 같은 칸에 올라탄 말은 함께 이동합니다.
    for v_j in 0..jsonb_array_length(v_pieces)-1 loop
      v_piece:=v_pieces->v_j;
      v_trail:=coalesce(v_piece->'trail','[]'::jsonb);
      v_n:=jsonb_array_length(v_trail);
      v_pos:=case when v_n=0 then -1 else (v_trail->>(v_n-1))::integer end;
      if v_j=v_piece_id or (v_start>=0 and v_pos=v_start and not coalesce((v_piece->>'done')::boolean,false)) then
        v_piece:=v_piece||jsonb_build_object('trail',v_newtrail,'done',v_done);
        v_pieces:=jsonb_set(v_pieces,array[v_j::text],v_piece,true);
      end if;
    end loop;
    v_team:=jsonb_set(v_team,'{pieces}',v_pieces,true);
    v_teams:=jsonb_set(v_teams,array[v_team_idx::text],v_team,true);

    -- 상대 팀 말이 있는 칸에 도착하면 해당 말들을 출발점으로 돌려보냅니다.
    if v_dest>=0 and not v_done then
      for v_idx in 0..jsonb_array_length(v_teams)-1 loop
        v_team:=v_teams->v_idx;
        if v_team->>'id'<>v_team_id then
          v_pieces:=v_team->'pieces';
          for v_j in 0..jsonb_array_length(v_pieces)-1 loop
            v_piece:=v_pieces->v_j;
            v_trail:=coalesce(v_piece->'trail','[]'::jsonb);
            v_n:=jsonb_array_length(v_trail);
            v_pos:=case when v_n=0 then -1 else (v_trail->>(v_n-1))::integer end;
            if v_pos=v_dest and not coalesce((v_piece->>'done')::boolean,false) then
              v_piece:=v_piece||jsonb_build_object('trail','[]'::jsonb,'done',false);
              v_pieces:=jsonb_set(v_pieces,array[v_j::text],v_piece,true);
              v_capture:=true;
            end if;
          end loop;
          v_team:=jsonb_set(v_team,'{pieces}',v_pieces,true);
          v_teams:=jsonb_set(v_teams,array[v_idx::text],v_team,true);
        end if;
      end loop;
    end if;

    v_game:=jsonb_set(r.game,'{teams}',v_teams,true);
    v_game:=jsonb_set(v_game,'{roll}','null'::jsonb,true);
    v_name:=case when v_done then '말 한 개 완주!' when v_capture then '상대 말을 잡았습니다! 추가로 한 번 더 던집니다.' else '말 이동 완료' end;
    v_game:=jsonb_set(v_game,'{last_event}',to_jsonb(v_name),true);

    select tt.team->>'id' into v_winner
    from jsonb_array_elements(v_teams) as tt(team)
    where not exists (
      select 1 from jsonb_array_elements(tt.team->'pieces') as pp(piece)
      where not coalesce((pp.piece->>'done')::boolean,false)
    ) limit 1;

    if v_winner is not null then
      v_reward:=r.reward_points;
      for v_idx in 0..jsonb_array_length(v_players)-1 loop
        v_player:=v_players->v_idx;
        if v_player->>'team_id'=v_winner then
          v_current_id:=(v_player->>'id')::uuid;
          update public.members set points=points+v_reward where id=v_current_id returning points into v_points;
          if not found then raise exception '승리 포인트 지급 계정을 찾을 수 없습니다.'; end if;
          insert into public.sinner_ledger(member_id,delta) values(v_current_id,v_reward);
          insert into public.sinner_notifications(member_id,title,body,category)
          values(v_current_id,'윷놀이 승리',r.name||' · 승리 보상 '||v_reward||'P 지급','보상');
        end if;
        insert into public.sinner_yut_stats(member_id,played,wins,updated_at)
        values((v_player->>'id')::uuid,1,case when v_player->>'team_id'=v_winner then 1 else 0 end,now())
        on conflict(member_id) do update set played=public.sinner_yut_stats.played+1,
          wins=public.sinner_yut_stats.wins+case when v_player->>'team_id'=v_winner then 1 else 0 end,updated_at=now();
      end loop;
      v_game:=jsonb_set(v_game,'{last_event}',to_jsonb((select tt.team->>'name' from jsonb_array_elements(v_teams) as tt(team) where tt.team->>'id'=v_winner)||' 승리! 팀원 전원에게 '||v_reward||'P씩 지급했습니다.'),true);
      update public.sinner_yut_rooms set phase='finished',game=v_game,winner_team=v_winner,updated_at=now() where id=r.id returning * into r;
      return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me,'reward_points',v_reward);
    end if;

    v_bonus:=coalesce((v_roll->>'backdo')::boolean,false)=false and ((v_roll->>'steps')::integer in (4,5) or v_capture);
    if not v_bonus then
      v_turn_index:=coalesce((r.game->>'turn_index')::integer,0);
      v_next_index:=(v_turn_index+1)%jsonb_array_length(v_players);
      v_next_id:=(v_players->v_next_index->>'id')::uuid;
      v_game:=jsonb_set(v_game,'{turn_index}',to_jsonb(v_next_index),true);
      v_game:=jsonb_set(v_game,'{turn_player_id}',to_jsonb(v_next_id::text),true);
    else
      v_next_id:=me;
      v_game:=jsonb_set(v_game,'{last_event}',to_jsonb(v_name||' · 추가 던지기!'),true);
    end if;
    v_game:=jsonb_set(v_game,'{turn_started_at}',to_jsonb(now()),true);
    update public.sinner_yut_rooms set game=v_game,current_player=v_next_id,updated_at=now() where id=r.id returning * into r;
    return jsonb_build_object('room',to_jsonb(r),'is_player',true,'is_host',r.host_id=me);
  end if;

  raise exception '지원하지 않는 윷놀이 요청입니다.';
end $$;

create or replace function public.sinner_yut_presence(
  p_action text default 'heartbeat',
  p_x integer default 600,
  p_y integer default 720,
  p_direction integer default 0,
  p_appearance jsonb default '{}'::jsonb,
  p_emote text default null
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare me uuid:=auth.uid(); nick text; result jsonb;
begin
  if me is null or not coalesce(public.is_member(),false) then raise exception '승인 회원만 이용할 수 있습니다.'; end if;
  if p_action='leave' then delete from public.sinner_yut_presence where member_id=me; return '[]'::jsonb; end if;
  if p_action<>'heartbeat' then raise exception '잘못된 요청입니다.'; end if;
  select nickname into nick from public.members where id=me;
  insert into public.sinner_yut_presence(member_id,nickname,x,y,direction,appearance,emote,emote_until,updated_at)
  values(me,coalesce(nick,'회원'),greatest(0,least(1200,coalesce(p_x,600))),greatest(0,least(900,coalesce(p_y,720))),greatest(0,least(3,coalesce(p_direction,0))),coalesce(p_appearance,'{}'::jsonb),p_emote,case when p_emote='dance' then now()+interval '5 seconds' else null end,now())
  on conflict(member_id) do update set nickname=excluded.nickname,x=excluded.x,y=excluded.y,direction=excluded.direction,
    appearance=excluded.appearance,emote=excluded.emote,emote_until=excluded.emote_until,updated_at=now();
  select coalesce(jsonb_agg(jsonb_build_object('id',member_id,'nickname',nickname,'x',x,'y',y,'direction',direction,'appearance',appearance,'emote',emote,'emote_until',emote_until) order by nickname),'[]'::jsonb)
  into result from public.sinner_yut_presence where updated_at>now()-interval '20 seconds';
  return result;
end $$;

create or replace function public.sinner_yut_chat(p_room text, p_message text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare me uuid:=auth.uid(); nick text; result jsonb; room_uuid uuid;
begin
  if me is null or not coalesce(public.is_member(),false) then raise exception '승인 회원만 이용할 수 있습니다.'; end if;
  if p_room is null or (p_room<>'lobby' and p_room !~ '^game:[0-9a-fA-F-]{36}$') then raise exception '잘못된 채팅방입니다.'; end if;
  if p_room like 'game:%' then
    room_uuid:=substring(p_room from 6)::uuid;
    if not exists(select 1 from public.sinner_yut_rooms where id=room_uuid) then raise exception '윷놀이 방을 찾을 수 없습니다.'; end if;
  end if;
  if p_message is not null then
    if length(trim(p_message)) not between 1 and 100 then raise exception '메시지는 1~100자로 입력해 주세요.'; end if;
    select nickname into nick from public.members where id=me;
    insert into public.sinner_yut_chat(room_key,member_id,nickname,body) values(p_room,me,coalesce(nick,'회원'),trim(p_message));
  end if;
  select coalesce(jsonb_agg(to_jsonb(q) order by q.id),'[]'::jsonb) into result
  from (select id,nickname,body,member_id as sender,created_at from public.sinner_yut_chat where room_key=p_room order by id desc limit 40) q;
  return result;
end $$;

create or replace function public.sinner_yut_snack(p_action text, p_snack text default null)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare me uuid:=auth.uid(); nick text; price integer; current_points integer; qty integer; result jsonb;
begin
  if me is null or not coalesce(public.is_member(),false) then raise exception '승인 회원만 이용할 수 있습니다.'; end if;
  if p_action='state' then
    select points into current_points from public.members where id=me;
    select coalesce(jsonb_object_agg(snack_code,quantity),'{}'::jsonb) into result from public.sinner_yut_snacks where member_id=me;
    return jsonb_build_object('points',current_points,'snacks',coalesce(result,'{}'::jsonb));
  end if;
  if p_snack is null or p_snack not in ('yeot','sikhye','yakgwa','hotteok','tteok') then raise exception '간식 종류를 확인해 주세요.'; end if;
  if p_action='buy' then
    price:=case p_snack when 'yeot' then 5 when 'sikhye' then 10 when 'yakgwa' then 15 when 'hotteok' then 15 else 20 end;
    perform 1 from public.members where id=me for update;
    update public.members set points=points-price where id=me and points>=price returning points into current_points;
    if not found then raise exception '포인트가 부족합니다. (%P 필요)',price; end if;
    insert into public.sinner_ledger(member_id,delta) values(me,-price);
    insert into public.sinner_yut_snacks(member_id,snack_code,quantity) values(me,p_snack,1)
    on conflict(member_id,snack_code) do update set quantity=public.sinner_yut_snacks.quantity+1;
    select coalesce(jsonb_object_agg(snack_code,quantity),'{}'::jsonb) into result from public.sinner_yut_snacks where member_id=me;
    insert into public.sinner_notifications(member_id,title,body,category)
    values(me,'장터 간식 구매',case p_snack when 'yeot' then '전통 엿' when 'sikhye' then '식혜' when 'yakgwa' then '약과' when 'hotteok' then '호떡' else '떡꼬치' end||' 구매 · '||price||'P 차감','구매');
    return jsonb_build_object('points',current_points,'snacks',coalesce(result,'{}'::jsonb),'bought',p_snack,'price',price);
  elsif p_action='eat' then
    update public.sinner_yut_snacks set quantity=quantity-1 where member_id=me and snack_code=p_snack and quantity>0 returning quantity into qty;
    if not found then raise exception '보유한 간식이 없습니다.'; end if;
    select points into current_points from public.members where id=me;
    select coalesce(jsonb_object_agg(snack_code,quantity),'{}'::jsonb) into result from public.sinner_yut_snacks where member_id=me and quantity>0;
    return jsonb_build_object('points',current_points,'snacks',coalesce(result,'{}'::jsonb),'ate',p_snack,'dance_seconds',5);
  end if;
  raise exception '지원하지 않는 간식 요청입니다.';
end $$;

revoke all on function public.sinner_yut_next_node(integer,integer,text) from public,anon,authenticated;
revoke all on function public.sinner_yut_action(text,uuid,jsonb) from public,anon,authenticated;
revoke all on function public.sinner_yut_presence(text,integer,integer,integer,jsonb,text) from public,anon,authenticated;
revoke all on function public.sinner_yut_chat(text,text) from public,anon,authenticated;
revoke all on function public.sinner_yut_snack(text,text) from public,anon,authenticated;
grant execute on function public.sinner_yut_action(text,uuid,jsonb) to authenticated;
grant execute on function public.sinner_yut_presence(text,integer,integer,integer,jsonb,text) to authenticated;
grant execute on function public.sinner_yut_chat(text,text) to authenticated;
grant execute on function public.sinner_yut_snack(text,text) to authenticated;

commit;
