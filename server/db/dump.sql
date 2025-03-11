--
-- PostgreSQL database dump
--

-- Dumped from database version 17.2
-- Dumped by pg_dump version 17.2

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
-- Name: contact_lens_frequency; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.contact_lens_frequency AS ENUM (
    'daily',
    'non-daily'
);


ALTER TYPE public.contact_lens_frequency OWNER TO postgres;

--
-- Name: discharge_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.discharge_type AS ENUM (
    'clear',
    'sticky'
);


ALTER TYPE public.discharge_type OWNER TO postgres;

--
-- Name: duration_weeks; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.duration_weeks AS ENUM (
    '<1',
    '1-4',
    '4+'
);


ALTER TYPE public.duration_weeks OWNER TO postgres;

--
-- Name: duration_years; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.duration_years AS ENUM (
    '<2',
    '2-5',
    '5+'
);


ALTER TYPE public.duration_years OWNER TO postgres;

--
-- Name: eye_side; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.eye_side AS ENUM (
    'left',
    'right',
    'both'
);


ALTER TYPE public.eye_side OWNER TO postgres;

--
-- Name: onset; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.onset AS ENUM (
    'sudden',
    'gradual'
);


ALTER TYPE public.onset OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: administrator; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.administrator (
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.administrator OWNER TO postgres;

--
-- Name: campworker; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campworker (
    campid integer NOT NULL,
    worker character varying(50) NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    expiresat date
);


ALTER TABLE public.campworker OWNER TO postgres;

--
-- Name: dataanalyst; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dataanalyst (
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    speciality character varying(100),
    email character varying(255) NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.dataanalyst OWNER TO postgres;

--
-- Name: healthcamp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.healthcamp (
    campid integer NOT NULL,
    village character varying(255) NOT NULL,
    latitude numeric NOT NULL,
    longitude numeric NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.healthcamp OWNER TO postgres;

--
-- Name: healthcamp_campid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.healthcamp_campid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.healthcamp_campid_seq OWNER TO postgres;

--
-- Name: healthcamp_campid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.healthcamp_campid_seq OWNED BY public.healthcamp.campid;


--
-- Name: healthcareworker; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.healthcareworker (
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    department character varying(100),
    email character varying(255) NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.healthcareworker OWNER TO postgres;

--
-- Name: patient; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patient (
    registeredby character varying(50) NOT NULL,
    healthcardno character varying(50) NOT NULL,
    fullname character varying(255) NOT NULL,
    language character varying(255),
    homelocation character varying(255),
    dateofbirth date NOT NULL,
    height numeric(10,2),
    weight numeric(10,2),
    healthcamp integer NOT NULL,
    phonenumber character varying(255),
    email character varying(255),
    gender character varying(50),
    relativecontactname character varying(255),
    relativecontactphone character varying(255),
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.patient OWNER TO postgres;

--
-- Name: questionnaireresponse; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questionnaireresponse (
    questionnaireresponseid integer NOT NULL,
    patient character varying(50) NOT NULL,
    submittedby character varying(50) NOT NULL,
    lossofvision boolean NOT NULL,
    eyewithloss public.eye_side,
    lossofvisiononset public.onset,
    lossofvisionpain boolean,
    lossofvisionduration public.duration_years,
    redness boolean NOT NULL,
    eyewithredness public.eye_side,
    rednessonset public.onset,
    rednesspain boolean,
    rednessduration public.duration_weeks,
    watering boolean NOT NULL,
    eyewithwatering public.eye_side,
    wateringonset public.onset,
    wateringpain boolean,
    wateringduration public.duration_weeks,
    wateringdischarge public.discharge_type,
    itching boolean NOT NULL,
    eyewithitching public.eye_side,
    itchingduration public.duration_weeks,
    pain boolean NOT NULL,
    eyewithpain public.eye_side,
    painonset public.onset,
    painduration public.duration_weeks,
    hypertension boolean NOT NULL,
    diabetesmellitus boolean NOT NULL,
    heartdisease boolean NOT NULL,
    dropallergy boolean NOT NULL,
    tabletallergy boolean NOT NULL,
    seasonalallergy boolean NOT NULL,
    contactlenses boolean NOT NULL,
    contactlensesduration integer,
    contactlensesfrequency public.contact_lens_frequency,
    cataractorinjury boolean NOT NULL,
    retinallasers boolean NOT NULL,
    createdat timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT questionnaireresponse_check CHECK (((lossofvision = true) OR (eyewithloss IS NULL))),
    CONSTRAINT questionnaireresponse_check1 CHECK (((lossofvision = true) OR (lossofvisiononset IS NULL))),
    CONSTRAINT questionnaireresponse_check10 CHECK (((watering = true) OR (wateringpain IS NULL))),
    CONSTRAINT questionnaireresponse_check11 CHECK (((watering = true) OR (wateringduration IS NULL))),
    CONSTRAINT questionnaireresponse_check12 CHECK (((watering = true) OR (wateringdischarge IS NULL))),
    CONSTRAINT questionnaireresponse_check13 CHECK (((itching = true) OR (eyewithitching IS NULL))),
    CONSTRAINT questionnaireresponse_check14 CHECK (((itching = true) OR (itchingduration IS NULL))),
    CONSTRAINT questionnaireresponse_check15 CHECK (((pain = true) OR (eyewithpain IS NULL))),
    CONSTRAINT questionnaireresponse_check16 CHECK (((pain = true) OR (painonset IS NULL))),
    CONSTRAINT questionnaireresponse_check17 CHECK (((pain = true) OR (painduration IS NULL))),
    CONSTRAINT questionnaireresponse_check18 CHECK (((contactlenses = true) OR (contactlensesduration IS NULL))),
    CONSTRAINT questionnaireresponse_check19 CHECK (((contactlenses = true) OR (contactlensesfrequency IS NULL))),
    CONSTRAINT questionnaireresponse_check2 CHECK (((lossofvision = true) OR (lossofvisionpain IS NULL))),
    CONSTRAINT questionnaireresponse_check3 CHECK (((lossofvision = true) OR (lossofvisionduration IS NULL))),
    CONSTRAINT questionnaireresponse_check4 CHECK (((redness = true) OR (eyewithredness IS NULL))),
    CONSTRAINT questionnaireresponse_check5 CHECK (((redness = true) OR (rednessonset IS NULL))),
    CONSTRAINT questionnaireresponse_check6 CHECK (((redness = true) OR (rednesspain IS NULL))),
    CONSTRAINT questionnaireresponse_check7 CHECK (((redness = true) OR (rednessduration IS NULL))),
    CONSTRAINT questionnaireresponse_check8 CHECK (((watering = true) OR (eyewithwatering IS NULL))),
    CONSTRAINT questionnaireresponse_check9 CHECK (((watering = true) OR (wateringonset IS NULL)))
);


ALTER TABLE public.questionnaireresponse OWNER TO postgres;

--
-- Name: questionnaireresponse_questionnaireresponseid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.questionnaireresponse_questionnaireresponseid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.questionnaireresponse_questionnaireresponseid_seq OWNER TO postgres;

--
-- Name: questionnaireresponse_questionnaireresponseid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.questionnaireresponse_questionnaireresponseid_seq OWNED BY public.questionnaireresponse.questionnaireresponseid;


--
-- Name: healthcamp campid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcamp ALTER COLUMN campid SET DEFAULT nextval('public.healthcamp_campid_seq'::regclass);


--
-- Name: questionnaireresponse questionnaireresponseid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaireresponse ALTER COLUMN questionnaireresponseid SET DEFAULT nextval('public.questionnaireresponse_questionnaireresponseid_seq'::regclass);


--
-- Data for Name: administrator; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.administrator (username, password, email, createdat) FROM stdin;
admin	$2y$10$IyFkSlqNzZarsHBPQnd2Euv6twXdWRjjMaiW6ayOYUYAKTbJkJYy6	admin@admin.com	2025-02-11 16:21:20.115234
boy	$2a$10$9Qev1l4061AHASpW.n3Mruuhb7beRaVIKd8JjIlVlsPEXX2zYR5P6	boy@gmail.com	2025-02-11 16:21:20.115234
2	$2a$10$N3085ZLyjwlzyhoXtfL/GeCs7C23CvUZ1gby/ZHWEur2URVAYxH2q	harrison@gmail.com	2025-02-11 16:21:20.115234
newAdmin7	$2a$10$4fLRiI204bGY249/hPvgO.yqkoS9xg3E3fzUmQRTUnULVoFbPmaBy	newAdmin7@example.com	2025-02-11 16:21:20.115234
gabe0	$2y$10$KQxbLJYKkML5JPEyeLBW5OR1ee.f9T/yatD1ZkX1L0Qauhj0dFEke	gabe0@example.com	2025-02-11 16:21:20.115234
\.


--
-- Data for Name: campworker; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campworker (campid, worker, createdat, expiresat) FROM stdin;
\.


--
-- Data for Name: dataanalyst; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dataanalyst (username, password, speciality, email, createdat) FROM stdin;
d	$2a$10$XAUa2HjsFG4twb7if0CWVOYUj/NFVoRIcLTEcyXxzkVnpScmu6/FG	\N	d@gmail.com	2025-02-11 16:22:23.387748
	$2a$10$LvJL3mhsZ7kNS6JJ4I/aXOFMehfRXU7UztuwBRCUMcGDedSEuV7Oa	\N	harrison@gmail.com	2025-02-11 16:22:23.387748
2	$2a$10$hTNhMuplr7czI9XBGF./2udpRp9tSYMxpygLAh64yEn2EIduAB/4u	\N	harriso2n@gmail.com	2025-02-11 16:22:23.387748
newDataAnalyst7	$2a$10$eVzUH31YQ4aK58a5tOgFre/pJvqYC8UmWAjgJEc/vq3CPXbuvY3Ki	\N	dataAnalyst7@example.com	2025-02-11 16:22:23.387748
gabe1	$2y$10$KQxbLJYKkML5JPEyeLBW5OR1ee.f9T/yatD1ZkX1L0Qauhj0dFEke	\N	gabe1@example.com	2025-02-11 16:22:23.387748
\.


--
-- Data for Name: healthcamp; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.healthcamp (campid, village, latitude, longitude, createdat) FROM stdin;
1	Sunshine Village	45.4215	-75.6972	2025-02-11 21:54:06.073597
2	London	23.4	56.5	2025-02-15 19:39:28.320893
\.


--
-- Data for Name: healthcareworker; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.healthcareworker (username, password, department, email, createdat) FROM stdin;
harrison	$2a$10$U23TEWihiy2.A8/rvwoV3OzXTvtFyOiVQcrq6H4mz6bbQtpFrDRRS	\N	harrison@gmail.com	2025-02-11 16:23:09.984283
ha	$2a$10$uv3EC0U/kpyb2f4G9/CBK.1FieyuQtJF1.p2cL0TpFK2cWL5XLBVS	\N	ha@gmail.co	2025-02-11 16:23:09.984283
admin	$2a$10$.fiqX8qrCW54VAHyumFwGu18d8j8R7.ySyJkG9PycXWXDWESptU1a	\N	admin@gmail.com	2025-02-11 16:23:09.984283
harrisonb	$2a$10$to9U.AOYs5IDt5pwVsaLmek/TfR0P.ljF/LlB1tvxtHPnNdbaW5my	\N	harrisonb@example.com	2025-02-11 16:23:09.984283
newHealthWorker7	$2a$10$xkyiSKhobjHyFopebvioZuRrp7Uw8WaUmESWYbivrEXW8Fc/A5Lp6	\N	healthWorker7@example.com	2025-02-11 16:23:09.984283
david	$2a$10$KjHFSNm.WpqDuHMj/lx33.k2YvNnneAxwvwDb8Ls5LgUZBm3Z6j46	\N	david@example.com	2025-02-11 21:53:12.891347
hbelange	$2a$10$e7ztl6QXMwmnjoKUGX1UC.V1YDxuEVAJbBeg/5IXCp0AcIlac3gdG	\N	hbelange@uwo.ca	2025-02-15 19:17:16.539437
gabe2	$2y$10$KQxbLJYKkML5JPEyeLBW5OR1ee.f9T/yatD1ZkX1L0Qauhj0dFEke	\N	gabe2@example.com	2025-02-11 16:23:09.984283
\.


--
-- Data for Name: patient; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patient (registeredby, healthcardno, fullname, language, homelocation, dateofbirth, height, weight, healthcamp, phonenumber, email, gender, relativecontactname, relativecontactphone, createdat) FROM stdin;
david	HC123456789	John Doe	English	Toronto	1990-05-15	175.50	70.20	1	4165550101	johndoe@example.com	Male	Jane Doe	4165550102	2025-02-11 21:54:16.504943
david	HC987654321	Emily Smith	English	Vancouver	1985-07-22	160.00	65.00	1	6045550202	emilysmith@example.com	Female	Sarah Smith	6045550203	2025-02-11 21:54:16.504943
david	HC112233445	Michael Brown	English	Calgary	2000-09-10	180.30	80.50	1	4035550303	michaelbrown@example.com	Male	Laura Brown	4035550304	2025-02-11 21:54:16.504943
david	HC998877665	Alice Johnson	English	Ottawa	1995-11-30	165.00	60.00	1	6135550404	alicejohnson@example.com	Female	Bob Johnson	6135550405	2025-02-11 21:54:16.504943
david	HC223344556	Chris Lee	English	Montreal	1992-01-25	170.00	75.00	1	5145550505	chrislee@example.com	Male	Lisa Lee	5145550506	2025-02-11 21:54:16.504943
hbelange	hb123	Harrison Belanger	English	St. Thomas	2004-01-14	72.00	170.00	2	226-919-4236	harrisonbelanger@uwo.ca	Male	Dylen Belanger	226-688-8624	2025-02-15 19:40:06.513291
hbelange	hb143	Harrison Belanger	English	St. Thomas	2004-01-14	72.00	170.00	2	226-919-4136	harrisonb@uwo.ca	Male	Dylen Belanger	226-688-8624	2025-02-15 20:30:03.502097
hbelange	rhrhr	hrhrh	hrhrhq	hrhrh	2025-02-16	211.00	222.00	2	222-304-2284	hehrh@gmail.com	male	eejej	234-777-5421	2025-02-15 21:25:02.745131
hbelange	user1234	Some User	English	Toronto	2025-02-18	180.00	180.00	2	226-919-4233		Male	Dylen Belanger	226-688-8624	2025-02-17 19:21:29.58037
\.


--
-- Data for Name: questionnaireresponse; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaireresponse (questionnaireresponseid, patient, submittedby, lossofvision, eyewithloss, lossofvisiononset, lossofvisionpain, lossofvisionduration, redness, eyewithredness, rednessonset, rednesspain, rednessduration, watering, eyewithwatering, wateringonset, wateringpain, wateringduration, wateringdischarge, itching, eyewithitching, itchingduration, pain, eyewithpain, painonset, painduration, hypertension, diabetesmellitus, heartdisease, dropallergy, tabletallergy, seasonalallergy, contactlenses, contactlensesduration, contactlensesfrequency, cataractorinjury, retinallasers, createdat) FROM stdin;
1	HC123456789	david	t	left	gradual	f	<2	t	right	gradual	t	4+	t	both	gradual	t	<1	sticky	t	both	<1	t	both	gradual	<1	t	t	t	t	f	f	t	3	daily	t	t	2024-02-11 00:00:00
2	HC123456789	david	f	\N	\N	\N	\N	t	left	gradual	f	4+	f	\N	\N	\N	\N	\N	f	\N	\N	t	left	gradual	1-4	f	t	f	t	t	f	f	\N	\N	f	f	2024-02-11 00:00:00
3	HC123456789	david	t	both	sudden	f	5+	f	\N	\N	\N	\N	t	left	sudden	f	1-4	clear	t	right	1-4	f	\N	\N	\N	f	f	f	t	f	t	f	\N	\N	f	f	2024-02-03 00:00:00
4	HC998877665	david	t	left	gradual	t	<2	t	right	gradual	f	4+	f	\N	\N	\N	\N	\N	f	\N	\N	f	\N	\N	\N	t	f	f	t	f	f	f	\N	\N	t	t	2024-02-06 00:00:00
5	HC112233445	david	f	\N	\N	\N	\N	t	both	gradual	t	4+	f	\N	\N	\N	\N	\N	t	right	4+	f	\N	\N	\N	f	t	f	t	t	t	t	12	daily	t	t	2024-02-05 00:00:00
6	HC987654321	david	f	\N	\N	\N	\N	t	right	sudden	f	1-4	t	both	gradual	t	4+	sticky	f	\N	\N	f	\N	\N	\N	t	t	f	f	t	f	t	4	non-daily	t	t	2024-02-10 00:00:00
7	HC987654321	david	f	\N	\N	\N	\N	t	right	sudden	f	4+	t	right	gradual	t	<1	clear	t	left	<1	f	\N	\N	\N	f	f	f	t	t	f	t	4	daily	t	f	2024-02-03 00:00:00
8	user1234	hbelange	f	\N	\N	\N	\N	f	\N	\N	\N	\N	f	\N	\N	\N	\N	\N	f	\N	\N	t	left	gradual	1-4	f	f	f	f	f	f	t	3	non-daily	f	f	2025-02-18 21:48:16.519628
\.


--
-- Name: healthcamp_campid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.healthcamp_campid_seq', 2, true);


--
-- Name: questionnaireresponse_questionnaireresponseid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.questionnaireresponse_questionnaireresponseid_seq', 8, true);


--
-- Name: administrator administrator_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator
    ADD CONSTRAINT administrator_email_key UNIQUE (email);


--
-- Name: administrator administrator_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator
    ADD CONSTRAINT administrator_pkey PRIMARY KEY (username);


--
-- Name: administrator administrator_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator
    ADD CONSTRAINT administrator_username_key UNIQUE (username);


--
-- Name: dataanalyst dataanalyst_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst
    ADD CONSTRAINT dataanalyst_email_key UNIQUE (email);


--
-- Name: dataanalyst dataanalyst_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst
    ADD CONSTRAINT dataanalyst_pkey PRIMARY KEY (username);


--
-- Name: dataanalyst dataanalyst_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst
    ADD CONSTRAINT dataanalyst_username_key UNIQUE (username);


--
-- Name: healthcamp healthcamp_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcamp
    ADD CONSTRAINT healthcamp_pkey PRIMARY KEY (campid);


--
-- Name: healthcareworker healthcareworker_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker
    ADD CONSTRAINT healthcareworker_email_key UNIQUE (email);


--
-- Name: healthcareworker healthcareworker_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker
    ADD CONSTRAINT healthcareworker_pkey PRIMARY KEY (username);


--
-- Name: healthcareworker healthcareworker_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker
    ADD CONSTRAINT healthcareworker_username_key UNIQUE (username);


--
-- Name: patient patient_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_email_key UNIQUE (email);


--
-- Name: patient patient_phonenumber_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_phonenumber_key UNIQUE (phonenumber);


--
-- Name: patient patient_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_pkey PRIMARY KEY (healthcardno);


--
-- Name: questionnaireresponse questionnaireresponse_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaireresponse
    ADD CONSTRAINT questionnaireresponse_pkey PRIMARY KEY (questionnaireresponseid);


--
-- Name: campworker campworker_campid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campworker
    ADD CONSTRAINT campworker_campid_fkey FOREIGN KEY (campid) REFERENCES public.healthcamp(campid);


--
-- Name: campworker campworker_worker_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campworker
    ADD CONSTRAINT campworker_worker_fkey FOREIGN KEY (worker) REFERENCES public.healthcareworker(username);


--
-- Name: patient patient_healthcamp_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_healthcamp_fkey FOREIGN KEY (healthcamp) REFERENCES public.healthcamp(campid);


--
-- Name: patient patient_registeredby_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_registeredby_fkey FOREIGN KEY (registeredby) REFERENCES public.healthcareworker(username);


--
-- Name: questionnaireresponse questionnaireresponse_patient_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaireresponse
    ADD CONSTRAINT questionnaireresponse_patient_fkey FOREIGN KEY (patient) REFERENCES public.patient(healthcardno);


--
-- Name: questionnaireresponse questionnaireresponse_submittedby_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaireresponse
    ADD CONSTRAINT questionnaireresponse_submittedby_fkey FOREIGN KEY (submittedby) REFERENCES public.healthcareworker(username);


--
-- PostgreSQL database dump complete
--

