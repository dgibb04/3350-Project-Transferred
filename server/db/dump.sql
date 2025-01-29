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
-- Data for Name: administrator; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.administrator (username, password, email) FROM stdin;
\.


--
-- Data for Name: dataanalyst; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dataanalyst (username, password, speciality, email) FROM stdin;
\.


--
-- Data for Name: healthcareworker; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.healthcareworker (username, password, department, email) FROM stdin;
\.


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
-- PostgreSQL database dump complete
--

