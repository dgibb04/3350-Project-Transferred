--
-- PostgreSQL database dump
--

-- Dumped from database version 16.3
-- Dumped by pg_dump version 16.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: administrator; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.administrator (
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    email character varying(255) NOT NULL
);


ALTER TABLE public.administrator OWNER TO postgres;

--
-- Name: dataanalyst; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dataanalyst (
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    speciality character varying(100),
    email character varying(255) NOT NULL
);


ALTER TABLE public.dataanalyst OWNER TO postgres;

--
-- Name: healthcamp; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.healthcamp (
    campid integer NOT NULL,
    village character varying(255) NOT NULL,
    latitude numeric NOT NULL,
    longitude numeric NOT NULL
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
    email character varying(255) NOT NULL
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
    relativecontactphone character varying(255)
);


ALTER TABLE public.patient OWNER TO postgres;

--
-- Name: questionnaireresponse; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questionnaireresponse (
    questionnaireid integer NOT NULL,
    patient character varying(50) NOT NULL,
    submittedby character varying(50) NOT NULL,
    glasses boolean,
    glassesduration integer,
    lasteyeexam date,
    symptoms text,
    eyehealthhistory text,
    eyesurgeries text,
    computerusage numeric,
    familyeyehealthhistory text,
    sunglasses boolean,
    chronicconditions text,
    medications text,
    medicationallergies text,
    environmentalallergies text,
    otherallergies text,
    tobacco boolean,
    tobaccodetails text,
    alcohol boolean,
    alcoholdetails text,
    exercise boolean,
    exercisedetails text,
    weightchanges text,
    sleepissues text,
    cardiovascularhistory text,
    headaches boolean
);


ALTER TABLE public.questionnaireresponse OWNER TO postgres;

--
-- Name: questionnaireresponse_questionnaireid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.questionnaireresponse_questionnaireid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.questionnaireresponse_questionnaireid_seq OWNER TO postgres;

--
-- Name: questionnaireresponse_questionnaireid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.questionnaireresponse_questionnaireid_seq OWNED BY public.questionnaireresponse.questionnaireid;


--
-- Name: healthcamp campid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcamp ALTER COLUMN campid SET DEFAULT nextval('public.healthcamp_campid_seq'::regclass);


--
-- Name: questionnaireresponse questionnaireid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaireresponse ALTER COLUMN questionnaireid SET DEFAULT nextval('public.questionnaireresponse_questionnaireid_seq'::regclass);


--
-- Data for Name: administrator; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.administrator (username, password, email) FROM stdin;
admin	$2y$10$IyFkSlqNzZarsHBPQnd2Euv6twXdWRjjMaiW6ayOYUYAKTbJkJYy6	admin@admin.com
boy	$2a$10$9Qev1l4061AHASpW.n3Mruuhb7beRaVIKd8JjIlVlsPEXX2zYR5P6	boy@gmail.com
2	$2a$10$N3085ZLyjwlzyhoXtfL/GeCs7C23CvUZ1gby/ZHWEur2URVAYxH2q	harrison@gmail.com
newAdmin7	$2a$10$4fLRiI204bGY249/hPvgO.yqkoS9xg3E3fzUmQRTUnULVoFbPmaBy	newAdmin7@example.com
\.


--
-- Data for Name: dataanalyst; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dataanalyst (username, password, speciality, email) FROM stdin;
d	$2a$10$XAUa2HjsFG4twb7if0CWVOYUj/NFVoRIcLTEcyXxzkVnpScmu6/FG	\N	d@gmail.com
	$2a$10$LvJL3mhsZ7kNS6JJ4I/aXOFMehfRXU7UztuwBRCUMcGDedSEuV7Oa	\N	harrison@gmail.com
2	$2a$10$hTNhMuplr7czI9XBGF./2udpRp9tSYMxpygLAh64yEn2EIduAB/4u	\N	harriso2n@gmail.com
newDataAnalyst7	$2a$10$eVzUH31YQ4aK58a5tOgFre/pJvqYC8UmWAjgJEc/vq3CPXbuvY3Ki	\N	dataAnalyst7@example.com
\.


--
-- Data for Name: healthcamp; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.healthcamp (campid, village, latitude, longitude) FROM stdin;
\.


--
-- Data for Name: healthcareworker; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.healthcareworker (username, password, department, email) FROM stdin;
harrison	$2a$10$U23TEWihiy2.A8/rvwoV3OzXTvtFyOiVQcrq6H4mz6bbQtpFrDRRS	\N	harrison@gmail.com
ha	$2a$10$uv3EC0U/kpyb2f4G9/CBK.1FieyuQtJF1.p2cL0TpFK2cWL5XLBVS	\N	ha@gmail.co
admin	$2a$10$.fiqX8qrCW54VAHyumFwGu18d8j8R7.ySyJkG9PycXWXDWESptU1a	\N	admin@gmail.com
harrisonb	$2a$10$to9U.AOYs5IDt5pwVsaLmek/TfR0P.ljF/LlB1tvxtHPnNdbaW5my	\N	harrisonb@example.com
newHealthWorker7	$2a$10$xkyiSKhobjHyFopebvioZuRrp7Uw8WaUmESWYbivrEXW8Fc/A5Lp6	\N	healthWorker7@example.com
\.


--
-- Data for Name: patient; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patient (registeredby, healthcardno, fullname, language, homelocation, dateofbirth, height, weight, healthcamp, phonenumber, email, gender, relativecontactname, relativecontactphone) FROM stdin;
\.


--
-- Data for Name: questionnaireresponse; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaireresponse (questionnaireid, patient, submittedby, glasses, glassesduration, lasteyeexam, symptoms, eyehealthhistory, eyesurgeries, computerusage, familyeyehealthhistory, sunglasses, chronicconditions, medications, medicationallergies, environmentalallergies, otherallergies, tobacco, tobaccodetails, alcohol, alcoholdetails, exercise, exercisedetails, weightchanges, sleepissues, cardiovascularhistory, headaches) FROM stdin;
\.


--
-- Name: healthcamp_campid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.healthcamp_campid_seq', 1, false);


--
-- Name: questionnaireresponse_questionnaireid_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.questionnaireresponse_questionnaireid_seq', 1, false);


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
    ADD CONSTRAINT questionnaireresponse_pkey PRIMARY KEY (questionnaireid);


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

