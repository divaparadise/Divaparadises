--
-- PostgreSQL database dump
--

\restrict WiQwiwh0WoOKdJlY3YI7iX7AuEwPggzqT0Oxa2httMKj5fuigJQFQdfj9CCBPwd

-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: admin_set_user_role(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.admin_set_user_role(p_user_id uuid, p_role text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  target_level integer;
  actor_level integer := public.current_role_level();
  remaining_owners integer;
begin
  if not public.can_manage_members() then
    raise exception 'MEMBERS_ADMIN_ONLY' using errcode = '42501';
  end if;

  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_role = 'guest' then
    raise exception 'GUEST_IS_VIRTUAL' using errcode = '22023';
  end if;

  select d.level into target_level
  from public.role_definitions d
  where d.role = p_role;

  if target_level is null then
    raise exception 'UNKNOWN_ROLE: %', p_role using errcode = '22023';
  end if;

  if not public.is_owner() and target_level >= actor_level then
    raise exception 'ROLE_TOO_HIGH: % (level %)', p_role, target_level
      using errcode = '42501';
  end if;

  if exists (
    select 1 from public.profiles where id = p_user_id and role = 'owner'
  ) and p_role <> 'owner' then
    select count(*) into remaining_owners
    from public.profiles
    where role = 'owner';

    if remaining_owners <= 1 then
      raise exception 'LAST_OWNER' using errcode = '42501';
    end if;
  end if;

  update public.profiles set role = p_role where id = p_user_id;

  if not found then
    raise exception 'PROFILE_NOT_FOUND' using errcode = 'P0002';
  end if;
end;
$$;


--
-- Name: approve_writer_application(uuid, boolean); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.approve_writer_application(p_application_id uuid, p_approve boolean) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  app public.writer_applications%rowtype;
begin
  if not public.can_manage_members() then
    raise exception 'MEMBERS_ADMIN_ONLY' using errcode = '42501';
  end if;

  select * into app
  from public.writer_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'APPLICATION_NOT_FOUND';
  end if;

  update public.writer_applications
  set status = case when p_approve then 'approved' else 'rejected' end,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = app.id;

  if p_approve then
    -- Grant content-creation rights without ever demoting a staff member.
    update public.profiles
    set role = 'mesy_member'
    where id = app.user_id
      and public.role_level(role) < 20;
  end if;
end;
$$;


--
-- Name: can_audit(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_audit() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 40; $$;


--
-- Name: can_create_content(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_create_content() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 20; $$;


--
-- Name: can_edit_novel(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_edit_novel(p_novel_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select exists (
    select 1 from public.novels n
    where n.id = p_novel_id
      and (
        n.owner_id = auth.uid()
        or public.is_admin()
        or exists (
          select 1 from public.novel_collaborators c
          where c.novel_id = n.id
            and c.user_id = auth.uid()
            and c.role in ('co_writer', 'editor')
        )
      )
  );
$$;


--
-- Name: can_edit_writer_project(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_edit_writer_project(p_project_id text) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select exists (
    select 1 from public.writer_projects p
    where p.id = p_project_id
      and (p.owner_id = auth.uid() or public.is_admin())
  );
$$;


--
-- Name: can_manage_finance(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_manage_finance() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 60; $$;


--
-- Name: can_manage_members(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_manage_members() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 70; $$;


--
-- Name: can_manage_support(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_manage_support() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 50; $$;


--
-- Name: can_read_chapter(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.can_read_chapter(p_chapter_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select exists (
    select 1
    from public.chapters c
    join public.novels n on n.id = c.novel_id
    where c.id = p_chapter_id
      and n.status = 'published'
      and (
        c.price_coins = 0
        or n.owner_id = auth.uid()
        or public.is_admin()
        or exists (
          select 1 from public.purchases p
          where p.user_id = auth.uid()
            and (
              p.chapter_id = c.id
              or (p.chapter_id is null and p.novel_id = n.id)
            )
        )
      )
  );
$$;


--
-- Name: current_role_level(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.current_role_level() RETURNS integer
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select coalesce(
    (
      select d.level
      from public.profiles p
      join public.role_definitions d on d.role = p.role
      where p.id = auth.uid()
    ),
    0
  );
$$;


--
-- Name: ensure_my_profile(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.ensure_my_profile() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  u record;
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  if exists (select 1 from public.profiles where id = auth.uid()) then
    return;
  end if;

  select au.id, au.email, au.raw_user_meta_data into u
  from auth.users au
  where au.id = auth.uid();

  if found then
    perform public.provision_profile(u.id, u.email, u.raw_user_meta_data);
  end if;
end;
$$;


--
-- Name: grant_coins(uuid, integer, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.grant_coins(p_user_id uuid, p_amount integer, p_reason text DEFAULT 'grant'::text) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  new_balance integer;
begin
  if not (public.can_manage_finance() or coalesce(auth.role(), '') = 'service_role') then
    raise exception 'FINANCE_ADMIN_ONLY' using errcode = '42501';
  end if;

  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  update public.profiles
  set coins = coins + p_amount
  where id = p_user_id
  returning coins into new_balance;

  if new_balance is null then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  insert into public.coin_transactions (user_id, amount, type, reason)
  values (p_user_id, p_amount, 'buy', coalesce(p_reason, 'grant'));

  return new_balance;
end;
$$;


--
-- Name: grant_membership(uuid, text, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.grant_membership(target_user uuid, target_plan text, months integer DEFAULT 1) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  if not (public.can_manage_finance() or public.can_manage_members()) then
    raise exception 'FINANCE_OR_MEMBERS_ADMIN_ONLY' using errcode = '42501';
  end if;

  insert into public.memberships (user_id, plan_id, status, started_at, current_period_end)
  values (
    target_user,
    target_plan,
    'active',
    now(),
    now() + (greatest(months, 1) || ' months')::interval
  )
  on conflict (user_id) do update set
    plan_id = excluded.plan_id,
    status = 'active',
    current_period_end = excluded.current_period_end,
    updated_at = now();
end;
$$;


--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  perform public.provision_profile(new.id, new.email, new.raw_user_meta_data);
  return new;
end;
$$;


--
-- Name: has_role_level(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.has_role_level(p_min integer) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select public.current_role_level() >= coalesce(p_min, 0);
$$;


--
-- Name: is_admin(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 80; $$;


--
-- Name: is_owner(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_owner() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 100; $$;


--
-- Name: is_staff(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_staff() RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$ select public.current_role_level() >= 50; $$;


--
-- Name: provision_profile(uuid, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.provision_profile(p_user_id uuid, p_email text, p_meta jsonb) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  meta jsonb := coalesce(p_meta, '{}'::jsonb);
  base_name text;
  candidate text;
  suffix integer := 0;
  attempts integer := 0;
begin
  base_name := coalesce(nullif(trim(meta ->> 'username'), ''), nullif(split_part(p_email, '@', 1), ''));
  base_name := lower(regexp_replace(coalesce(base_name, 'diva'), '[^a-z0-9_]', '', 'g'));
  if length(base_name) < 3 then
    base_name := 'diva';
  end if;

  candidate := base_name;

  loop
    attempts := attempts + 1;

    begin
      insert into public.profiles (id, username, display_name, avatar_url, role, coins)
      values (
        p_user_id,
        candidate,
        coalesce(nullif(trim(meta ->> 'display_name'), ''), candidate),
        nullif(trim(meta ->> 'avatar_url'), ''),
        'free_user',
        100
      )
      on conflict (id) do nothing;
      return;
    exception when unique_violation then
      suffix := suffix + 1;
      candidate := base_name || suffix::text;
      if attempts >= 20 then
        raise;
      end if;
    end;
  end loop;
end;
$$;


--
-- Name: role_level(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.role_level(p_role text) RETURNS integer
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  select coalesce(
    (select d.level from public.role_definitions d where d.role = p_role),
    0
  );
$$;


--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


--
-- Name: spend_coins(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.spend_coins(p_chapter_id uuid) RETURNS integer
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
declare
  uid uuid := auth.uid();
  ch public.chapters%rowtype;
  n public.novels%rowtype;
  new_balance integer;
begin
  if uid is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select * into ch from public.chapters where id = p_chapter_id;
  if not found then
    raise exception 'CHAPTER_NOT_FOUND';
  end if;

  select * into n from public.novels where id = ch.novel_id;
  if not found or n.status <> 'published' then
    raise exception 'CHAPTER_NOT_AVAILABLE';
  end if;

  if ch.price_coins <= 0 then
    raise exception 'CHAPTER_IS_FREE';
  end if;

  if exists (
    select 1 from public.purchases p
    where p.user_id = uid
      and (
        p.chapter_id = ch.id
        or (p.chapter_id is null and p.novel_id = n.id)
      )
  ) then
    raise exception 'ALREADY_PURCHASED';
  end if;

  select coins into new_balance
  from public.profiles
  where id = uid
  for update;

  if new_balance is null then
    raise exception 'PROFILE_NOT_FOUND';
  end if;

  if new_balance < ch.price_coins then
    raise exception 'INSUFFICIENT_COINS';
  end if;

  update public.profiles
  set coins = coins - ch.price_coins
  where id = uid
  returning coins into new_balance;

  insert into public.purchases (user_id, novel_id, chapter_id, price_coins)
  values (uid, n.id, ch.id, ch.price_coins);

  insert into public.coin_transactions (user_id, amount, type, reason)
  values (uid, -ch.price_coins, 'spend', 'unlock_chapter:' || ch.id);

  return new_balance;
end;
$$;


--
-- Name: sync_follow_counts(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sync_follow_counts() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
begin
  if tg_op = 'INSERT' then
    update public.profiles set follower_count = follower_count + 1
      where id = new.following_id;
    update public.profiles set following_count = following_count + 1
      where id = new.follower_id;
    return new;
  end if;

  update public.profiles set follower_count = greatest(follower_count - 1, 0)
    where id = old.following_id;
  update public.profiles set following_count = greatest(following_count - 1, 0)
    where id = old.follower_id;
  return old;
end;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: assets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.assets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    novel_id uuid NOT NULL,
    chapter_id uuid,
    type text NOT NULL,
    storage_path text NOT NULL,
    url text NOT NULL,
    title text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT assets_type_check CHECK ((type = ANY (ARRAY['image'::text, 'video'::text, 'audio'::text])))
);


--
-- Name: chapters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chapters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    novel_id uuid NOT NULL,
    title text NOT NULL,
    content_html text DEFAULT ''::text NOT NULL,
    content_json jsonb,
    page_type text DEFAULT 'text'::text NOT NULL,
    order_index integer NOT NULL,
    price_coins integer DEFAULT 0 NOT NULL,
    is_locked boolean DEFAULT false NOT NULL,
    word_count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chapters_order_index_check CHECK ((order_index >= 1)),
    CONSTRAINT chapters_page_type_check CHECK ((page_type = ANY (ARRAY['text'::text, 'comic'::text, 'video'::text]))),
    CONSTRAINT chapters_price_coins_check CHECK ((price_coins >= 0)),
    CONSTRAINT chapters_word_count_check CHECK ((word_count >= 0))
);


--
-- Name: novels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.novels (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid NOT NULL,
    title text NOT NULL,
    author text NOT NULL,
    description text,
    cover_url text,
    genre text,
    status text DEFAULT 'draft'::text NOT NULL,
    price_type text DEFAULT 'free'::text NOT NULL,
    price_coins integer DEFAULT 0 NOT NULL,
    is_comic boolean DEFAULT false NOT NULL,
    is_video boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT novels_price_coins_check CHECK ((price_coins >= 0)),
    CONSTRAINT novels_price_consistency CHECK ((((price_type = 'free'::text) AND (price_coins = 0)) OR ((price_type = ANY (ARRAY['coin'::text, 'locked'::text])) AND (price_coins > 0)))),
    CONSTRAINT novels_price_type_check CHECK ((price_type = ANY (ARRAY['free'::text, 'coin'::text, 'locked'::text]))),
    CONSTRAINT novels_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text])))
);


--
-- Name: chapter_catalog; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.chapter_catalog AS
 SELECT c.id,
    c.novel_id,
    c.title,
    c.page_type,
    c.order_index,
    c.price_coins,
    c.is_locked,
    c.word_count,
    c.created_at,
    c.updated_at
   FROM (public.chapters c
     JOIN public.novels n ON ((n.id = c.novel_id)))
  WHERE (n.status = 'published'::text);


--
-- Name: chapter_notes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chapter_notes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chapter_id uuid NOT NULL,
    user_id uuid NOT NULL,
    anchor jsonb,
    content text NOT NULL,
    resolved boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chapter_notes_content_check CHECK (((char_length(content) >= 1) AND (char_length(content) <= 2000)))
);


--
-- Name: chapter_versions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chapter_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chapter_id uuid NOT NULL,
    content_html text NOT NULL,
    content_json jsonb,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: coin_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coin_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    amount integer NOT NULL,
    type text NOT NULL,
    reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT coin_transactions_type_check CHECK ((type = ANY (ARRAY['buy'::text, 'spend'::text, 'earn'::text])))
);


--
-- Name: comments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chapter_id uuid NOT NULL,
    user_id uuid NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT comments_content_check CHECK (((char_length(content) >= 1) AND (char_length(content) <= 2000)))
);


--
-- Name: follows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.follows (
    follower_id uuid NOT NULL,
    following_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT follows_check CHECK ((follower_id <> following_id))
);


--
-- Name: novel_collaborators; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.novel_collaborators (
    novel_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role text DEFAULT 'co_writer'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT novel_collaborators_role_check CHECK ((role = ANY (ARRAY['co_writer'::text, 'editor'::text, 'viewer'::text])))
);


--
-- Name: user_code_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_code_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    username text NOT NULL,
    avatar_url text,
    role text DEFAULT 'free_user'::text NOT NULL,
    coins integer DEFAULT 100 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_code text DEFAULT ('DIVA-'::text || lpad((nextval('public.user_code_seq'::regclass))::text, 6, '0'::text)) NOT NULL,
    display_name text NOT NULL,
    bio text,
    avatar_3d_url text,
    socials jsonb DEFAULT '{}'::jsonb NOT NULL,
    is_verified boolean DEFAULT false NOT NULL,
    follower_count integer DEFAULT 0 NOT NULL,
    following_count integer DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT profiles_coins_check CHECK ((coins >= 0)),
    CONSTRAINT profiles_role_not_guest_check CHECK ((role <> 'guest'::text))
);


--
-- Name: purchases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.purchases (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    novel_id uuid NOT NULL,
    chapter_id uuid,
    price_coins integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT purchases_price_coins_check CHECK ((price_coins >= 0))
);


--
-- Name: reactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    chapter_id uuid NOT NULL,
    type text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT reactions_type_check CHECK ((type = ANY (ARRAY['like'::text, 'love'::text, 'laugh'::text, 'sad'::text, 'angry'::text, 'fire'::text])))
);


--
-- Name: role_definitions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_definitions (
    role text NOT NULL,
    level integer NOT NULL,
    label_th text NOT NULL,
    label_en text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    is_staff boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: share_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.share_links (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    novel_id uuid NOT NULL,
    chapter_id uuid,
    token text DEFAULT encode(extensions.gen_random_bytes(16), 'hex'::text) NOT NULL,
    created_by uuid NOT NULL,
    expires_at timestamp with time zone,
    max_views integer,
    view_count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT share_links_max_views_check CHECK (((max_views IS NULL) OR (max_views > 0))),
    CONSTRAINT share_links_view_count_check CHECK ((view_count >= 0))
);


--
-- Name: writer_applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_applications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    pen_name text NOT NULL,
    bio text,
    genres text[] DEFAULT '{}'::text[] NOT NULL,
    sample_url text,
    status text DEFAULT 'pending'::text NOT NULL,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_applications_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])))
);


--
-- Name: writer_asset_folders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_asset_folders (
    id text NOT NULL,
    project_id text NOT NULL,
    name text NOT NULL,
    kind text DEFAULT 'all'::text NOT NULL,
    path text DEFAULT ''::text NOT NULL,
    color text DEFAULT '#f6c66b'::text NOT NULL,
    icon text DEFAULT 'folder'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_asset_folders_icon_check CHECK ((icon = ANY (ARRAY['image'::text, 'music'::text, 'video'::text, 'folder'::text]))),
    CONSTRAINT writer_asset_folders_kind_check CHECK ((kind = ANY (ARRAY['all'::text, 'image'::text, 'audio'::text, 'video'::text])))
);


--
-- Name: writer_assets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_assets (
    id text NOT NULL,
    project_id text NOT NULL,
    folder_id text DEFAULT ''::text NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    mime_type text DEFAULT ''::text NOT NULL,
    storage_path text DEFAULT ''::text NOT NULL,
    url text DEFAULT ''::text NOT NULL,
    size_bytes bigint DEFAULT 0 NOT NULL,
    tags text[] DEFAULT '{}'::text[] NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_assets_size_bytes_check CHECK ((size_bytes >= 0)),
    CONSTRAINT writer_assets_type_check CHECK ((type = ANY (ARRAY['image'::text, 'audio'::text, 'video'::text])))
);


--
-- Name: writer_chapters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_chapters (
    id text NOT NULL,
    project_id text NOT NULL,
    title text NOT NULL,
    page_type text DEFAULT 'chapter'::text NOT NULL,
    page_number integer,
    content text DEFAULT ''::text NOT NULL,
    style jsonb DEFAULT '{}'::jsonb NOT NULL,
    background_color text DEFAULT '#f5efe6'::text NOT NULL,
    media_blocks jsonb DEFAULT '[]'::jsonb NOT NULL,
    scene jsonb DEFAULT '{}'::jsonb NOT NULL,
    order_index integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_chapters_order_index_check CHECK ((order_index >= 0)),
    CONSTRAINT writer_chapters_page_number_check CHECK (((page_number IS NULL) OR (page_number >= 0))),
    CONSTRAINT writer_chapters_page_type_check CHECK ((page_type = ANY (ARRAY['cover'::text, 'toc'::text, 'chapter'::text, 'back_cover'::text])))
);


--
-- Name: writer_characters; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_characters (
    id text NOT NULL,
    project_id text NOT NULL,
    name text NOT NULL,
    alias text DEFAULT ''::text NOT NULL,
    role text DEFAULT 'Supporting'::text NOT NULL,
    archetype text DEFAULT ''::text NOT NULL,
    age text DEFAULT ''::text NOT NULL,
    appearance text DEFAULT ''::text NOT NULL,
    personality text DEFAULT ''::text NOT NULL,
    lie text DEFAULT ''::text NOT NULL,
    wound text DEFAULT ''::text NOT NULL,
    want text DEFAULT ''::text NOT NULL,
    need text DEFAULT ''::text NOT NULL,
    voice text DEFAULT ''::text NOT NULL,
    quirks text DEFAULT ''::text NOT NULL,
    arc text DEFAULT ''::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_characters_role_check CHECK ((role = ANY (ARRAY['Protagonist'::text, 'Antagonist'::text, 'Foil'::text, 'Mentor'::text, 'Supporting'::text])))
);


--
-- Name: writer_checklist_state; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_checklist_state (
    project_id text NOT NULL,
    checklist jsonb DEFAULT '[]'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: writer_cover_configs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_cover_configs (
    project_id text NOT NULL,
    config jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: writer_outline_beats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_outline_beats (
    id text NOT NULL,
    project_id text NOT NULL,
    framework text NOT NULL,
    act text DEFAULT ''::text NOT NULL,
    title text NOT NULL,
    summary text DEFAULT ''::text NOT NULL,
    order_index integer DEFAULT 0 NOT NULL,
    tension integer DEFAULT 5 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT writer_outline_beats_framework_check CHECK ((framework = ANY (ARRAY['save_the_cat'::text, 'heros_journey'::text, 'three_act'::text]))),
    CONSTRAINT writer_outline_beats_order_index_check CHECK ((order_index >= 0)),
    CONSTRAINT writer_outline_beats_tension_check CHECK (((tension >= 1) AND (tension <= 10)))
);


--
-- Name: writer_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.writer_projects (
    id text NOT NULL,
    owner_id uuid NOT NULL,
    title text NOT NULL,
    author text DEFAULT ''::text NOT NULL,
    genre text DEFAULT 'Fiction'::text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    active_chapter_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Data for Name: assets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.assets (id, novel_id, chapter_id, type, storage_path, url, title, created_at) FROM stdin;
\.


--
-- Data for Name: chapter_notes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chapter_notes (id, chapter_id, user_id, anchor, content, resolved, created_at) FROM stdin;
\.


--
-- Data for Name: chapter_versions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chapter_versions (id, chapter_id, content_html, content_json, created_by, created_at) FROM stdin;
\.


--
-- Data for Name: chapters; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chapters (id, novel_id, title, content_html, content_json, page_type, order_index, price_coins, is_locked, word_count, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: coin_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.coin_transactions (id, user_id, amount, type, reason, created_at) FROM stdin;
\.


--
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.comments (id, chapter_id, user_id, content, created_at) FROM stdin;
\.


--
-- Data for Name: follows; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.follows (follower_id, following_id, created_at) FROM stdin;
\.


--
-- Data for Name: novel_collaborators; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.novel_collaborators (novel_id, user_id, role, created_at) FROM stdin;
\.


--
-- Data for Name: novels; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.novels (id, owner_id, title, author, description, cover_url, genre, status, price_type, price_coins, is_comic, is_video, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.profiles (id, username, avatar_url, role, coins, created_at, user_code, display_name, bio, avatar_3d_url, socials, is_verified, follower_count, following_count, updated_at) FROM stdin;
\.


--
-- Data for Name: purchases; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.purchases (id, user_id, novel_id, chapter_id, price_coins, created_at) FROM stdin;
\.


--
-- Data for Name: reactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reactions (id, user_id, chapter_id, type, created_at) FROM stdin;
\.


--
-- Data for Name: role_definitions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.role_definitions (role, level, label_th, label_en, description, is_staff, sort_order, created_at) FROM stdin;
owner	100	เจ้าของระบบ	Owner	เจ้าของระบบทั้งหมด ดูแลทุกส่วนและแต่งตั้งผู้ดูแลระดับสูง	t	100	2026-11-30 15:27:38.123475+00
super_admin	90	ผู้ดูแลระบบสูงสุด	Super Admin	ดูแลทั้งระบบ MESy แทนเจ้าของระบบ	t	90	2026-11-30 15:27:38.123475+00
pro_admin	80	ผู้บริหารระดับสูง	Pro Admin	บริหารเนื้อหา แพลตฟอร์ม และทีมงาน	t	80	2026-11-30 15:27:38.123475+00
member_admin	70	ผู้ดูแลสมาชิก	Member Admin	จัดการสมาชิก บทบาท และคำขอเป็นนักเขียน	t	70	2026-11-30 15:27:38.123475+00
finance_admin	60	ผู้ดูแลการเงิน	Finance Admin	ดูแล Wallet, Ledger และสมาชิกภาพ	t	60	2026-11-30 15:27:38.123475+00
support_admin	50	ผู้ดูแลลูกค้า	Support Admin	ดูแล Ticket, คอมเมนต์ และรายงานปัญหา	t	50	2026-11-30 15:27:38.123475+00
auditor	40	ผู้ตรวจสอบ	Auditor	ตรวจสอบข้อมูลได้แต่แก้ไขไม่ได้	f	40	2026-11-30 15:27:38.123475+00
partner_admin	30	ผู้ดูแลพันธมิตร	Partner Admin	ดูแลเว็บไซต์พันธมิตร	f	30	2026-11-30 15:27:38.123475+00
mesy_member	20	สมาชิก MESy	MESy Member	สมาชิกที่สร้างคอนเทนต์ได้ (นิยาย เพลง ห้องเขียน)	f	20	2026-11-30 15:27:38.123475+00
free_user	10	ผู้ใช้ฟรี	Free User	อ่าน ฟัง คอมเมนต์ ติดตาม และซื้อด้วยเหรียญ	f	10	2026-11-30 15:27:38.123475+00
guest	0	ผู้เยี่ยมชม	Guest	ผู้เยี่ยมชมที่ยังไม่เข้าสู่ระบบ (ไม่บันทึกใน profiles)	f	0	2026-11-30 15:27:38.123475+00
\.


--
-- Data for Name: share_links; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.share_links (id, novel_id, chapter_id, token, created_by, expires_at, max_views, view_count, created_at) FROM stdin;
\.


--
-- Data for Name: writer_applications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_applications (id, user_id, pen_name, bio, genres, sample_url, status, reviewed_by, reviewed_at, created_at) FROM stdin;
\.


--
-- Data for Name: writer_asset_folders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_asset_folders (id, project_id, name, kind, path, color, icon, created_at) FROM stdin;
\.


--
-- Data for Name: writer_assets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_assets (id, project_id, folder_id, name, type, mime_type, storage_path, url, size_bytes, tags, created_at) FROM stdin;
\.


--
-- Data for Name: writer_chapters; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_chapters (id, project_id, title, page_type, page_number, content, style, background_color, media_blocks, scene, order_index, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: writer_characters; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_characters (id, project_id, name, alias, role, archetype, age, appearance, personality, lie, wound, want, need, voice, quirks, arc, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: writer_checklist_state; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_checklist_state (project_id, checklist, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: writer_cover_configs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_cover_configs (project_id, config, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: writer_outline_beats; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_outline_beats (id, project_id, framework, act, title, summary, order_index, tension, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: writer_projects; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_projects (id, owner_id, title, author, genre, description, active_chapter_id, created_at, updated_at) FROM stdin;
\.


--
-- Name: user_code_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.user_code_seq', 6, true);


--
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (id);


--
-- Name: chapter_notes chapter_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_notes
    ADD CONSTRAINT chapter_notes_pkey PRIMARY KEY (id);


--
-- Name: chapter_versions chapter_versions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_versions
    ADD CONSTRAINT chapter_versions_pkey PRIMARY KEY (id);


--
-- Name: chapters chapters_novel_id_order_index_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapters
    ADD CONSTRAINT chapters_novel_id_order_index_key UNIQUE (novel_id, order_index);


--
-- Name: chapters chapters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapters
    ADD CONSTRAINT chapters_pkey PRIMARY KEY (id);


--
-- Name: coin_transactions coin_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT coin_transactions_pkey PRIMARY KEY (id);


--
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- Name: follows follows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_pkey PRIMARY KEY (follower_id, following_id);


--
-- Name: novel_collaborators novel_collaborators_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.novel_collaborators
    ADD CONSTRAINT novel_collaborators_pkey PRIMARY KEY (novel_id, user_id);


--
-- Name: novels novels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.novels
    ADD CONSTRAINT novels_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: purchases purchases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_pkey PRIMARY KEY (id);


--
-- Name: reactions reactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_pkey PRIMARY KEY (id);


--
-- Name: reactions reactions_user_id_chapter_id_type_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_user_id_chapter_id_type_key UNIQUE (user_id, chapter_id, type);


--
-- Name: role_definitions role_definitions_level_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_definitions
    ADD CONSTRAINT role_definitions_level_key UNIQUE (level) DEFERRABLE INITIALLY DEFERRED;


--
-- Name: role_definitions role_definitions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_definitions
    ADD CONSTRAINT role_definitions_pkey PRIMARY KEY (role);


--
-- Name: share_links share_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.share_links
    ADD CONSTRAINT share_links_pkey PRIMARY KEY (id);


--
-- Name: share_links share_links_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.share_links
    ADD CONSTRAINT share_links_token_key UNIQUE (token);


--
-- Name: writer_applications writer_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_applications
    ADD CONSTRAINT writer_applications_pkey PRIMARY KEY (id);


--
-- Name: writer_asset_folders writer_asset_folders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_asset_folders
    ADD CONSTRAINT writer_asset_folders_pkey PRIMARY KEY (id);


--
-- Name: writer_assets writer_assets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_assets
    ADD CONSTRAINT writer_assets_pkey PRIMARY KEY (id);


--
-- Name: writer_chapters writer_chapters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_chapters
    ADD CONSTRAINT writer_chapters_pkey PRIMARY KEY (id);


--
-- Name: writer_characters writer_characters_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_characters
    ADD CONSTRAINT writer_characters_pkey PRIMARY KEY (id);


--
-- Name: writer_checklist_state writer_checklist_state_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_checklist_state
    ADD CONSTRAINT writer_checklist_state_pkey PRIMARY KEY (project_id);


--
-- Name: writer_cover_configs writer_cover_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_cover_configs
    ADD CONSTRAINT writer_cover_configs_pkey PRIMARY KEY (project_id);


--
-- Name: writer_outline_beats writer_outline_beats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_outline_beats
    ADD CONSTRAINT writer_outline_beats_pkey PRIMARY KEY (id);


--
-- Name: writer_projects writer_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_projects
    ADD CONSTRAINT writer_projects_pkey PRIMARY KEY (id);


--
-- Name: assets_chapter_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX assets_chapter_idx ON public.assets USING btree (chapter_id);


--
-- Name: assets_novel_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX assets_novel_idx ON public.assets USING btree (novel_id, created_at DESC);


--
-- Name: chapter_notes_chapter_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX chapter_notes_chapter_idx ON public.chapter_notes USING btree (chapter_id, created_at DESC);


--
-- Name: chapter_versions_chapter_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX chapter_versions_chapter_idx ON public.chapter_versions USING btree (chapter_id, created_at DESC);


--
-- Name: chapters_novel_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX chapters_novel_order_idx ON public.chapters USING btree (novel_id, order_index);


--
-- Name: chapters_price_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX chapters_price_idx ON public.chapters USING btree (price_coins);


--
-- Name: coin_tx_user_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX coin_tx_user_created_idx ON public.coin_transactions USING btree (user_id, created_at DESC);


--
-- Name: comments_chapter_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX comments_chapter_created_idx ON public.comments USING btree (chapter_id, created_at DESC);


--
-- Name: follows_following_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX follows_following_idx ON public.follows USING btree (following_id);


--
-- Name: novels_genre_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX novels_genre_idx ON public.novels USING btree (genre);


--
-- Name: novels_owner_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX novels_owner_idx ON public.novels USING btree (owner_id);


--
-- Name: novels_status_created_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX novels_status_created_idx ON public.novels USING btree (status, created_at DESC);


--
-- Name: profiles_user_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX profiles_user_code_key ON public.profiles USING btree (user_code);


--
-- Name: profiles_username_lower_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX profiles_username_lower_idx ON public.profiles USING btree (lower(username));


--
-- Name: purchases_user_chapter_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX purchases_user_chapter_unique ON public.purchases USING btree (user_id, chapter_id) WHERE (chapter_id IS NOT NULL);


--
-- Name: purchases_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX purchases_user_idx ON public.purchases USING btree (user_id, created_at DESC);


--
-- Name: purchases_user_novel_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX purchases_user_novel_unique ON public.purchases USING btree (user_id, novel_id) WHERE (chapter_id IS NULL);


--
-- Name: reactions_chapter_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX reactions_chapter_idx ON public.reactions USING btree (chapter_id);


--
-- Name: share_links_novel_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX share_links_novel_idx ON public.share_links USING btree (novel_id);


--
-- Name: writer_applications_pending_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX writer_applications_pending_unique ON public.writer_applications USING btree (user_id) WHERE (status = 'pending'::text);


--
-- Name: writer_applications_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_applications_status_idx ON public.writer_applications USING btree (status, created_at);


--
-- Name: writer_asset_folders_project_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_asset_folders_project_idx ON public.writer_asset_folders USING btree (project_id);


--
-- Name: writer_assets_folder_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_assets_folder_idx ON public.writer_assets USING btree (project_id, folder_id);


--
-- Name: writer_assets_project_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_assets_project_idx ON public.writer_assets USING btree (project_id, created_at DESC);


--
-- Name: writer_chapters_project_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_chapters_project_order_idx ON public.writer_chapters USING btree (project_id, order_index);


--
-- Name: writer_chapters_project_updated_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_chapters_project_updated_idx ON public.writer_chapters USING btree (project_id, updated_at DESC);


--
-- Name: writer_characters_project_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_characters_project_idx ON public.writer_characters USING btree (project_id, updated_at DESC);


--
-- Name: writer_outline_project_framework_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_outline_project_framework_idx ON public.writer_outline_beats USING btree (project_id, framework, order_index);


--
-- Name: writer_projects_owner_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX writer_projects_owner_idx ON public.writer_projects USING btree (owner_id, updated_at DESC);


--
-- Name: chapters chapters_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER chapters_set_updated_at BEFORE UPDATE ON public.chapters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: follows follows_sync_counts; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER follows_sync_counts AFTER INSERT OR DELETE ON public.follows FOR EACH ROW EXECUTE FUNCTION public.sync_follow_counts();


--
-- Name: novels novels_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER novels_set_updated_at BEFORE UPDATE ON public.novels FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: profiles profiles_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_chapters writer_chapters_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_chapters_set_updated_at BEFORE UPDATE ON public.writer_chapters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_characters writer_characters_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_characters_set_updated_at BEFORE UPDATE ON public.writer_characters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_checklist_state writer_checklist_state_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_checklist_state_set_updated_at BEFORE UPDATE ON public.writer_checklist_state FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_cover_configs writer_cover_configs_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_cover_configs_set_updated_at BEFORE UPDATE ON public.writer_cover_configs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_outline_beats writer_outline_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_outline_set_updated_at BEFORE UPDATE ON public.writer_outline_beats FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: writer_projects writer_projects_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER writer_projects_set_updated_at BEFORE UPDATE ON public.writer_projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: assets assets_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: assets assets_novel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_novel_id_fkey FOREIGN KEY (novel_id) REFERENCES public.novels(id) ON DELETE CASCADE;


--
-- Name: chapter_notes chapter_notes_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_notes
    ADD CONSTRAINT chapter_notes_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: chapter_notes chapter_notes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_notes
    ADD CONSTRAINT chapter_notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: chapter_versions chapter_versions_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_versions
    ADD CONSTRAINT chapter_versions_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: chapter_versions chapter_versions_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapter_versions
    ADD CONSTRAINT chapter_versions_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: chapters chapters_novel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chapters
    ADD CONSTRAINT chapters_novel_id_fkey FOREIGN KEY (novel_id) REFERENCES public.novels(id) ON DELETE CASCADE;


--
-- Name: coin_transactions coin_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT coin_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: comments comments_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: comments comments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: follows follows_follower_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_follower_id_fkey FOREIGN KEY (follower_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: follows follows_following_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_following_id_fkey FOREIGN KEY (following_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: novel_collaborators novel_collaborators_novel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.novel_collaborators
    ADD CONSTRAINT novel_collaborators_novel_id_fkey FOREIGN KEY (novel_id) REFERENCES public.novels(id) ON DELETE CASCADE;


--
-- Name: novel_collaborators novel_collaborators_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.novel_collaborators
    ADD CONSTRAINT novel_collaborators_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: novels novels_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.novels
    ADD CONSTRAINT novels_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_role_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_role_fkey FOREIGN KEY (role) REFERENCES public.role_definitions(role) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: purchases purchases_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: purchases purchases_novel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_novel_id_fkey FOREIGN KEY (novel_id) REFERENCES public.novels(id) ON DELETE CASCADE;


--
-- Name: purchases purchases_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchases
    ADD CONSTRAINT purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: reactions reactions_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: reactions reactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reactions
    ADD CONSTRAINT reactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: share_links share_links_chapter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.share_links
    ADD CONSTRAINT share_links_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id) ON DELETE CASCADE;


--
-- Name: share_links share_links_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.share_links
    ADD CONSTRAINT share_links_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: share_links share_links_novel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.share_links
    ADD CONSTRAINT share_links_novel_id_fkey FOREIGN KEY (novel_id) REFERENCES public.novels(id) ON DELETE CASCADE;


--
-- Name: writer_applications writer_applications_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_applications
    ADD CONSTRAINT writer_applications_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.profiles(id) ON DELETE SET NULL;


--
-- Name: writer_applications writer_applications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_applications
    ADD CONSTRAINT writer_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: writer_asset_folders writer_asset_folders_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_asset_folders
    ADD CONSTRAINT writer_asset_folders_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_assets writer_assets_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_assets
    ADD CONSTRAINT writer_assets_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_chapters writer_chapters_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_chapters
    ADD CONSTRAINT writer_chapters_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_characters writer_characters_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_characters
    ADD CONSTRAINT writer_characters_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_checklist_state writer_checklist_state_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_checklist_state
    ADD CONSTRAINT writer_checklist_state_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_cover_configs writer_cover_configs_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_cover_configs
    ADD CONSTRAINT writer_cover_configs_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_outline_beats writer_outline_beats_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_outline_beats
    ADD CONSTRAINT writer_outline_beats_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.writer_projects(id) ON DELETE CASCADE;


--
-- Name: writer_projects writer_projects_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.writer_projects
    ADD CONSTRAINT writer_projects_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;


--
-- Name: assets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;

--
-- Name: assets assets_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY assets_delete_owner ON public.assets FOR DELETE USING (public.can_edit_novel(novel_id));


--
-- Name: assets assets_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY assets_insert_owner ON public.assets FOR INSERT WITH CHECK (public.can_edit_novel(novel_id));


--
-- Name: assets assets_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY assets_select ON public.assets FOR SELECT USING (((EXISTS ( SELECT 1
   FROM public.novels n
  WHERE ((n.id = assets.novel_id) AND ((n.status = 'published'::text) OR (n.owner_id = auth.uid()) OR public.is_admin())))) AND ((chapter_id IS NULL) OR public.can_read_chapter(chapter_id) OR (EXISTS ( SELECT 1
   FROM public.novels n
  WHERE ((n.id = assets.novel_id) AND ((n.owner_id = auth.uid()) OR public.is_admin())))))));


--
-- Name: assets assets_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY assets_update_owner ON public.assets FOR UPDATE USING (public.can_edit_novel(novel_id)) WITH CHECK (public.can_edit_novel(novel_id));


--
-- Name: chapter_notes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.chapter_notes ENABLE ROW LEVEL SECURITY;

--
-- Name: chapter_notes chapter_notes_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_notes_delete ON public.chapter_notes FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_notes.chapter_id) AND public.can_edit_novel(c.novel_id)))));


--
-- Name: chapter_notes chapter_notes_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_notes_insert ON public.chapter_notes FOR INSERT WITH CHECK (((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_notes.chapter_id) AND public.can_edit_novel(c.novel_id))))));


--
-- Name: chapter_notes chapter_notes_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_notes_select ON public.chapter_notes FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_notes.chapter_id) AND public.can_edit_novel(c.novel_id)))));


--
-- Name: chapter_notes chapter_notes_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_notes_update ON public.chapter_notes FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_notes.chapter_id) AND public.can_edit_novel(c.novel_id))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_notes.chapter_id) AND public.can_edit_novel(c.novel_id)))));


--
-- Name: chapter_versions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.chapter_versions ENABLE ROW LEVEL SECURITY;

--
-- Name: chapter_versions chapter_versions_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_versions_insert ON public.chapter_versions FOR INSERT WITH CHECK (((created_by = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_versions.chapter_id) AND public.can_edit_novel(c.novel_id))))));


--
-- Name: chapter_versions chapter_versions_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapter_versions_select ON public.chapter_versions FOR SELECT USING ((EXISTS ( SELECT 1
   FROM public.chapters c
  WHERE ((c.id = chapter_versions.chapter_id) AND public.can_edit_novel(c.novel_id)))));


--
-- Name: chapters; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;

--
-- Name: chapters chapters_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapters_delete_owner ON public.chapters FOR DELETE USING (public.can_edit_novel(novel_id));


--
-- Name: chapters chapters_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapters_insert_owner ON public.chapters FOR INSERT WITH CHECK (public.can_edit_novel(novel_id));


--
-- Name: chapters chapters_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapters_select ON public.chapters FOR SELECT USING ((public.can_read_chapter(id) OR (EXISTS ( SELECT 1
   FROM public.novels n
  WHERE ((n.id = chapters.novel_id) AND ((n.owner_id = auth.uid()) OR public.is_admin()))))));


--
-- Name: chapters chapters_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY chapters_update_owner ON public.chapters FOR UPDATE USING (public.can_edit_novel(novel_id)) WITH CHECK (public.can_edit_novel(novel_id));


--
-- Name: coin_transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: coin_transactions coin_transactions_select_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY coin_transactions_select_own ON public.coin_transactions FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.can_manage_finance() OR public.can_audit()));


--
-- Name: comments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

--
-- Name: comments comments_delete_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY comments_delete_own ON public.comments FOR DELETE TO authenticated USING (((user_id = auth.uid()) OR public.can_manage_support()));


--
-- Name: comments comments_insert_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY comments_insert_own ON public.comments FOR INSERT WITH CHECK ((user_id = auth.uid()));


--
-- Name: comments comments_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY comments_select ON public.comments FOR SELECT USING (true);


--
-- Name: comments comments_update_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY comments_update_own ON public.comments FOR UPDATE TO authenticated USING (((user_id = auth.uid()) OR public.can_manage_support())) WITH CHECK (((user_id = auth.uid()) OR public.can_manage_support()));


--
-- Name: follows; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

--
-- Name: follows follows_delete_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY follows_delete_own ON public.follows FOR DELETE USING ((follower_id = auth.uid()));


--
-- Name: follows follows_insert_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY follows_insert_own ON public.follows FOR INSERT WITH CHECK ((follower_id = auth.uid()));


--
-- Name: follows follows_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY follows_select ON public.follows FOR SELECT USING (true);


--
-- Name: novel_collaborators; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.novel_collaborators ENABLE ROW LEVEL SECURITY;

--
-- Name: novel_collaborators novel_collaborators_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novel_collaborators_delete ON public.novel_collaborators FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.novels n
  WHERE ((n.id = novel_collaborators.novel_id) AND ((n.owner_id = auth.uid()) OR public.is_admin())))));


--
-- Name: novel_collaborators novel_collaborators_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novel_collaborators_select ON public.novel_collaborators FOR SELECT USING ((public.can_edit_novel(novel_id) OR (user_id = auth.uid())));


--
-- Name: novel_collaborators novel_collaborators_write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novel_collaborators_write ON public.novel_collaborators FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.novels n
  WHERE ((n.id = novel_collaborators.novel_id) AND ((n.owner_id = auth.uid()) OR public.is_admin())))));


--
-- Name: novels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.novels ENABLE ROW LEVEL SECURITY;

--
-- Name: novels novels_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novels_delete_owner ON public.novels FOR DELETE USING (((owner_id = auth.uid()) OR public.is_admin()));


--
-- Name: novels novels_insert_writer; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novels_insert_writer ON public.novels FOR INSERT TO authenticated WITH CHECK (((owner_id = auth.uid()) AND public.can_create_content()));


--
-- Name: novels novels_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novels_select ON public.novels FOR SELECT USING (((status = 'published'::text) OR (owner_id = auth.uid()) OR public.is_admin()));


--
-- Name: novels novels_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY novels_update_owner ON public.novels FOR UPDATE USING (((owner_id = auth.uid()) OR public.is_admin())) WITH CHECK (((owner_id = auth.uid()) OR public.is_admin()));


--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles profiles_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY profiles_select ON public.profiles FOR SELECT USING (true);


--
-- Name: profiles profiles_update_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated USING (((id = ( SELECT auth.uid() AS uid)) OR public.is_admin())) WITH CHECK (((id = ( SELECT auth.uid() AS uid)) OR public.is_admin()));


--
-- Name: purchases; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

--
-- Name: purchases purchases_select_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY purchases_select_own ON public.purchases FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.can_manage_finance() OR public.can_audit()));


--
-- Name: reactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;

--
-- Name: reactions reactions_delete_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY reactions_delete_own ON public.reactions FOR DELETE USING ((user_id = auth.uid()));


--
-- Name: reactions reactions_insert_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY reactions_insert_own ON public.reactions FOR INSERT WITH CHECK ((user_id = auth.uid()));


--
-- Name: reactions reactions_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY reactions_select ON public.reactions FOR SELECT USING (true);


--
-- Name: reactions reactions_update_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY reactions_update_own ON public.reactions FOR UPDATE USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));


--
-- Name: role_definitions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.role_definitions ENABLE ROW LEVEL SECURITY;

--
-- Name: role_definitions role_definitions_owner_write; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY role_definitions_owner_write ON public.role_definitions TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());


--
-- Name: role_definitions role_definitions_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY role_definitions_select ON public.role_definitions FOR SELECT USING (true);


--
-- Name: share_links; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.share_links ENABLE ROW LEVEL SECURITY;

--
-- Name: share_links share_links_delete; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY share_links_delete ON public.share_links FOR DELETE USING (((created_by = auth.uid()) OR public.can_edit_novel(novel_id)));


--
-- Name: share_links share_links_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY share_links_insert ON public.share_links FOR INSERT WITH CHECK (((created_by = auth.uid()) AND public.can_edit_novel(novel_id)));


--
-- Name: share_links share_links_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY share_links_select ON public.share_links FOR SELECT USING (((created_by = auth.uid()) OR public.can_edit_novel(novel_id) OR public.is_admin()));


--
-- Name: share_links share_links_update; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY share_links_update ON public.share_links FOR UPDATE USING (((created_by = auth.uid()) OR public.can_edit_novel(novel_id))) WITH CHECK (((created_by = auth.uid()) OR public.can_edit_novel(novel_id)));


--
-- Name: writer_applications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_applications ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_applications writer_applications_insert; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_applications_insert ON public.writer_applications FOR INSERT WITH CHECK (((user_id = auth.uid()) AND (status = 'pending'::text)));


--
-- Name: writer_applications writer_applications_select; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_applications_select ON public.writer_applications FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR public.can_manage_members() OR public.can_audit()));


--
-- Name: writer_asset_folders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_asset_folders ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_asset_folders writer_asset_folders_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_asset_folders_delete_owner ON public.writer_asset_folders FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_asset_folders writer_asset_folders_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_asset_folders_insert_owner ON public.writer_asset_folders FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_asset_folders writer_asset_folders_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_asset_folders_select_owner ON public.writer_asset_folders FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_asset_folders writer_asset_folders_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_asset_folders_update_owner ON public.writer_asset_folders FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_assets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_assets ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_assets writer_assets_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_assets_delete_owner ON public.writer_assets FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_assets writer_assets_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_assets_insert_owner ON public.writer_assets FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_assets writer_assets_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_assets_select_owner ON public.writer_assets FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_assets writer_assets_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_assets_update_owner ON public.writer_assets FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_chapters; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_chapters ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_chapters writer_chapters_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_chapters_delete_owner ON public.writer_chapters FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_chapters writer_chapters_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_chapters_insert_owner ON public.writer_chapters FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_chapters writer_chapters_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_chapters_select_owner ON public.writer_chapters FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_chapters writer_chapters_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_chapters_update_owner ON public.writer_chapters FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_characters; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_characters ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_characters writer_characters_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_characters_delete_owner ON public.writer_characters FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_characters writer_characters_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_characters_insert_owner ON public.writer_characters FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_characters writer_characters_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_characters_select_owner ON public.writer_characters FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_characters writer_characters_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_characters_update_owner ON public.writer_characters FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_checklist_state; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_checklist_state ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_checklist_state writer_checklist_state_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_checklist_state_delete_owner ON public.writer_checklist_state FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_checklist_state writer_checklist_state_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_checklist_state_insert_owner ON public.writer_checklist_state FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_checklist_state writer_checklist_state_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_checklist_state_select_owner ON public.writer_checklist_state FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_checklist_state writer_checklist_state_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_checklist_state_update_owner ON public.writer_checklist_state FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_cover_configs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_cover_configs ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_cover_configs writer_cover_configs_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_cover_configs_delete_owner ON public.writer_cover_configs FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_cover_configs writer_cover_configs_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_cover_configs_insert_owner ON public.writer_cover_configs FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_cover_configs writer_cover_configs_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_cover_configs_select_owner ON public.writer_cover_configs FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_cover_configs writer_cover_configs_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_cover_configs_update_owner ON public.writer_cover_configs FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_outline_beats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_outline_beats ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_outline_beats writer_outline_beats_delete_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_outline_beats_delete_owner ON public.writer_outline_beats FOR DELETE USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_outline_beats writer_outline_beats_insert_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_outline_beats_insert_owner ON public.writer_outline_beats FOR INSERT WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_outline_beats writer_outline_beats_select_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_outline_beats_select_owner ON public.writer_outline_beats FOR SELECT USING (public.can_edit_writer_project(project_id));


--
-- Name: writer_outline_beats writer_outline_beats_update_owner; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_outline_beats_update_owner ON public.writer_outline_beats FOR UPDATE USING (public.can_edit_writer_project(project_id)) WITH CHECK (public.can_edit_writer_project(project_id));


--
-- Name: writer_projects; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.writer_projects ENABLE ROW LEVEL SECURITY;

--
-- Name: writer_projects writer_projects_delete_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_projects_delete_own ON public.writer_projects FOR DELETE USING (((owner_id = auth.uid()) OR public.is_admin()));


--
-- Name: writer_projects writer_projects_insert_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_projects_insert_own ON public.writer_projects FOR INSERT WITH CHECK ((owner_id = auth.uid()));


--
-- Name: writer_projects writer_projects_select_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_projects_select_own ON public.writer_projects FOR SELECT USING (((owner_id = auth.uid()) OR public.is_admin()));


--
-- Name: writer_projects writer_projects_update_own; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY writer_projects_update_own ON public.writer_projects FOR UPDATE USING (((owner_id = auth.uid()) OR public.is_admin())) WITH CHECK (((owner_id = auth.uid()) OR public.is_admin()));


--
-- PostgreSQL database dump complete
--

\unrestrict WiQwiwh0WoOKdJlY3YI7iX7AuEwPggzqT0Oxa2httMKj5fuigJQFQdfj9CCBPwd

