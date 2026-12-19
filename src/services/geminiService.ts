import type {
  AnalyzedCandidate,
  CandidateTier,
  GeneratedJobPosting,
  RawResume,
  RoleConfig,
} from '../types';
import { analyzeResumeLocally, generateLocalJobPosting } from './localAnalyzer';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function extractJson(text: string): unknown {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  return JSON.parse(cleaned);
}

export async function analyzeResumeWithGemini(
  resume: RawResume,
  role: RoleConfig,
  apiKey: string
): Promise<AnalyzedCandidate> {
  const localBaseline = analyzeResumeLocally(resume, role);
  if (!apiKey.trim()) return localBaseline;

  const prompt = `You are a Principal Technical Recruiter & Hiring Manager. Evaluate the candidate resume against the role rubric.
Return ONLY valid JSON matching this exact schema (no markdown fences):
{
  "name": "string",
  "headline": "string",
  "email": "string",
  "location": "string",
  "yearsExperience": number,
  "dimensions": {
    "technicalFit": number (0-100),
    "experienceDepth": number (0-100),
    "impactEvidence": number (0-100),
    "domainCommunication": number (0-100)
  },
  "matchedMustHaves": ["string"],
  "missingMustHaves": ["string"],
  "matchedNiceToHaves": ["string"],
  "bonusSkills": ["string"],
  "executiveSummary": "2-sentence crisp recruiter summary",
  "strengths": ["2-3 specific strengths"],
  "gapsAndRisks": ["1-3 specific gaps or risks"],
  "evidenceQuotes": [
    {"claim": "string", "quote": "exact short quote from resume", "type": "strength" | "gap"}
  ],
  "interviewQuestions": ["3 targeted interview questions based on their resume & gaps"]
}

ROLE:
Title: ${role.title} (${role.seniority})
Min Years: ${role.minYearsExperience}
Must-Have Skills: ${role.mustHaveSkills.join(', ')}
Nice-to-Have Skills: ${role.niceToHaveSkills.join(', ')}
Job Description:
${role.rawJD}

RESUME (${resume.fileName}):
${resume.rawText.slice(0, 7500)}`;

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey.trim())}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');

    const parsed = extractJson(text) as Partial<AnalyzedCandidate>;
    const dims = parsed.dimensions ?? localBaseline.dimensions;
    const w = role.weights;
    const totalWeight = w.technicalFit + w.experienceDepth + w.impactEvidence + w.domainCommunication || 100;
    const overallScore = Math.round(
      (dims.technicalFit * w.technicalFit +
        dims.experienceDepth * w.experienceDepth +
        dims.impactEvidence * w.impactEvidence +
        dims.domainCommunication * w.domainCommunication) /
        totalWeight
    );

    const missing = parsed.missingMustHaves ?? localBaseline.missingMustHaves;
    let tier: CandidateTier = 'Pass';
    if (overallScore >= 82 && missing.length <= 1) tier = 'Top Pick';
    else if (overallScore >= 68) tier = 'Strong Contender';
    else if (overallScore >= 52) tier = 'Potential';

    return {
      ...localBaseline,
      ...parsed,
      dimensions: dims,
      overallScore,
      tier,
      analysisEngine: 'gemini-ai',
    };
  } catch (err) {
    console.warn('Gemini analysis fallback to local rubric:', err);
    return localBaseline;
  }
}

export async function generateJobPostingWithGemini(
  role: RoleConfig,
  apiKey: string
): Promise<GeneratedJobPosting> {
  const local = generateLocalJobPosting(role);
  if (!apiKey.trim()) return local;

  const prompt = `You are an expert Talent Brand & Recruiting Strategist. Transform this rough role config & JD into a high-converting, inclusive, ready-to-publish job posting AND recommend the best hiring platforms with tailored hooks.
Return ONLY valid JSON matching this schema (no markdown fences):
{
  "headline": "string",
  "subheadline": "string",
  "hook": "2-sentence compelling opening hook",
  "mission": "2-sentence role mission",
  "responsibilities": ["4-5 crisp bullets"],
  "requirements": ["4-5 crisp bullets"],
  "niceToHaves": ["3-4 bullets"],
  "benefits": ["4 bullets"],
  "inclusivityNote": "1-2 sentence welcoming EEO note",
  "inclusivityScore": number (0-100),
  "auditItems": [{"type": "good" | "warning", "message": "string"}],
  "platforms": [
    {
      "platform": "string",
      "category": "string",
      "fitScore": number (0-100),
      "estimatedReach": "string",
      "costTier": "Free" | "Freemium" | "Paid",
      "whyItFits": "string",
      "tailoredHook": "short platform-specific post copy",
      "bestTimeToPost": "string"
    }
  ]
}

ROLE:
Title: ${role.title}
Department: ${role.department}
Seniority: ${role.seniority}
Location: ${role.locationType} (${role.location})
Compensation: ${role.compensation}
Must-Haves: ${role.mustHaveSkills.join(', ')}
Nice-to-Haves: ${role.niceToHaveSkills.join(', ')}
Raw JD:
${role.rawJD}`;

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey.trim())}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.35 },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty Gemini response');

    const parsed = extractJson(text) as Partial<GeneratedJobPosting>;
    const merged: GeneratedJobPosting = {
      ...local,
      ...parsed,
    };
    merged.markdownReady = `# ${merged.headline}
**${merged.subheadline}**

${merged.hook}

## About the Role
${merged.mission}

## What You'll Do
${merged.responsibilities.map((r) => `- ${r}`).join('\n')}

## What You Bring
${merged.requirements.map((r) => `- ${r}`).join('\n')}

## Nice to Have
${merged.niceToHaves.map((n) => `- ${n}`).join('\n')}

## Benefits & Culture
${merged.benefits.map((b) => `- ${b}`).join('\n')}

> ${merged.inclusivityNote}
`;
    return merged;
  } catch (err) {
    console.warn('Gemini JD fallback to local:', err);
    return local;
  }
}
