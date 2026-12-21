import type {
  InterviewQuestion,
  JobApplication,
  ProjectRecommendation,
  ResumeAnalysisResult,
  SkillGapItem,
  StudentProfile,
  WeeklyPlanTask,
} from "@/types";

export const DEMO_STUDENT_PROFILE: StudentProfile = {
  id: "stu-demo-01",
  name: "Ananya Rao",
  initials: "AR",
  email: "ananya.rao@campus.edu",
  college: "National Institute of Technology",
  degree: "B.Tech",
  branch: "Electronics & Computer Engineering",
  graduationYear: 2027,
  targetRoles: ["Software Engineer", "Product Analyst", "Frontend Developer"],
  cgpa: "8.64 / 10",
};

export const SAMPLE_JOB_DESCRIPTIONS: {
  id: string;
  label: string;
  company: string;
  role: string;
  text: string;
}[] = [
  {
    id: "jd-swe",
    label: "Graduate Software Engineer",
    company: "Northwind Systems",
    role: "Graduate Software Engineer",
    text: `We are seeking a Graduate Software Engineer to join our core platform team.

Required Qualifications:
- Strong proficiency in TypeScript, React, or Python with solid fundamentals in data structures and algorithms.
- Experience building and consuming REST APIs and working with relational databases (PostgreSQL / SQL).
- Familiarity with Git workflows, unit testing, and collaborative code reviews.
- Strong problem-solving skills and clear written and verbal communication.

Preferred Qualifications:
- Exposure to Docker, CI/CD pipelines (GitHub Actions), and cloud deployment basics.
- Understanding of system design fundamentals, caching, and API performance tuning.
- Experience collaborating in agile sprints and owning end-to-end feature delivery.`,
  },
  {
    id: "jd-analyst",
    label: "Associate Product Analyst",
    company: "Kestrel Health",
    role: "Associate Product Analyst",
    text: `Join Kestrel Health as an Associate Product Analyst helping product teams make evidence-backed decisions.

Required Qualifications:
- Proficiency in SQL for querying product funnels, retention cohorts, and A/B test outcomes.
- Experience with Python or spreadsheet modelling for exploratory data analysis.
- Ability to communicate findings concisely to non-technical stakeholders through dashboards and narratives.

Preferred Qualifications:
- Familiarity with BI tools (Tableau, Power BI, or Looker) and event analytics.
- Foundational knowledge of statistics, hypothesis testing, and experimentation design.`,
  },
];

export const DEMO_RESUME_ANALYSIS: ResumeAnalysisResult = {
  id: "res-demo-2026-01",
  fileName: "Ananya_Rao_Resume_2026.pdf",
  fileSizeLabel: "248 KB",
  targetRole: "Graduate Software Engineer",
  companyHint: "Northwind Systems (Sample JD)",
  overallScore: 76,
  requiredMatchRate: 80,
  preferredMatchRate: 58,
  keywordCoverage: 74,
  formattingScore: 91,
  summary:
    "Strong alignment with core frontend and API fundamentals. Adding measurable testing metrics, clearer SQL schema evidence, and introductory Docker/CI exposure would meaningfully lift competitiveness for graduate engineering panels.",
  strengths: [
    "Consistent project ownership with React, TypeScript, and REST API integration.",
    "Clean single-column structure with readable section hierarchy and quantified user counts.",
    "Clear demonstration of teamwork across a four-member capstone initiative.",
  ],
  skills: [
    {
      id: "sk-1",
      skill: "TypeScript & React",
      category: "required",
      status: "found",
      confidence: 94,
      resumeSection: "Projects · Campus Event Portal",
      evidence:
        "Built a responsive campus event registration portal in React and TypeScript serving 1,200+ student sign-ups.",
      suggestion: "Mention state management patterns or performance optimisations used.",
    },
    {
      id: "sk-2",
      skill: "REST API Integration",
      category: "required",
      status: "found",
      confidence: 90,
      resumeSection: "Experience · Software Intern",
      evidence:
        "Integrated 14 REST endpoints with structured error states, retry handling, and pagination controls.",
      suggestion: "Include an approximate response-time or error-rate improvement.",
    },
    {
      id: "sk-3",
      skill: "Git & Collaborative Workflows",
      category: "required",
      status: "found",
      confidence: 88,
      resumeSection: "Projects · Open Source Lab",
      evidence:
        "Managed feature branches, pull request reviews, and release tags across a 4-person student engineering team.",
      suggestion: "Good coverage — keep concise in experience bullets.",
    },
    {
      id: "sk-4",
      skill: "Data Structures & Algorithms",
      category: "required",
      status: "found",
      confidence: 85,
      resumeSection: "Coursework & Achievements",
      evidence:
        "Completed DSA coursework with grade A; solved 280+ algorithmic problems and mentored first-year peers.",
      suggestion: "Reference one project where algorithmic efficiency directly mattered.",
    },
    {
      id: "sk-5",
      skill: "PostgreSQL & SQL Modelling",
      category: "required",
      status: "partial",
      confidence: 62,
      resumeSection: "Technical Skills",
      evidence:
        "Listed 'SQL' under technical skills, but no project bullet explains schema design, indexing, or query optimisation.",
      suggestion:
        "Add one concrete bullet describing tables designed, joins written, or query latency improved.",
    },
    {
      id: "sk-6",
      skill: "Automated Unit Testing",
      category: "required",
      status: "partial",
      confidence: 51,
      resumeSection: "Experience · Software Intern",
      evidence:
        "Referenced 'manual QA and bug fixing' during internship; automated testing tools (Jest, Vitest, Pytest) are absent.",
      suggestion:
        "Add unit tests to a flagship project and cite coverage percentage or caught regressions.",
    },
    {
      id: "sk-7",
      skill: "Docker & Containerisation",
      category: "preferred",
      status: "missing",
      confidence: 18,
      suggestion:
        "Containerise your main full-stack project with a Dockerfile and docker-compose setup, then add it to your project summary.",
    },
    {
      id: "sk-8",
      skill: "CI/CD Pipelines (GitHub Actions)",
      category: "preferred",
      status: "missing",
      confidence: 14,
      suggestion:
        "Create a lightweight GitHub Actions workflow running lint, type-check, and tests on every pull request.",
    },
    {
      id: "sk-9",
      skill: "System Design & Caching Basics",
      category: "preferred",
      status: "partial",
      confidence: 44,
      resumeSection: "Projects · Study Notes API",
      evidence:
        "Implemented client-side caching for bookmarked notes, without discussing server-side caching, rate limits, or trade-offs.",
      suggestion:
        "Document architecture decisions in a brief README diagram and reference scalability trade-offs.",
    },
  ],
  improvements: [
    {
      id: "imp-1",
      title: "Show SQL usage inside project bullets",
      detail:
        "Recruiters look for proof beyond a skills list. Describe the relational schema, constraints, or slow query you optimised.",
      priority: "high",
      section: "Projects",
    },
    {
      id: "imp-2",
      title: "Highlight automated testing practice",
      detail:
        "Add Vitest or Pytest tests to your primary portfolio repository and quantify critical paths covered.",
      priority: "high",
      section: "Experience",
    },
    {
      id: "imp-3",
      title: "Add lightweight DevOps exposure",
      detail:
        "A single Docker + GitHub Actions workflow bridges two preferred job requirements in one weekend.",
      priority: "medium",
      section: "Technical Skills",
    },
    {
      id: "imp-4",
      title: "Tighten summary to target graduate engineering",
      detail:
        "Lead with your branch, primary stack, and one signature outcome instead of generic career objective phrasing.",
      priority: "low",
      section: "Summary",
    },
  ],
  isDemo: true,
};

export const DEMO_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // Technical
  {
    id: "iq-tech-1",
    type: "technical",
    difficulty: "foundational",
    prompt:
      "Explain the difference between indexing a database column and caching a query result. When would you choose one over the other?",
    focusTag: "Databases & Performance",
    hint: "Compare read/write trade-offs, memory footprint, and staleness.",
    sampleFeedback: {
      overallScore: 81,
      clarity: 84,
      depth: 76,
      structure: 83,
      strengths: [
        "Clearly distinguished storage-level lookup speedups from application-level memoisation.",
        "Good instinct acknowledging write overhead introduced by excessive indexing.",
      ],
      improvements: [
        "Mention cache invalidation strategy (TTL vs explicit eviction) for changing records.",
        "Reference a real query pattern such as filtering by `created_at` or foreign keys.",
      ],
      suggestedOutline:
        "Define each → Compare where they sit (DB vs memory) → Give a concrete trade-off example → Close with when to combine both.",
    },
  },
  {
    id: "iq-tech-2",
    type: "technical",
    difficulty: "intermediate",
    prompt:
      "Walk through how you would handle a slow, intermittently failing third-party API inside a student-facing web application.",
    focusTag: "Resilience & APIs",
    hint: "Consider timeouts, retries with backoff, graceful UI fallbacks, and observability.",
    sampleFeedback: {
      overallScore: 78,
      clarity: 80,
      depth: 75,
      structure: 79,
      strengths: [
        "Included user-facing fallback states rather than leaving loading spinners hanging.",
        "Recognised that blind retries can worsen an outage.",
      ],
      improvements: [
        "Specify exponential backoff with jitter and an idempotency guard for write requests.",
        "Briefly explain logging error codes so the team can diagnose patterns later.",
      ],
      suggestedOutline:
        "Client UX (loading/fallback) → Timeout & retry policy → Caching stale-while-revalidate → Monitoring & alerting.",
    },
  },
  {
    id: "iq-tech-3",
    type: "technical",
    difficulty: "advanced",
    prompt:
      "Suppose campus placement registration traffic spikes 20× in the final ten minutes before a deadline. How would you redesign the submission flow to stay reliable?",
    focusTag: "System Design",
    hint: "Think about decoupling writes, rate limiting, idempotent submissions, and bottlenecks.",
    sampleFeedback: {
      overallScore: 74,
      clarity: 77,
      depth: 70,
      structure: 75,
      strengths: [
        "Identified database connection saturation as an early failure point.",
        "Proposed queue-backed processing for non-blocking confirmation emails.",
      ],
      improvements: [
        "Address duplicate submissions using a unique constraint or idempotency key.",
        "Quantify assumptions (requests per second, payload size) before choosing architecture.",
      ],
      suggestedOutline:
        "Clarify scale → Identify bottleneck → Decouple async tasks → Prevent duplicates → Confirm user receipt.",
    },
  },
  // HR
  {
    id: "iq-hr-1",
    type: "hr",
    difficulty: "foundational",
    prompt:
      "Tell me about a time you received critical feedback on your work. How did you respond, and what changed afterwards?",
    focusTag: "Coachability & Growth",
    hint: "Use STAR: Situation, Task, Action, Result. Focus on your specific adjustment.",
    sampleFeedback: {
      overallScore: 86,
      clarity: 88,
      depth: 82,
      structure: 87,
      strengths: [
        "Took ownership calmly without becoming defensive.",
        "Described a lasting habit formed after the feedback rather than a one-time patch.",
      ],
      improvements: [
        "Trim setup context by ~20% so you reach your action and outcome faster.",
        "Include a concrete metric or reviewer reaction to ground the result.",
      ],
      suggestedOutline:
        "Brief context (2 sentences) → Exact feedback → Actions you took → Observable result today.",
    },
  },
  {
    id: "iq-hr-2",
    type: "hr",
    difficulty: "intermediate",
    prompt:
      "Describe a situation where two teammates strongly disagreed on an approach with a tight deadline approaching.",
    focusTag: "Collaboration & Conflict",
    hint: "Highlight how you surfaced shared criteria, avoided blame, and reached closure.",
    sampleFeedback: {
      overallScore: 82,
      clarity: 85,
      depth: 79,
      structure: 82,
      strengths: [
        "Focused on user impact and time constraints rather than personal preferences.",
        "Showed empathy for both viewpoints before proposing a time-boxed spike.",
      ],
      improvements: [
        "Clarify what specific role you played in facilitating the decision.",
        "End with what you learned about preventing late-stage disagreement.",
      ],
      suggestedOutline:
        "Conflicting options → Objective criteria → Facilitated compromise → Delivery outcome & reflection.",
    },
  },
  {
    id: "iq-hr-3",
    type: "hr",
    difficulty: "advanced",
    prompt:
      "Why are you drawn to this role beyond your immediate academic branch, and how do you decide where to invest your learning time?",
    focusTag: "Motivation & Self-Direction",
    hint: "Connect genuine curiosity, past choices, and how this team fits your trajectory.",
    sampleFeedback: {
      overallScore: 80,
      clarity: 83,
      depth: 78,
      structure: 79,
      strengths: [
        "Articulated a coherent thread linking coursework, side projects, and role expectations.",
        "Avoided overly rehearsed clichés.",
      ],
      improvements: [
        "Tie your learning framework to one concrete gap you are actively closing right now.",
        "Reference one specific aspect of the role's day-to-day problem space.",
      ],
      suggestedOutline:
        "Inflection point → Evidence of initiative → Role alignment → 6-month learning priority.",
    },
  },
  // Project
  {
    id: "iq-proj-1",
    type: "project",
    difficulty: "foundational",
    prompt:
      "Pick your favourite college project and explain its architecture as if I am a new engineer joining the codebase tomorrow.",
    focusTag: "Architecture Clarity",
    hint: "Lead with the problem, walk the data flow end-to-end, and mention one trade-off.",
    sampleFeedback: {
      overallScore: 84,
      clarity: 87,
      depth: 80,
      structure: 85,
      strengths: [
        "Clear top-down framing before diving into module responsibilities.",
        "Kept technical vocabulary accessible and precise.",
      ],
      improvements: [
        "Name the single trickiest bug or constraint encountered during integration.",
        "Explain why you picked one key library/database over an alternative.",
      ],
      suggestedOutline:
        "Problem & users → Core components → Request/data flow → Key trade-off & lesson.",
    },
  },
  {
    id: "iq-proj-2",
    type: "project",
    difficulty: "intermediate",
    prompt:
      "What is one technical decision in your flagship project that you would revisit today, and why?",
    focusTag: "Engineering Judgment",
    hint: "Avoid blaming teammates or tools; explain what constraint changed your view.",
    sampleFeedback: {
      overallScore: 79,
      clarity: 81,
      depth: 78,
      structure: 78,
      strengths: [
        "Demonstrated honest reflection about maintainability over premature optimisation.",
        "Connected hindsight directly to how you scope projects now.",
      ],
      improvements: [
        "State how you would migrate incrementally without rewriting everything at once.",
        "Quantify the friction the original choice caused.",
      ],
      suggestedOutline:
        "Original choice & reason → Pain point observed → Better alternative → Migration approach.",
    },
  },
  {
    id: "iq-proj-3",
    type: "project",
    difficulty: "advanced",
    prompt:
      "If your capstone project had to support ten times the current users with zero downtime during updates, what would break first?",
    focusTag: "Production Readiness",
    hint: "Walk through database locks, environment configuration, migrations, and monitoring.",
    sampleFeedback: {
      overallScore: 75,
      clarity: 78,
      depth: 73,
      structure: 74,
      strengths: [
        "Highlighted schema migrations and unindexed queries as realistic early bottlenecks.",
        "Proposed health checks and staged rollouts.",
      ],
      improvements: [
        "Mention backwards-compatible expand-and-contract migrations.",
        "Prioritise the top two risks instead of listing everything at equal weight.",
      ],
      suggestedOutline:
        "Top bottleneck → Data/schema safety → Deployment strategy → Verification signals.",
    },
  },
];

export const DEMO_SKILL_GAPS: SkillGapItem[] = [
  {
    id: "gap-sql",
    name: "PostgreSQL & Query Optimisation",
    domain: "Backend & Data",
    priority: "high",
    currentLevel: 48,
    targetLevel: 82,
    estimatedHours: 8,
    reason:
      "Frequently tested in both Software Engineer and Analyst rounds; currently listed as a skill without project evidence.",
    exercise:
      "Model a placement tracker schema (students, companies, applications, rounds), seed 5,000 rows, and inspect EXPLAIN ANALYZE before and after adding a composite index.",
    resources: [
      {
        id: "r-sql-1",
        title: "PostgreSQL Tutorial — Joins & Indexing",
        provider: "PostgreSQL Docs",
        format: "Documentation",
        duration: "2.5 hrs",
        url: "https://www.postgresql.org/docs/current/tutorial.html",
      },
      {
        id: "r-sql-2",
        title: "SQL Practice Problems (Window Functions)",
        provider: "SQLBolt / Mode",
        format: "Practice",
        duration: "3 hrs",
        url: "https://sqlbolt.com/",
      },
    ],
  },
  {
    id: "gap-test",
    name: "Automated Unit & Integration Testing",
    domain: "Software Quality",
    priority: "high",
    currentLevel: 34,
    targetLevel: 76,
    estimatedHours: 6,
    reason:
      "Highlighted as missing evidence in your sample Resume–JD match; differentiates student portfolios during hiring manager reviews.",
    exercise:
      "Add 12 focused Vitest or Pytest tests covering form validation, edge cases, and API error fallbacks inside your primary project.",
    resources: [
      {
        id: "r-test-1",
        title: "Vitest Getting Started Guide",
        provider: "Vitest",
        format: "Documentation",
        duration: "1.5 hrs",
        url: "https://vitest.dev/guide/",
      },
      {
        id: "r-test-2",
        title: "Testing Library Guiding Principles",
        provider: "Testing Library",
        format: "Article",
        duration: "45 min",
        url: "https://testing-library.com/docs/guiding-principles/",
      },
    ],
  },
  {
    id: "gap-docker",
    name: "Docker & CI/CD Basics",
    domain: "DevOps Foundations",
    priority: "medium",
    currentLevel: 22,
    targetLevel: 65,
    estimatedHours: 5,
    reason:
      "Listed as a preferred skill in 4 of your 6 tracked graduate engineering job descriptions.",
    exercise:
      "Write a multi-stage Dockerfile for your frontend or API project and add a GitHub Actions workflow that runs lint, type-check, and tests on every pull request.",
    resources: [
      {
        id: "r-doc-1",
        title: "Docker 101 Hands-on Orientation",
        provider: "Docker Docs",
        format: "Course",
        duration: "2 hrs",
        url: "https://docs.docker.com/get-started/",
      },
      {
        id: "r-doc-2",
        title: "Quickstart for GitHub Actions",
        provider: "GitHub Docs",
        format: "Documentation",
        duration: "1 hr",
        url: "https://docs.github.com/en/actions/quickstart",
      },
    ],
  },
  {
    id: "gap-sysdesign",
    name: "System Design Fundamentals",
    domain: "Architecture",
    priority: "medium",
    currentLevel: 40,
    targetLevel: 72,
    estimatedHours: 7,
    reason:
      "Strengthens project-based and advanced technical interview rounds by framing trade-offs cleanly.",
    exercise:
      "Sketch a one-page architecture brief for a campus placement portal including auth boundaries, rate limiting, caching, and failure handling.",
    resources: [
      {
        id: "r-sys-1",
        title: "System Design Primer",
        provider: "GitHub Open Source",
        format: "Article",
        duration: "4 hrs",
        url: "https://github.com/donnemartin/system-design-primer",
      },
    ],
  },
  {
    id: "gap-comms",
    name: "Concise Technical Storytelling",
    domain: "Interview Readiness",
    priority: "low",
    currentLevel: 68,
    targetLevel: 88,
    estimatedHours: 4,
    reason:
      "Elevates HR and project walkthrough answers so recruiters retain your impact in under 90 seconds.",
    exercise:
      "Record three 90-second STAR stories (ownership, conflict, technical trade-off) and trim unnecessary backstory.",
    resources: [
      {
        id: "r-com-1",
        title: "Structuring Behavioural Answers with STAR",
        provider: "MIT CAPD Guide",
        format: "Article",
        duration: "30 min",
        url: "https://capd.mit.edu/",
      },
    ],
  },
];

export const DEMO_WEEKLY_PLAN: WeeklyPlanTask[] = [
  {
    id: "wk-1-1",
    week: 1,
    weekTitle: "Data & Testing Foundations",
    title: "Revise SQL joins, CTEs, and indexing fundamentals",
    skillTag: "PostgreSQL & SQL",
    type: "study",
    estimatedTime: "2 hrs",
    completed: true,
    notes: "Completed PostgreSQL tutorial chapters 2–3 and noted partial index use cases.",
  },
  {
    id: "wk-1-2",
    week: 1,
    weekTitle: "Data & Testing Foundations",
    title: "Design a 4-table placement tracker schema with foreign keys",
    skillTag: "PostgreSQL & SQL",
    type: "practice",
    estimatedTime: "1.5 hrs",
    completed: true,
    notes: "Added composite index on (status, deadline) for dashboard filtering.",
  },
  {
    id: "wk-1-3",
    week: 1,
    weekTitle: "Data & Testing Foundations",
    title: "Run EXPLAIN ANALYZE on 5 dashboard aggregation queries",
    skillTag: "PostgreSQL & SQL",
    type: "practice",
    estimatedTime: "1.5 hrs",
    completed: false,
    notes: "Document before/after execution plans for resume bullet.",
  },
  {
    id: "wk-2-1",
    week: 2,
    weekTitle: "Quality & Confidence",
    title: "Configure Vitest / Pytest in flagship portfolio repository",
    skillTag: "Automated Testing",
    type: "study",
    estimatedTime: "1 hr",
    completed: false,
    notes: "Focus on core validation utilities and error paths first.",
  },
  {
    id: "wk-2-2",
    week: 2,
    weekTitle: "Quality & Confidence",
    title: "Write 10+ unit tests covering edge cases and API fallbacks",
    skillTag: "Automated Testing",
    type: "project",
    estimatedTime: "3 hrs",
    completed: false,
    notes: "Aim for clear test names that explain user expectations.",
  },
  {
    id: "wk-2-3",
    week: 2,
    weekTitle: "Quality & Confidence",
    title: "Update resume bullets with verified SQL & testing outcomes",
    skillTag: "Resume Polish",
    type: "review",
    estimatedTime: "1 hr",
    completed: false,
    notes: "Re-run Resume–JD Matcher after edits to review coverage.",
  },
  {
    id: "wk-3-1",
    week: 3,
    weekTitle: "Shipping & Architecture",
    title: "Write a clean Dockerfile for local reproducible builds",
    skillTag: "Docker & CI/CD",
    type: "project",
    estimatedTime: "2 hrs",
    completed: false,
    notes: "Use a lightweight multi-stage image.",
  },
  {
    id: "wk-3-2",
    week: 3,
    weekTitle: "Shipping & Architecture",
    title: "Add GitHub Actions CI workflow (lint, type-check, test)",
    skillTag: "Docker & CI/CD",
    type: "project",
    estimatedTime: "1.5 hrs",
    completed: false,
    notes: "Verify green badge appears on the repository README.",
  },
  {
    id: "wk-3-3",
    week: 3,
    weekTitle: "Shipping & Architecture",
    title: "Practise 2 project-based mock interview walkthroughs",
    skillTag: "Storytelling",
    type: "review",
    estimatedTime: "1.5 hrs",
    completed: false,
    notes: "Target 90-second architecture overview + one clear trade-off.",
  },
];

export const DEMO_PROJECT_RECOMMENDATIONS: ProjectRecommendation[] = [
  {
    id: "proj-1",
    title: "Containerised Placement API with Automated Checks",
    difficulty: "Intermediate",
    duration: "1 weekend",
    skillsCovered: ["PostgreSQL", "Docker", "Pytest", "GitHub Actions"],
    description:
      "Wrap a clean REST endpoint around indexed PostgreSQL tables, ship a minimal Dockerfile, and enforce automated tests in CI.",
    outcome:
      "Directly addresses all three high- and medium-priority gaps in a single portfolio repository.",
  },
  {
    id: "proj-2",
    title: "Accessible Analytics Funnel Dashboard",
    difficulty: "Beginner",
    duration: "4–5 days",
    skillsCovered: ["SQL", "TypeScript", "Data Visualisation"],
    description:
      "Aggregate sample campus drive events using SQL window functions and visualise conversion bottlenecks cleanly.",
    outcome:
      "Ideal talking point for both product analyst and frontend engineering interviews.",
  },
  {
    id: "proj-3",
    title: "Rate-Limited Campus Registration Queue",
    difficulty: "Stretch",
    duration: "2 weeks",
    skillsCovered: ["System Design", "Caching", "Idempotency", "Monitoring"],
    description:
      "Simulate bursty registration deadlines with idempotency keys, background notifications, and clear latency metrics.",
    outcome:
      "Gives concrete numbers and architecture trade-offs for advanced technical panels.",
  },
];

export const DEMO_APPLICATIONS: JobApplication[] = [
  {
    id: "app-01",
    company: "Northwind Systems",
    role: "Graduate Software Engineer",
    location: "Bengaluru",
    workMode: "Hybrid",
    compensation: "₹14 LPA",
    source: "Campus Portal",
    appliedDate: "2026-12-08",
    deadline: "2026-12-23",
    interviewDate: "2026-12-26",
    followUpDate: "2026-12-24",
    status: "interview",
    notes: "Technical round 1 confirmed. Review SQL indexing and React state patterns.",
    history: [
      { id: "ev-1", date: "2026-12-08", label: "Submitted application", status: "applied" },
      { id: "ev-2", date: "2026-12-14", label: "Completed coding assessment", status: "assessment" },
      { id: "ev-3", date: "2026-12-19", label: "Shortlisted for technical panel", status: "interview" },
    ],
  },
  {
    id: "app-02",
    company: "Kestrel Health",
    role: "Associate Product Analyst",
    location: "Hyderabad",
    workMode: "Remote",
    compensation: "₹11.5 LPA",
    source: "Company Careers",
    appliedDate: "2026-12-11",
    deadline: "2026-12-24",
    followUpDate: "2026-12-27",
    status: "assessment",
    notes: "Take-home SQL cohort case study due before Friday evening.",
    history: [
      { id: "ev-4", date: "2026-12-11", label: "Submitted resume & note", status: "applied" },
      { id: "ev-5", date: "2026-12-17", label: "Received SQL case assessment", status: "assessment" },
    ],
  },
  {
    id: "app-03",
    company: "Alder Cloud",
    role: "Frontend Developer Intern → PPO",
    location: "Pune",
    workMode: "Hybrid",
    compensation: "₹45k / mo",
    source: "Alumni Referral",
    appliedDate: "2026-12-03",
    deadline: "2026-12-18",
    interviewDate: "2026-12-29",
    followUpDate: "2026-12-28",
    status: "offered",
    notes: "Verbal offer received after design-systems walkthrough; formal PDF pending.",
    history: [
      { id: "ev-6", date: "2026-12-03", label: "Referred by alumnus", status: "applied" },
      { id: "ev-7", date: "2026-12-10", label: "UI pairing interview", status: "interview" },
      { id: "ev-8", date: "2026-12-18", label: "Verbal offer extended", status: "offered" },
    ],
  },
  {
    id: "app-04",
    company: "Meadow FinTech",
    role: "Software Development Engineer I",
    location: "Mumbai",
    workMode: "On-site",
    compensation: "₹16 LPA",
    source: "Campus Portal",
    appliedDate: "2026-12-15",
    deadline: "2026-12-30",
    followUpDate: "2026-12-29",
    status: "applied",
    notes: "Tailored resume highlights REST API error handling and campus portal metrics.",
    history: [
      { id: "ev-9", date: "2026-12-15", label: "Applied via campus drive", status: "applied" },
    ],
  },
  {
    id: "app-05",
    company: "Cedar Logistics",
    role: "Data & Automation Trainee",
    location: "Chennai",
    workMode: "Hybrid",
    compensation: "₹9.2 LPA",
    source: "LinkedIn",
    appliedDate: "2026-12-18",
    deadline: "2027-01-05",
    status: "interested",
    notes: "Bookmarking until SQL case study wraps up. Check alumni team size.",
    history: [
      { id: "ev-10", date: "2026-12-18", label: "Saved role to tracker", status: "interested" },
    ],
  },
  {
    id: "app-06",
    company: "Verbena Robotics",
    role: "Embedded UI Engineer",
    location: "Bengaluru",
    workMode: "On-site",
    compensation: "₹13 LPA",
    source: "Campus Portal",
    appliedDate: "2026-11-28",
    deadline: "2026-12-06",
    status: "rejected",
    notes: "Good experience in round 1; panel preferred deeper C++/RTOS background.",
    history: [
      { id: "ev-11", date: "2026-11-28", label: "Submitted application", status: "applied" },
      { id: "ev-12", date: "2026-12-05", label: "Completed technical screen", status: "interview" },
      { id: "ev-13", date: "2026-12-12", label: "Application closed", status: "rejected" },
    ],
  },
];

export const DASHBOARD_WEEKLY_ACTIVITY = [
  { week: "W1", resumeScore: 58, interviewAvg: 62, tasksDone: 3 },
  { week: "W2", resumeScore: 63, interviewAvg: 68, tasksDone: 5 },
  { week: "W3", resumeScore: 69, interviewAvg: 73, tasksDone: 4 },
  { week: "W4", resumeScore: 72, interviewAvg: 77, tasksDone: 7 },
  { week: "W5", resumeScore: 76, interviewAvg: 81, tasksDone: 6 },
];

export const RECENT_ACTIVITY = [
  {
    id: "act-1",
    title: "Updated sample resume analysis",
    detail: "Matched Ananya_Rao_Resume_2026.pdf against Graduate Software Engineer JD",
    timeLabel: "2 hours ago",
    module: "Resume Matcher",
    href: "/dashboard/resume-matcher",
  },
  {
    id: "act-2",
    title: "Completed HR mock practice question",
    detail: "Coachability & Growth · Sample feedback score 86/100",
    timeLabel: "Yesterday",
    module: "Mock Interview",
    href: "/dashboard/mock-interview",
  },
  {
    id: "act-3",
    title: "Marked SQL schema task completed",
    detail: "Week 1 · Data & Testing Foundations",
    timeLabel: "2 days ago",
    module: "Skill Planner",
    href: "/dashboard/skill-planner",
  },
  {
    id: "act-4",
    title: "Shortlisted by Northwind Systems",
    detail: "Application moved from Assessment to Interview",
    timeLabel: "2 days ago",
    module: "Application Tracker",
    href: "/dashboard/applications",
  },
];
