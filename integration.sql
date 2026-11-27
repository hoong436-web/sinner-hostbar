begin;
create table if not exists public.sinner_notifications(id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id), title text not null, body text not null, category text not null, task_id uuid references public.sinner_tasks(id), read_at timestamptz, created_at timestamptz not null default now());
alter table public.sinner_notifications enable row level security;
drop policy if exists notification_read on public.sinner_notifications;
create policy notification_read on public.sinner_notifications for select to authenticated using(public.is_member() and member_id=auth.uid());
drop policy if exists notification_mark on public.sinner_notifications;
create policy notification_mark on public.sinner_notifications for update to authenticated using(public.is_member() and member_id=auth.uid()) with check(member_id=auth.uid());
grant select on public.sinner_notifications to authenticated;
grant update(read_at) on public.sinner_notifications to authenticated;
alter table public.sinner_tasks add column if not exists kind text not null default 'mission';
alter table public.sinner_tasks add column if not exists due_at timestamptz;
create or replace function public.sinner_task_notice() returns trigger language plpgsql security definer set search_path=public as $$
begin
if TG_OP='INSERT' then insert into sinner_notifications(member_id,title,body,category,task_id) values(new.member_id,case when new.kind='penalty' then '벌칙 배정' else '미션 배정' end,new.title,'미션',new.id);
elsif old.status is distinct from new.status then
insert into sinner_notifications(member_id,title,body,category,task_id) values(new.member_id,case new.status when 'approved' then '미션 승인' when 'rejected' then '미션 반려' when 'submitted' then '인증 제출 완료' when 'refused' then '미션 거부' else '미션 상태 변경' end,new.title, '미션',new.id);
if new.status='approved' and new.reward>0 then insert into sinner_notifications(member_id,title,body,category,task_id) values(new.member_id,'포인트 지급',new.reward||'P 지급 완료','보상',new.id); end if;
if new.status='refused' and new.kind='mission' then insert into sinner_tasks(member_id,title,reward,kind) select new.member_id,title||' — '||body,0,'penalty' from sinner_catalog where kind='penalty' order by random() limit 1; end if;
end if; return new; end $$;
drop trigger if exists sinner_task_notice on public.sinner_tasks;
create trigger sinner_task_notice after insert or update of status on public.sinner_tasks for each row execute function public.sinner_task_notice();
insert into public.sinner_notifications(member_id,title,body,category,task_id) select t.member_id,'미션 배정',t.title,'미션',t.id from public.sinner_tasks t where not exists(select 1 from public.sinner_notifications n where n.task_id=t.id);
create or replace function public.sinner_notice_publish() returns trigger language plpgsql security definer set search_path=public as $$ begin if new.kind='notice' then insert into sinner_notifications(member_id,title,body,category) select id,new.title,new.body,'공지' from members where approved; end if; return new; end $$;
drop trigger if exists sinner_notice_publish on public.sinner_catalog;
create trigger sinner_notice_publish after insert on public.sinner_catalog for each row execute function public.sinner_notice_publish();
commit;
begin;
create table if not exists public.sinner_presence(member_id uuid primary key references members(id), room text not null, avatar jsonb not null, updated_at timestamptz default now());
create table if not exists public.sinner_inventory(member_id uuid references members(id), item_id uuid references sinner_catalog(id), primary key(member_id,item_id));
create table if not exists public.sinner_mail(id uuid primary key default gen_random_uuid(), sender uuid references members(id), recipient uuid references members(id), body text not null check(length(body) between 1 and 2000), created_at timestamptz default now());
create table if not exists public.sinner_round(id boolean primary key default true check(id), phase text not null default 'waiting', round_no integer default 0, king text, command text, targets integer[], deadline timestamptz, paused_at timestamptz);
insert into sinner_round(id) values(true) on conflict do nothing;
create table if not exists public.sinner_players(id text primary key, nickname text not null, ready boolean default false, bot boolean default false, number integer);
create table if not exists public.sinner_round_log(id bigint generated always as identity primary key, round_no integer, event text, created_at timestamptz default now());
 do $$ declare t text; begin foreach t in array array['sinner_presence','sinner_inventory','sinner_mail','sinner_round','sinner_players','sinner_round_log'] loop execute format('alter table public.%I enable row level security',t); execute format('grant select on public.%I to authenticated',t); execute format('drop policy if exists read_member on public.%I',t); end loop; end $$;
create policy read_member on sinner_presence for select to authenticated using(is_member());
create policy read_member on sinner_inventory for select to authenticated using(is_admin() or member_id=auth.uid());
create policy read_member on sinner_mail for select to authenticated using(is_admin() or (is_member() and auth.uid() in (sender,recipient)));
create policy read_member on sinner_round for select to authenticated using(is_member());
create policy read_member on sinner_round_log for select to authenticated using(is_member());
create policy read_member on sinner_players for select to authenticated using(is_member() and (id=auth.uid()::text or is_admin()));
revoke select on sinner_players from authenticated;
grant select(id,nickname,ready,bot) on sinner_players to authenticated;
create or replace function sinner_roster() returns table(id text,nickname text,ready boolean,bot boolean,number integer) language sql security definer set search_path=public as $$ select p.id,p.nickname,p.ready,p.bot,case when p.id=auth.uid()::text then p.number end from sinner_players p where is_member() $$;
create or replace function sinner_move(a jsonb, r text) returns void language plpgsql security definer set search_path=public as $$ begin if not is_member() then raise exception 'Not approved'; end if; insert into sinner_presence values(auth.uid(),r,a,now()) on conflict(member_id) do update set room=excluded.room,avatar=excluded.avatar,updated_at=now(); end $$;
create or replace function sinner_buy(i uuid) returns void language plpgsql security definer set search_path=public as $$ declare price integer; begin if not is_member() then raise exception 'Not approved'; end if; select amount into price from sinner_catalog where id=i and kind='item'; if not found then raise exception 'Unknown item'; end if; perform 1 from members where id=auth.uid() for update; if exists(select 1 from sinner_inventory where member_id=auth.uid() and item_id=i) then raise exception 'Already owned'; end if; update members set points=points-price where id=auth.uid() and points>=price; if not found then raise exception 'Insufficient points'; end if; insert into sinner_inventory values(auth.uid(),i); insert into sinner_ledger(member_id,delta) values(auth.uid(),-price); end $$;
create or replace function sinner_send_mail(rec uuid,msg text) returns void language plpgsql security definer set search_path=public as $$ begin if not is_member() or not exists(select 1 from members where id=rec and approved) then raise exception 'Invalid recipient'; end if; insert into sinner_mail(sender,recipient,body) values(auth.uid(),rec,msg); insert into sinner_notifications(member_id,title,body,category) values(rec,'새 편지','편지함을 확인하세요','공지'); end $$;
create or replace function sinner_directory() returns table(id uuid,nickname text) language sql security definer set search_path=public as $$ select m.id,m.nickname from members m where m.approved and is_member() $$;
create or replace function sinner_game(action text, arg jsonb default '{}') returns void language plpgsql security definer set search_path=public as $$ declare s sinner_round%rowtype; k text; n integer; x record; cmd text; nums integer[]; begin
if not is_member() then raise exception 'Not approved'; end if; select * into s from sinner_round where id for update;
if action='join' then if s.phase not in ('waiting','finished') then raise exception 'Round active'; end if; if (select count(*) from sinner_players)>=15 and not exists(select 1 from sinner_players where id=auth.uid()::text) then raise exception 'Full'; end if; insert into sinner_players(id,nickname,ready) select id::text,nickname,true from members where id=auth.uid() on conflict(id) do update set ready=true; return;
elsif action='leave' then if s.phase not in ('waiting','finished') then raise exception 'Round active'; end if; delete from sinner_players where id=auth.uid()::text; return;
elsif action='order' then if s.phase<>'order' or s.king<>auth.uid()::text then raise exception 'Not king'; end if;
elsif not is_admin() then raise exception 'Admin required'; end if;
if action='bot' then if s.phase not in ('waiting','finished') or (select count(*) from sinner_players)>=15 then raise exception 'Cannot add bot'; end if; insert into sinner_players values('bot-'||gen_random_uuid(),'AI '||(select count(*)+1 from sinner_players),true,true,null); return;
elsif action='clearbots' then if s.phase not in ('waiting','finished') then raise exception 'Round active'; end if; delete from sinner_players where bot; return;
elsif action in ('start','next') then if s.phase not in ('waiting','finished') then raise exception 'Finish current round first'; end if; if (select count(*) from sinner_players where ready)<2 then raise exception 'Need two players'; end if; select id into k from sinner_players where ready order by random() limit 1; update sinner_players set number=null; n=0; for x in select id from sinner_players where ready and id<>k order by random() loop n=n+1; update sinner_players set number=n where id=x.id; end loop; update sinner_round set phase='order',round_no=round_no+1,king=k,command=null,targets=null,deadline=null,paused_at=null where id; insert into sinner_round_log(round_no,event) values(s.round_no+1,'start'); insert into sinner_notifications(member_id,title,body,category) select id,'라운드 시작','왕게임 시작','왕게임' from members where approved; if k like 'bot-%' then cmd='오늘의 기분을 한 문장으로 표현하기'; nums=array[1]; else return; end if;
elsif action='order' then cmd=left(trim(arg->>'command'),500); select array_agg(distinct v::integer) into nums from jsonb_array_elements_text(arg->'targets') v; if coalesce(cmd,'')='' or coalesce(cardinality(nums),0)=0 or exists(select 1 from unnest(nums) v where not exists(select 1 from sinner_players where number=v)) then raise exception 'Invalid order'; end if;
elsif action='pause' then if s.phase not in ('order','mission') then raise exception 'Not active'; end if; update sinner_round set paused_at=now() where id and paused_at is null; return;
elsif action='resume' then update sinner_round set deadline=deadline+(now()-paused_at),paused_at=null where id and paused_at is not null; return;
elsif action='finish' then update sinner_round set phase='finished',paused_at=null where id; insert into sinner_round_log(round_no,event) values(s.round_no,'finish'); insert into sinner_notifications(member_id,title,body,category) select id,'라운드 종료','왕게임 종료','왕게임' from members where approved; return;
else raise exception 'Unknown action'; end if;
if s.paused_at is not null then raise exception 'Paused'; end if;
update sinner_round set phase='mission',command=cmd,targets=nums,deadline=case when coalesce((arg->>'minutes')::integer,0)>0 then now()+make_interval(mins=>(arg->>'minutes')::integer) end where id;
insert into sinner_tasks(member_id,title,reward,kind,due_at) select p.id::uuid,cmd,10,'mission',(select deadline from sinner_round where id) from sinner_players p where not p.bot and p.number=any(nums);
insert into sinner_round_log(round_no,event) select (select round_no from sinner_round where id),nickname||' : AI 자동 인증 완료' from sinner_players where bot and number=any(nums);
end $$;
revoke all on function sinner_roster(),sinner_move(jsonb,text),sinner_buy(uuid),sinner_send_mail(uuid,text),sinner_directory(),sinner_game(text,jsonb) from public;
grant execute on function sinner_roster(),sinner_move(jsonb,text),sinner_buy(uuid),sinner_send_mail(uuid,text),sinner_directory(),sinner_game(text,jsonb) to authenticated;
commit;
begin;
create table if not exists public.sinner_profiles(member_id uuid primary key references members(id), appearance jsonb not null, updated_at timestamptz default now());
create table if not exists public.sinner_achievements(member_id uuid references members(id), code text, earned_at timestamptz default now(), primary key(member_id,code));
alter table sinner_profiles enable row level security;
alter table sinner_achievements enable row level security;
drop policy if exists own_read on sinner_profiles;
create policy own_read on sinner_profiles for select to authenticated using(is_admin() or (is_member() and member_id=auth.uid()));
drop policy if exists own_read on sinner_achievements;
create policy own_read on sinner_achievements for select to authenticated using(is_admin() or (is_member() and member_id=auth.uid()));
grant select on sinner_profiles,sinner_achievements to authenticated;
create or replace function sinner_save_profile(a jsonb) returns void language plpgsql security definer set search_path=public as $$ begin
if not is_member() or jsonb_typeof(a)<>'object' or length(a::text)>4000 then raise exception 'Invalid profile'; end if;
insert into sinner_profiles values(auth.uid(),a,now()) on conflict(member_id) do update set appearance=excluded.appearance,updated_at=now(); end $$;
create or replace function sinner_award_achievement() returns trigger language plpgsql security definer set search_path=public as $$ declare n integer; c text; reward integer; begin
if new.status='approved' and old.status is distinct from new.status and new.kind='mission' then
select count(*) into n from sinner_tasks where member_id=new.member_id and status='approved' and kind='mission';
for c,reward in select * from (values ('first_mission',5),('five_missions',20)) v(code,amount) where (code='first_mission' and n>=1) or (code='five_missions' and n>=5) loop
insert into sinner_achievements(member_id,code) values(new.member_id,c) on conflict do nothing;
if found then update members set points=points+reward where id=new.member_id; insert into sinner_ledger(member_id,delta) values(new.member_id,reward); insert into sinner_notifications(member_id,title,body,category) values(new.member_id,'업적 달성',c||' · '||reward||'P','보상'); end if;
end loop; end if; return new; end $$;
drop trigger if exists sinner_achievement_trigger on sinner_tasks;
create trigger sinner_achievement_trigger after update of status on sinner_tasks for each row execute function sinner_award_achievement();
create or replace function sinner_backup() returns jsonb language plpgsql security definer set search_path=public as $$ declare t text; v jsonb; out jsonb='{}'; begin if not is_admin() then raise exception 'Admin required'; end if; foreach t in array array['members','settings','chat_messages','sinner_catalog','sinner_tasks','sinner_ledger','sinner_notifications','sinner_inventory','sinner_mail','sinner_profiles','sinner_achievements','sinner_round','sinner_players','sinner_round_log'] loop execute format('select coalesce(jsonb_agg(to_jsonb(x)),''[]''::jsonb) from public.%I x',t) into v; out=out||jsonb_build_object(t,v); end loop; return out; end $$;
-- Non-destructive recovery: insert missing rows only, never overwrite current balances or permissions.
create or replace function sinner_restore(b jsonb) returns void language plpgsql security definer set search_path=public as $$ declare t text; begin if not is_admin() then raise exception 'Admin required'; end if; foreach t in array array['settings','sinner_catalog','sinner_tasks','sinner_ledger','sinner_notifications','sinner_inventory','sinner_mail','sinner_profiles','sinner_achievements'] loop if jsonb_typeof(b->t)='array' then execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I,$1) on conflict do nothing',t,t) using b->t; end if; end loop; end $$;
revoke all on function sinner_save_profile(jsonb),sinner_backup(),sinner_restore(jsonb) from public;
grant execute on function sinner_save_profile(jsonb),sinner_backup(),sinner_restore(jsonb) to authenticated;
commit;
