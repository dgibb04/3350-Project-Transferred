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
    adminid integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL
);


ALTER TABLE public.administrator OWNER TO postgres;

--
-- Name: administrator_adminid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.administrator_adminid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.administrator_adminid_seq OWNER TO postgres;

--
-- Name: administrator_adminid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.administrator_adminid_seq OWNED BY public.administrator.adminid;


--
-- Name: dataanalyst; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dataanalyst (
    analystid integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    speciality character varying(100)
);


ALTER TABLE public.dataanalyst OWNER TO postgres;

--
-- Name: dataanalyst_analystid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.dataanalyst_analystid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.dataanalyst_analystid_seq OWNER TO postgres;

--
-- Name: dataanalyst_analystid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.dataanalyst_analystid_seq OWNED BY public.dataanalyst.analystid;


--
-- Name: healthcareworker; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.healthcareworker (
    workerid integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    department character varying(100)
);


ALTER TABLE public.healthcareworker OWNER TO postgres;

--
-- Name: healthcareworker_workerid_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.healthcareworker_workerid_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.healthcareworker_workerid_seq OWNER TO postgres;

--
-- Name: healthcareworker_workerid_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.healthcareworker_workerid_seq OWNED BY public.healthcareworker.workerid;


--
-- Name: administrator adminid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator ALTER COLUMN adminid SET DEFAULT nextval('public.administrator_adminid_seq'::regclass);


--
-- Name: dataanalyst analystid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst ALTER COLUMN analystid SET DEFAULT nextval('public.dataanalyst_analystid_seq'::regclass);


--
-- Name: healthcareworker workerid; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker ALTER COLUMN workerid SET DEFAULT nextval('public.healthcareworker_workerid_seq'::regclass);


--
-- Name: administrator administrator_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator
    ADD CONSTRAINT administrator_pkey PRIMARY KEY (adminid);


--
-- Name: administrator administrator_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.administrator
    ADD CONSTRAINT administrator_username_key UNIQUE (username);


--
-- Name: dataanalyst dataanalyst_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst
    ADD CONSTRAINT dataanalyst_pkey PRIMARY KEY (analystid);


--
-- Name: dataanalyst dataanalyst_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dataanalyst
    ADD CONSTRAINT dataanalyst_username_key UNIQUE (username);


--
-- Name: healthcareworker healthcareworker_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker
    ADD CONSTRAINT healthcareworker_pkey PRIMARY KEY (workerid);


--
-- Name: healthcareworker healthcareworker_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.healthcareworker
    ADD CONSTRAINT healthcareworker_username_key UNIQUE (username);


--
-- PostgreSQL database dump complete
--

