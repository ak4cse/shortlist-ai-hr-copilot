export type CandidateStatus = 'unreviewed' | 'shortlisted' | 'hold' | 'rejected';

export type CandidateTier = 'Top Pick' | 'Strong Contender' | 'Potential' | 'Pass';

export interface RubricWeights {
  technicalFit: number; // 0 - 100
  experienceDepth: number; // 0 - 100
  impactEvidence: number; // 0 - 100
  domainCommunication: number; // 0 - 100
}

export interface RoleConfig {
  title: string;
  department: string;
  seniority: 'Junior' | 'Mid-Level' | 'Senior' | 'Staff / Lead';
  locationType: 'Remote' | 'Hybrid' | 'On-site';
  location: string;
  compensation: string;
  rawJD: string;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  minYearsExperience: number;
  weights: RubricWeights;
}

export interface RawResume {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt' | 'md' | 'sample';
  uploadedAt: string;
  rawText: string;
}

export interface EvidenceQuote {
  claim: string;
  quote: string;
  type: 'strength' | 'gap';
}

export interface DimensionScores {
  technicalFit: number;
  experienceDepth: number;
  impactEvidence: number;
  domainCommunication: number;
}

export interface AnalyzedCandidate {
  id: string;
  name: string;
  headline: string;
  email: string;
  location: string;
  yearsExperience: number;
  fileName: string;
  rawText: string;
  overallScore: number; // 0 - 100
  tier: CandidateTier;
  dimensions: DimensionScores;
  matchedMustHaves: string[];
  missingMustHaves: string[];
  matchedNiceToHaves: string[];
  bonusSkills: string[];
  executiveSummary: string;
  strengths: string[];
  gapsAndRisks: string[];
  evidenceQuotes: EvidenceQuote[];
  interviewQuestions: string[];
  status: CandidateStatus;
  recruiterNotes: string;
  analysisEngine: 'local-rubric' | 'gemini-ai';
}

export interface PlatformRecommendation {
  platform: string;
  category: string;
  fitScore: number; // 0 - 100
  estimatedReach: string;
  costTier: 'Free' | 'Freemium' | 'Paid';
  whyItFits: string;
  tailoredHook: string;
  bestTimeToPost: string;
}

export interface JDAuditItem {
  type: 'good' | 'warning';
  message: string;
}

export interface GeneratedJobPosting {
  headline: string;
  subheadline: string;
  hook: string;
  mission: string;
  responsibilities: string[];
  requirements: string[];
  niceToHaves: string[];
  benefits: string[];
  inclusivityNote: string;
  inclusivityScore: number;
  auditItems: JDAuditItem[];
  platforms: PlatformRecommendation[];
  markdownReady: string;
}
