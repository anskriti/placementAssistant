# KARMAKHETRA

**YOUR CAREER. YOUR JOURNEY. YOUR FUTURE.**

*Where ambition meets opportunity.*

An **AI-Powered Career & Placement Assistant** frontend built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and **Recharts**, designed around a calm **Sage & Olive** visual identity.

## Core Modules

1. **Resume–JD Matcher** (`/dashboard/resume-matcher`) — PDF/DOCX validation, job description input, compatibility overview, Found / Partially Demonstrated / Not Found skills, resume evidence snippets, and prioritised suggestions.
2. **AI Mock Interview Coach** (`/dashboard/mock-interview`) — Technical, HR, and Project-based tracks with difficulty selection, guided hints, draft answer workspace, and structured demonstration feedback summaries.
3. **Smart Skill Gap Planner** (`/dashboard/skill-planner`) — Prioritised gap cards, curated documentation & exercises, recommended mini-projects, and an interactive weekly learning plan.
4. **Job Application Tracker** (`/dashboard/applications`) — Full client-side CRUD (`localStorage`-persisted in demo mode), search, six-stage status filters, deadline/interview dates, and status history logs.

Supporting views: **Student Dashboard** (`/dashboard`), **Settings** (`/dashboard/settings`), and **Help & Support** (`/dashboard/help`).

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To build and run the production bundle:

```bash
npm run build
npm start
```

## Demonstration Mode & Future Backend Integration

This frontend currently runs with clearly labelled sample data and local client state. Centralised API contracts live in `src/services/api.ts` and are ready to connect to a planned FastAPI + Pydantic + Gemini API + Supabase PostgreSQL + PyMuPDF/python-docx backend by setting `NEXT_PUBLIC_API_BASE_URL` in `.env.local` (see `.env.example`).
