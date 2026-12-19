import type { RawResume, RoleConfig } from '../types';

export const PRESET_ROLES: Record<string, { role: RoleConfig; resumes: RawResume[] }> = {
  fullstack_ai: {
    role: {
      title: 'Senior Full-Stack Product Engineer (AI)',
      department: 'Product Engineering',
      seniority: 'Senior',
      locationType: 'Hybrid',
      location: 'Bengaluru / Remote India',
      compensation: '₹38L – ₹55L + Equity',
      minYearsExperience: 4,
      mustHaveSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'LLM / AI Integration'],
      niceToHaveSkills: ['Next.js', 'Python', 'System Design', 'GraphQL', 'Docker'],
      weights: {
        technicalFit: 35,
        experienceDepth: 25,
        impactEvidence: 25,
        domainCommunication: 15,
      },
      rawJD: `We are looking for a Senior Full-Stack Product Engineer to own end-to-end AI-powered workflows for our B2B SaaS platform. You will partner directly with design and product to ship fast, reliable TypeScript/React interfaces backed by Node.js and PostgreSQL services, and integrate LLM tool-calling pipelines with strong evals and latency budgets.

Requirements:
- 4+ years building production web applications with TypeScript, React, and Node.js
- Strong relational database modeling experience (PostgreSQL)
- Hands-on experience shipping LLM / AI features in production (prompting, RAG, evals, streaming)
- Track record of measurable product impact (latency, conversion, revenue, or adoption)
- Bonus: Python, Next.js, Docker, or B2B SaaS 0-to-1 experience`,
    },
    resumes: [
      {
        id: 'sample_1',
        fileName: 'Ananya_Sharma_Resume.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:10:00Z',
        rawText: `ANANYA SHARMA
Senior Full-Stack Engineer | Bengaluru, India | ananya.sharma@devmail.in

SUMMARY
Product-minded Senior Full-Stack Engineer with 6 years of experience building B2B SaaS workflows in TypeScript, React, Node.js, and PostgreSQL. Recently led the AI Copilot initiative serving 45,000+ monthly active teams.

EXPERIENCE
Staff-track Product Engineer — FinPulse AI (2023 – Present)
• Architected an AI contract-review copilot using TypeScript, React, Node.js, and Gemini/OpenAI tool-calling, cutting analyst review time by 62% across 180 enterprise customers.
• Built an automated LLM evaluation harness in Python and TypeScript, improving extraction precision from 79% to 94.5% before production rollouts.
• Optimized PostgreSQL query plans and streaming SSE endpoints, reducing p95 response latency from 3.4s to 680ms.

Senior Software Engineer — CartFlow Labs (2020 – 2023)
• Owned checkout & merchant analytics dashboards in React, Next.js, and GraphQL; lifted merchant onboarding completion by 24%.
• Mentored 4 junior engineers and ran weekly architecture design reviews.

SKILLS
TypeScript, React, Next.js, Node.js, PostgreSQL, Python, LLM / AI Integration, RAG, Docker, GraphQL, System Design

EDUCATION
B.Tech in Computer Science — NIT Surathkal (2019)`,
      },
      {
        id: 'sample_2',
        fileName: 'Rohan_Mehta_CV.docx',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:14:00Z',
        rawText: `ROHAN MEHTA
Full-Stack Engineer | Pune, India | rohan.mehta@inbox.io

PROFILE
5 years of full-stack engineering experience focused on high-throughput Node.js backends, React SPAs, and PostgreSQL data pipelines.

WORK HISTORY
Senior Software Engineer — CloudScale Systems (2022 – Present)
• Designed multi-tenant billing and usage-metering services in TypeScript, Node.js, and PostgreSQL processing 12M+ events/day with 99.98% uptime.
• Built internal React + Tailwind admin console used by 120+ support engineers; reduced ticket resolution time by 35%.
• Containerized microservices with Docker and GitHub Actions CI/CD.

Software Engineer — PixelCraft Studio (2020 – 2022)
• Developed interactive React dashboards and REST APIs in Express/Node.js for e-commerce clients.
• Explored OpenAI API prototypes during internal hackathon (built a Slack FAQ bot).

TECHNICAL SKILLS
TypeScript, React, Node.js, PostgreSQL, Docker, REST APIs, Redis, AWS, System Design

EDUCATION
B.E. Information Technology — Pune University (2020)`,
      },
      {
        id: 'sample_3',
        fileName: 'Kabir_Verma_Resume.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:18:00Z',
        rawText: `KABIR VERMA
AI Product Builder & Full-Stack Developer | Remote (Delhi NCR) | kabir.verma@builds.dev

ABOUT
2.5 years of hands-on experience shipping AI-native web products from 0 to 1. Fast learner, strong ownership, active open-source contributor.

EXPERIENCE
Founding Engineer — PromptGrid (Seed-stage, 2024 – Present)
• Built the entire web app in Next.js, TypeScript, React, and PostgreSQL (Supabase) from scratch; grew to 3,200 weekly active users in 5 months.
• Shipped streaming LLM agent workflows, semantic vector search (pgvector), and prompt versioning UI.
• Cut LLM token costs by 41% via semantic caching and model routing.

Frontend Engineer — ZestWorks (2023 – 2024)
• Migrated legacy JavaScript codebase to strict TypeScript and React 18, eliminating 60% of runtime type bugs.

SKILLS
TypeScript, React, Next.js, Node.js, PostgreSQL, LLM / AI Integration, Python, pgvector, Tailwind CSS

EDUCATION
B.Tech Computer Science — DTU (2023)`,
      },
      {
        id: 'sample_4',
        fileName: 'Meera_Nair_Resume.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:22:00Z',
        rawText: `MEERA NAIR
Senior Backend & Platform Engineer | Hyderabad, India | meera.nair@sysmail.com

SUMMARY
7 years of experience building distributed backend systems, microservices, and data platforms in Java, Go, and PostgreSQL.

EXPERIENCE
Lead Backend Engineer — PayMatrix (2021 – Present)
• Architected settlement pipelines in Go and PostgreSQL handling $40M+ monthly transaction volume.
• Led migration from monolith to Kubernetes/Docker microservices, cutting infra spend by 28%.

Software Engineer — CoreBank Tech (2018 – 2021)
• Built Java Spring Boot APIs and Oracle/PostgreSQL schemas for KYC verification.
• Collaborated with frontend teams consuming REST endpoints.

SKILLS
Go, Java, PostgreSQL, System Design, Docker, Kubernetes, Kafka, AWS, REST APIs

EDUCATION
M.Tech Software Systems — BITS Pilani (2018)`,
      },
      {
        id: 'sample_5',
        fileName: 'Siddharth_Joshi_CV.txt',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:25:00Z',
        rawText: `SIDDHARTH JOSHI
Engineering Manager / Tech Lead | Mumbai, India | sid.joshi@techmail.in

SUMMARY
8 years in software engineering. Passionate about agile delivery, stakeholder alignment, and scaling engineering squads.

EXPERIENCE
Engineering Manager — RetailPulse (2022 – Present)
• Managed a cross-functional squad of 14 engineers across web and mobile.
• Drove sprint ceremonies, OKR planning, and hiring; reduced attrition by 15%.
• Oversaw React and Node.js roadmap delivery for enterprise retail clients.

Senior Developer — WebSphere Solutions (2017 – 2022)
• Built web portals using jQuery, PHP, MySQL, and basic React components.

SKILLS
Agile Delivery, Team Leadership, React, Node.js, MySQL, Jira, System Design

EDUCATION
B.E. Computer Engineering — Mumbai University (2017)`,
      },
      {
        id: 'sample_6',
        fileName: 'Priya_Kulkarni_Resume.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:30:00Z',
        rawText: `PRIYA KULKARNI
Data Analyst | Bengaluru, India | priya.k@analytics.co

SUMMARY
3 years of experience in business intelligence, SQL reporting, and executive dashboards.

EXPERIENCE
Business Data Analyst — ShopZen (2023 – Present)
• Built Tableau and PowerBI dashboards tracking weekly GMV, churn, and cohort retention.
• Wrote complex SQL queries on Snowflake and BigQuery to support marketing attribution.

Junior Analyst — FinTrack (2022 – 2023)
• Automated weekly Excel and Python pandas reports for finance leadership.

SKILLS
SQL, Python, Tableau, PowerBI, Excel, Snowflake, Data Visualization

EDUCATION
B.Sc. Statistics — Fergusson College (2022)`,
      },
    ],
  },
  product_designer: {
    role: {
      title: 'Senior Product Designer (Design Systems & AI)',
      department: 'Design',
      seniority: 'Senior',
      locationType: 'Remote',
      location: 'Remote (India / APAC)',
      compensation: '₹30L – ₹44L + Equity',
      minYearsExperience: 4,
      mustHaveSkills: ['Figma', 'Design Systems', 'User Research', 'Prototyping', 'B2B SaaS'],
      niceToHaveSkills: ['AI UX', 'HTML/CSS', 'Accessibility', 'Motion Design', 'Data Visualization'],
      weights: {
        technicalFit: 30,
        experienceDepth: 25,
        impactEvidence: 25,
        domainCommunication: 20,
      },
      rawJD: `We are seeking a Senior Product Designer to craft intuitive, high-trust AI workflows and evolve our multi-product Design System. You will run user research, build interactive Figma prototypes, and partner closely with engineers to ship accessible B2B SaaS experiences.

Requirements:
- 4+ years of end-to-end product design experience on B2B SaaS products
- Deep mastery of Figma, tokens, and scalable Design Systems
- Strong track record of user research and usability testing driving measurable UX gains
- Bonus: Designing AI/copilot interfaces, data visualization, or accessibility (WCAG AA)`,
    },
    resumes: [
      {
        id: 'pd_1',
        fileName: 'Nisha_Kapoor_PortfolioCV.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:15:00Z',
        rawText: `NISHA KAPOOR
Senior Product Designer | Remote (Bengaluru) | nisha@kapoordesign.in

SUMMARY
5.5 years designing B2B SaaS platforms and design systems. Led the 0-to-1 UX for an AI workflow builder used by 20,000+ operations managers.

EXPERIENCE
Senior Product Designer — OpsFlow AI (2022 – Present)
• Designed the AI Copilot canvas and human-in-the-loop review flows in Figma; increased weekly workflow completion rate by 38%.
• Built and governed a 90+ component Figma Design System with semantic tokens and WCAG AA accessibility standards.
• Conducted 40+ customer discovery interviews and moderated usability tests.

Product Designer — Metricly SaaS (2020 – 2022)
• Redesigned data visualization dashboards and onboarding flows, cutting time-to-first-value from 14 mins to 4 mins.

SKILLS
Figma, Design Systems, User Research, Prototyping, B2B SaaS, AI UX, Accessibility, Data Visualization, HTML/CSS`,
      },
      {
        id: 'pd_2',
        fileName: 'Arjun_Desai_Resume.pdf',
        fileType: 'sample',
        uploadedAt: '2026-12-19T09:20:00Z',
        rawText: `ARJUN DESAI
UI/UX & Brand Designer | Mumbai | arjun.desai@studio.co

SUMMARY
4 years creating marketing websites, mobile apps, and brand identities for D2C startups.

EXPERIENCE
Visual & UI Designer — BrandSpark Agency (2022 – Present)
• Designed high-converting Shopify storefronts, pitch decks, and social media campaigns for 18 D2C brands.
• Built interactive Figma prototypes and Framer landing pages.

Junior Graphic Designer — CreativeHub (2021 – 2022)
• Created illustrations, icons, and social assets in Illustrator and Figma.

SKILLS
Figma, Framer, Prototyping, Brand Identity, Motion Design, Illustrator`,
      },
    ],
  },
};
