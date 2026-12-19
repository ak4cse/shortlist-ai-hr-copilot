<div align="center">
  <img src="./docs/banner.svg" alt="Shortlist — AI HR & Talent Copilot" width="100%" />

  <br /><br />

  [![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Visit_Shortlist-C7F0D2?style=for-the-badge&logo=vercel&logoColor=1F2421&labelColor=1F2421)](http://ak4cse.me/shortlist-ai-hr-copilot/)
  [![React](https://img.shields.io/badge/React_19-TypeScript-CBE7FF?style=for-the-badge&logo=react&logoColor=1F2421&labelColor=1F2421)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-Soft_Neo--Brutalist-FFE885?style=for-the-badge&logo=tailwindcss&logoColor=1F2421&labelColor=1F2421)](https://tailwindcss.com/)
  [![Gemini AI](https://img.shields.io/badge/Hybrid_AI-Local_Rubric_+_Gemini_2.5-E5D4FF?style=for-the-badge&labelColor=1F2421)](https://ai.google.dev/)

  <p>
    <strong>An end-to-end AI HR Copilot built around the real recruiter workflow.</strong><br />
    Screen batch resumes with evidence-backed reasoning, calibrate role rubrics live, and turn rough JDs into ready-to-publish job postings with platform recommendations.
  </p>

  <h3>
    <a href="http://ak4cse.me/shortlist-ai-hr-copilot/">🚀 Launch Live App</a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="#-test-resumes-included">📄 Sample Resumes (/test)</a>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="#%EF%B8%8F-architecture--local-setup">🛠️ Local Setup</a>
  </h3>
</div>

---

## ✨ Why Shortlist?

Hiring teams don't just need a black-box resume classifier — they need **explainable picks**, **rubric control**, and **actionable next steps**:

| Workflow Stage | What Shortlist Does | Recruiter Edge |
| :--- | :--- | :--- |
| **1. Batch Screening** | Drop `.pdf`, `.docx`, `.txt`, or `.md` resumes in bulk (or paste raw text) | Real browser-native PDF (`pdfjs-dist`) & DOCX (`mammoth`) extraction |
| **2. Live Rubric Calibration** | Edit Must-Have / Nice-to-Have skills & adjust 4 rubric weight sliders | Re-ranks candidates in real time as hiring priorities shift |
| **3. Candidate X-Ray** | Inspect 4-dimension scores, direct **evidence quotes**, gaps & risks | Auto-generates **tailored interview questions** & **1-click outreach emails** |
| **4. JD & Platform Studio** | Paste rough notes → get a polished, inclusive job posting + channel plan | Runs a **JD Inclusivity Audit** & writes platform-specific hooks |
| **5. Compare & Export** | Side-by-side finalist matrix + CSV & Hiring Manager Markdown brief | Full **state persistence** in `localStorage` across page refreshes |

---

## 🧠 Hybrid Intelligence Engine

Shortlist works **100% out-of-the-box** with zero API keys required, and can optionally be upgraded with Gemini AI:

- **Local Semantic & Rubric Engine (Default)**: Deterministic, zero-latency scoring that extracts candidate identity, tenure, skill aliases (e.g., `RAG`/`pgvector`/`OpenAI` → `LLM / AI Integration`), quantified impact metrics (`62%`, `$40M+`, `680ms`), and exact resume quotes.
- **Gemini 2.5 Flash (Optional)**: Click **Local Rubric Engine** in the top bar to connect your own Gemini API key (stored only in your browser) for deep LLM evaluation and custom JD copywriting.

---

## 📄 Test Resumes Included (`/test`)

Want to test real file uploads immediately? Drag and drop any of the files in [`/test`](./test) into the **Resume Batch** dropzone:

- [`Aarav_Patel_FullStack_AI.pdf`](./test/Aarav_Patel_FullStack_AI.pdf) — Strong Senior Full-Stack + AI/RAG match (`.pdf`)
- [`Elena_Rostova_Backend_Systems.docx`](./test/Elena_Rostova_Backend_Systems.docx) — Distributed systems & Go/PostgreSQL lead (`.docx`)
- [`Vikram_Rao_Product_Engineer.pdf`](./test/Vikram_Rao_Product_Engineer.pdf) — Mid-level React/TypeScript engineer (`.pdf`)
- [`Maya_Lin_Product_Designer.txt`](./test/Maya_Lin_Product_Designer.txt) — Senior Product Designer for testing the Design preset (`.txt`)

---

## 🛠️ Architecture & Local Setup

```text
src/
├── components/
│   ├── TopNav.tsx              # Workflow switcher, demo presets, engine status
│   ├── RoleRubricPanel.tsx     # Batch PDF/DOCX/TXT dropzone + live rubric sliders
│   ├── CandidateCard.tsx       # Ranked pick card with skill matrix & quick status
│   ├── CandidateXRayModal.tsx  # Evidence quotes, interview Qs, 1-click outreach
│   ├── JDStudioView.tsx        # Ready-to-publish JD + inclusivity audit + platforms
│   ├── CompareView.tsx         # Side-by-side comparison + CSV / Markdown export
│   └── SettingsModal.tsx       # Local Rubric vs Gemini 2.5 Flash configuration
├── services/
│   ├── localAnalyzer.ts        # Deterministic semantic & rubric scoring engine
│   └── geminiService.ts        # Optional Gemini 2.5 Flash structured evaluation
├── utils/
│   └── fileParser.ts           # Client-side PDF, DOCX, TXT, MD text extraction
└── data/
    └── samples.ts              # Realistic preloaded Engineering & Design cohorts
```

### Run Locally

```bash
git clone https://github.com/ak4cse/shortlist-ai-hr-copilot.git
cd shortlist-ai-hr-copilot
npm install
npm run dev
```

Open `http://localhost:5173`. All uploaded resumes, shortlist decisions, notes, and rubric weights automatically persist across refreshes.
