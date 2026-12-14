--
-- PostgreSQL database dump
--

\restrict BpEdbe1fbXfHhexL9DtqPEsBf6XHJoamcQ49HutlfAbcJ3bol2N8cPm5UBJC0qT

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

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
-- Name: routes_difficulty_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.routes_difficulty_enum AS ENUM (
    'easy',
    'medium',
    'hard'
);


ALTER TYPE public.routes_difficulty_enum OWNER TO postgres;

--
-- Name: routes_status_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.routes_status_enum AS ENUM (
    'draft',
    'published'
);


ALTER TYPE public.routes_status_enum OWNER TO postgres;

--
-- Name: users_role_enum; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.users_role_enum AS ENUM (
    'tourist',
    'author'
);


ALTER TYPE public.users_role_enum OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: favorites; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.favorites (
    user_id integer NOT NULL,
    route_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.favorites OWNER TO postgres;

--
-- Name: regions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.regions (
    id integer NOT NULL,
    name character varying NOT NULL
);


ALTER TABLE public.regions OWNER TO postgres;

--
-- Name: regions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.regions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.regions_id_seq OWNER TO postgres;

--
-- Name: regions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.regions_id_seq OWNED BY public.regions.id;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    rating integer NOT NULL,
    text text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    route_id integer,
    user_id integer,
    CONSTRAINT rating_range CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.reviews OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reviews_id_seq OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--
-- Name: route_points; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.route_points (
    id integer NOT NULL,
    order_index integer NOT NULL,
    title character varying NOT NULL,
    description text NOT NULL,
    image character varying,
    lat double precision,
    lng double precision,
    route_id integer
);


ALTER TABLE public.route_points OWNER TO postgres;

--
-- Name: route_points_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.route_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.route_points_id_seq OWNER TO postgres;

--
-- Name: route_points_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.route_points_id_seq OWNED BY public.route_points.id;


--
-- Name: routes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.routes (
    id integer NOT NULL,
    title character varying NOT NULL,
    description text NOT NULL,
    difficulty public.routes_difficulty_enum NOT NULL,
    duration_hours integer NOT NULL,
    distance_km double precision,
    status public.routes_status_enum DEFAULT 'draft'::public.routes_status_enum NOT NULL,
    cover_image character varying,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    author_id integer,
    region_id integer
);


ALTER TABLE public.routes OWNER TO postgres;

--
-- Name: routes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.routes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.routes_id_seq OWNER TO postgres;

--
-- Name: routes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.routes_id_seq OWNED BY public.routes.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying NOT NULL,
    password_hash character varying NOT NULL,
    name character varying NOT NULL,
    role public.users_role_enum DEFAULT 'tourist'::public.users_role_enum NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: regions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.regions ALTER COLUMN id SET DEFAULT nextval('public.regions_id_seq'::regclass);


--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Name: route_points id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.route_points ALTER COLUMN id SET DEFAULT nextval('public.route_points_id_seq'::regclass);


--
-- Name: routes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes ALTER COLUMN id SET DEFAULT nextval('public.routes_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: favorites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorites (user_id, route_id, created_at) FROM stdin;
2	2	2026-12-14 20:07:23.514073
\.


--
-- Data for Name: regions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.regions (id, name) FROM stdin;
1	Краснодарский край
2	Республика Алтай
3	Карелия
4	Кавказские Минеральные Воды
5	Урал
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, rating, text, created_at, route_id, user_id) FROM stdin;
1	5	Отличный маршрут: виды, темп, стоянки — всё продумано.	2026-12-14 20:07:23.511639	2	2
2	4	Красиво и несложно, местами скользко после дождя.	2026-12-14 20:07:23.513319	4	1
\.


--
-- Data for Name: route_points; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.route_points (id, order_index, title, description, image, lat, lng, route_id) FROM stdin;
1	2	Скала Зеркало	Обзорная площадка на ущелье	\N	\N	\N	1
2	1	Старт у вокзала	Сбор группы у вокзала Горячего Ключа	\N	\N	\N	1
3	2	Водопад Корбу	Главная достопримечательность маршрута	\N	\N	\N	2
4	1	Старт маршрута	Точка сбора группы	\N	\N	\N	2
5	2	Спуск к реке	Крутой спуск, страховка обязательна	\N	\N	\N	3
6	1	Смотровая перевала	Обзор долины Чулышмана	\N	\N	\N	3
7	2	Мраморный каньон	Обзорная площадка над водой	\N	\N	\N	4
8	1	Вход в парк	Касса и начало тропы	\N	\N	\N	4
9	2	Сейды	Каменные сейды на вершине	\N	\N	\N	5
10	1	Начало тропы	Старт от посёлка Гимолы	\N	\N	\N	5
11	2	Перевал Архызский	Ночёвка перед перевалом	\N	\N	\N	6
12	1	Кисловодск	Старт из курортного парка	\N	\N	\N	6
13	2	Водопад Султан	Водопад на реке Кызылкол	\N	\N	\N	7
14	1	Плато Бермамыт	Обзорная точка на Эльбрус	\N	\N	\N	7
15	2	Приют Таганай	Ночёвка в приюте	\N	\N	\N	8
16	1	Вход в парк	КПП и начало тропы	\N	\N	\N	8
17	2	Вершина	Высшая точка области	\N	\N	\N	9
18	1	Старт от марафонки	Начало подъёма	\N	\N	\N	9
19	1	Роза Хутор	Начало маршрута у подъёмников	\N	\N	\N	10
\.


--
-- Data for Name: routes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.routes (id, title, description, difficulty, duration_hours, distance_km, status, cover_image, created_at, updated_at, author_id, region_id) FROM stdin;
1	Горячий Ключ — скала Зеркало	Однодневный маршрут с подъёмом на скалу Зеркало	easy	7	12.5	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	1
2	Алтай: Телецкое озеро	Двухдневный маршрут по берегу Телецкого озера с ночёвкой в кемпинге	medium	24	30	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	2
3	Алтай: перевал Кату-Ярык	Сложный маршрут с крутым спуском в долину Чулышмана	hard	48	60	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	2
4	Карелия: Рускеала и мраморный каньон	Лёгкая прогулка по горному парку Рускеала	easy	6	15	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	3
5	Карелия: Воттоваара	Трудный поход к сейдам горы Воттоваара	hard	36	40	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	3
6	Кавминводы: Большое кольцо	Многодневный маршрут по горам Кавказских Минеральных Вод	medium	72	120	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	4
7	Кавминводы: Джилы-Су	Однодневный выезд к водопадам и нарзанным источникам	medium	12	25	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	4
8	Урал: Таганай	Поход по национальному парку Таганай с ночёвкой в приюте	medium	20	35	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	5
9	Урал: Конжаковский камень	Восхождение на высшую точку Свердловской области	hard	30	42	published	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	5
10	Сочи: Красная Поляна	Черновик маршрута по Красной Поляне для проверки фильтров	easy	8	10	draft	\N	2026-12-14 20:07:23.50672	2026-12-14 20:07:23.50672	1	1
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password_hash, name, role, created_at) FROM stdin;
1	author@test.ru	$2b$10$gmir4ykuQydaLX8GDIqlYeQt1fcutNVTvOcGIVsMY2kTMr1Ytrr2m	Артем	author	2026-12-14 20:07:23.504327
2	tourist@test.ru	$2b$10$gmir4ykuQydaLX8GDIqlYeQt1fcutNVTvOcGIVsMY2kTMr1Ytrr2m	Турист	tourist	2026-12-14 20:07:23.504327
\.


--
-- Name: regions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.regions_id_seq', 5, true);


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_id_seq', 2, true);


--
-- Name: route_points_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.route_points_id_seq', 19, true);


--
-- Name: routes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.routes_id_seq', 10, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: favorites PK_0545ff0d72fdb95c456eeed990b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT "PK_0545ff0d72fdb95c456eeed990b" PRIMARY KEY (user_id, route_id);


--
-- Name: reviews PK_231ae565c273ee700b283f15c1d; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "PK_231ae565c273ee700b283f15c1d" PRIMARY KEY (id);


--
-- Name: regions PK_4fcd12ed6a046276e2deb08801c; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.regions
    ADD CONSTRAINT "PK_4fcd12ed6a046276e2deb08801c" PRIMARY KEY (id);


--
-- Name: routes PK_76100511cdfa1d013c859f01d8b; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes
    ADD CONSTRAINT "PK_76100511cdfa1d013c859f01d8b" PRIMARY KEY (id);


--
-- Name: route_points PK_9684d129d71ff38906e7cb08c68; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT "PK_9684d129d71ff38906e7cb08c68" PRIMARY KEY (id);


--
-- Name: users PK_a3ffb1c0c8416b9fc6f907b7433; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id);


--
-- Name: regions UQ_1eb9a8899a7db89f6ba473fd847; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.regions
    ADD CONSTRAINT "UQ_1eb9a8899a7db89f6ba473fd847" UNIQUE (name);


--
-- Name: users UQ_97672ac88f789774dd47f7c8be3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email);


--
-- Name: routes FK_33359ae60f87f6a57d318e11c8c; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes
    ADD CONSTRAINT "FK_33359ae60f87f6a57d318e11c8c" FOREIGN KEY (region_id) REFERENCES public.regions(id) ON DELETE RESTRICT;


--
-- Name: favorites FK_35a6b05ee3b624d0de01ee50593; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT "FK_35a6b05ee3b624d0de01ee50593" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: route_points FK_3831bd2727c131855bcd8064d2a; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.route_points
    ADD CONSTRAINT "FK_3831bd2727c131855bcd8064d2a" FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;


--
-- Name: favorites FK_402a03a0276adcdb54b207447a1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT "FK_402a03a0276adcdb54b207447a1" FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;


--
-- Name: routes FK_5371f3825dfa2484550c0660006; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.routes
    ADD CONSTRAINT "FK_5371f3825dfa2484550c0660006" FOREIGN KEY (author_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: reviews FK_728447781a30bc3fcfe5c2f1cdf; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "FK_728447781a30bc3fcfe5c2f1cdf" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: reviews FK_ea0e9550b21c6419305b3c7d049; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT "FK_ea0e9550b21c6419305b3c7d049" FOREIGN KEY (route_id) REFERENCES public.routes(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict BpEdbe1fbXfHhexL9DtqPEsBf6XHJoamcQ49HutlfAbcJ3bol2N8cPm5UBJC0qT

