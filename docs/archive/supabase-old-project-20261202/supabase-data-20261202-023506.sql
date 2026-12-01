--
-- PostgreSQL database dump
--

\restrict rYyfhcriSZYt5aVTBoaca7xJmm101imiQOzJRhBaScD9ifuZ92qwmLpSOxV8Os3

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
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.profiles (id, username, avatar_url, role, coins, created_at, user_code, display_name, bio, avatar_3d_url, socials, is_verified, follower_count, following_count, updated_at) FROM stdin;
\.


--
-- Data for Name: novels; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.novels (id, owner_id, title, author, description, cover_url, genre, status, price_type, price_coins, is_comic, is_video, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: chapters; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chapters (id, novel_id, title, content_html, content_json, page_type, order_index, price_coins, is_locked, word_count, created_at, updated_at) FROM stdin;
\.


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
-- Data for Name: writer_projects; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.writer_projects (id, owner_id, title, author, genre, description, active_chapter_id, created_at, updated_at) FROM stdin;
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
-- Name: user_code_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.user_code_seq', 6, true);


--
-- PostgreSQL database dump complete
--

\unrestrict rYyfhcriSZYt5aVTBoaca7xJmm101imiQOzJRhBaScD9ifuZ92qwmLpSOxV8Os3

