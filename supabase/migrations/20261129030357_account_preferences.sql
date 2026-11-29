create function public.saturno_preferences(display_name text, view_mode text) returns void
language plpgsql security invoker set search_path='' as $$
begin
  update public.profiles as p set display_name=saturno_preferences.display_name where p.id=(select auth.uid());
  if not found then raise insufficient_privilege; end if;
  insert into public.user_preferences(user_id,view_mode) values((select auth.uid()),saturno_preferences.view_mode)
  on conflict on constraint user_preferences_pkey do update set view_mode=excluded.view_mode;
end;
$$;
revoke all on function public.saturno_preferences(text,text) from public,anon;
grant execute on function public.saturno_preferences(text,text) to authenticated;

create function saturno_private.list_sessions()
returns table(id uuid,device text,started_at timestamptz,is_current boolean)
language sql stable security definer set search_path='' as $$
  select s.id, left(coalesce(s.user_agent,''),512),s.created_at,s.id::text=auth.jwt()->>'session_id'
  from auth.sessions s
  where s.user_id=(select auth.uid())
    and (select saturno_private.role_for_session()) is not null
    and (s.not_after is null or s.not_after>now())
  order by s.created_at desc
  limit 50
$$;
revoke all on function saturno_private.list_sessions() from public,anon;
grant execute on function saturno_private.list_sessions() to authenticated;
create function public.saturno_sessions()
returns table(id uuid,device text,started_at timestamptz,is_current boolean)
language sql stable security invoker set search_path='' as $$select * from saturno_private.list_sessions()$$;
revoke all on function public.saturno_sessions() from public,anon;
grant execute on function public.saturno_sessions() to authenticated;

