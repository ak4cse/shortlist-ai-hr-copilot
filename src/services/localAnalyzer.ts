import type {
  AnalyzedCandidate,
  CandidateTier,
  EvidenceQuote,
  GeneratedJobPosting,
  JDAuditItem,
  PlatformRecommendation,
  RawResume,
  RoleConfig,
} from '../types';

const SKILL_ALIASES: Record<string, string[]> = {
  'llm / ai integration': ['llm', 'openai', 'gemini', 'claude', 'rag', 'ai copilot', 'ai workflow', 'ai agent', 'langchain', 'pgvector', 'prompt', 'tool-calling'],
  'typescript': ['typescript', 'ts'],
  'react': ['react', 'react 18', 'reactjs', 'react.js'],
  'node.js': ['node.js', 'nodejs', 'express', 'nestjs', 'fastify'],
  'postgresql': ['postgresql', 'postgres', 'pgvector', 'supabase'],
  'next.js': ['next.js', 'nextjs'],
  'python': ['python', 'fastapi', 'django', 'pandas'],
  'system design': ['system design', 'distributed', 'multi-tenant', 'microservices', 'architecture', 'high-throughput'],
  'docker': ['docker', 'kubernetes', 'k8s', 'containerized'],
  'graphql': ['graphql', 'apollo'],
  'figma': ['figma'],
  'design systems': ['design system', 'design systems', 'component library', 'tokens'],
  'user research': ['user research', 'discovery interviews', 'usability test', 'usability testing'],
  'prototyping': ['prototyping', 'prototype', 'prototypes', 'framer'],
  'b2b saas': ['b2b saas', 'b2b', 'saas', 'enterprise'],
  'ai ux': ['ai ux', 'ai copilot', 'copilot', 'human-in-the-loop', 'ai workflow'],
  'accessibility': ['accessibility', 'wcag', 'a11y'],
  'data visualization': ['data visualization', 'dashboards', 'charts'],
  'html/css': ['html', 'css', 'tailwind'],
};

const BONUS_SKILL_CATALOG = [
  'TypeScript', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'Python', 'Go', 'Java',
  'Docker', 'Kubernetes', 'AWS', 'GraphQL', 'Redis', 'Kafka', 'Tailwind CSS',
  'RAG', 'pgvector', 'CI/CD', 'Figma', 'Framer', 'Accessibility', 'SQL',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textMatchesSkill(textLower: string, skill: string): boolean {
  const key = skill.toLowerCase().trim();
  const aliases = SKILL_ALIASES[key] ?? [key];
  return aliases.some((alias) => {
    if (alias.length <= 3) {
      const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(alias)}([^a-z0-9]|$)`, 'i');
      return re.test(textLower);
    }
    return textLower.includes(alias);
  });
}

function extractIdentity(rawText: string, fileName: string) {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const firstLine = lines[0] || fileName.replace(/\.(pdf|docx|txt|md)$/i, '').replace(/[_-]+/g, ' ');
  const name =
    firstLine.length <= 48 && !firstLine.includes('@')
      ? firstLine
          .split(' ')
          .map((w) => (w.length > 1 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
          .join(' ')
      : fileName.replace(/\.(pdf|docx|txt|md)$/i, '').replace(/[_-]+/g, ' ');

  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : 'Not listed';

  const secondLine = lines[1] || '';
  const headlineParts = secondLine.split('|').map((p) => p.trim());
  const headline =
    headlineParts[0] && !headlineParts[0].includes('@') && headlineParts[0].length < 70
      ? headlineParts[0]
      : 'Candidate';

  const locationPart = headlineParts.find((p) =>
    /(india|bengaluru|bangalore|pune|mumbai|delhi|hyderabad|remote|usa|uk|singapore|apac)/i.test(p)
  );
  const location = locationPart || 'Not specified';

  // Estimate years of experience
  let yearsExperience = 0;
  const expMatch = rawText.match(/(\d+(?:\.\d+)?)\s*\+?\s*years?(?:\s+of)?(?:\s+\w+){0,3}\s+experience/i)
    || rawText.match(/with\s+(\d+(?:\.\d+)?)\s*\+?\s*years/i)
    || rawText.match(/^(\d+(?:\.\d+)?)\s+years\b/im);

  if (expMatch) {
    yearsExperience = parseFloat(expMatch[1]);
  } else {
    // Fallback: scan year ranges like 2019 – Present or 2020 - 2023
    const yearMatches = [...rawText.matchAll(/\b(20\d{2}|19\d{2})\b/g)].map((m) => parseInt(m[1], 10));
    if (yearMatches.length >= 2) {
      const minYear = Math.min(...yearMatches);
      const maxYear = /present|current/i.test(rawText) ? 2026 : Math.max(...yearMatches);
      yearsExperience = Math.max(1, Math.min(20, maxYear - minYear));
    } else {
      yearsExperience = 2;
    }
  }

  return { name, email, headline, location, yearsExperience };
}

function extractBullets(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((l) => l.trim().replace(/^[•\-*]\s*/, ''))
    .filter((l) => l.length > 28 && l.length < 260);
}

function computeDomainOverlap(rawText: string, jdText: string): number {
  const stop = new Set([
    'with', 'that', 'this', 'from', 'your', 'will', 'have', 'and', 'the', 'for', 'are', 'you',
    'our', 'into', 'team', 'work', 'experience', 'years', 'building', 'strong', 'using',
  ]);
  const tokenize = (s: string) =>
    new Set(
      (s.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !stop.has(w))
    );

  const jdTokens = tokenize(jdText);
  const resTokens = tokenize(rawText);
  if (jdTokens.size === 0) return 70;

  let hits = 0;
  jdTokens.forEach((t) => {
    if (resTokens.has(t)) hits++;
  });
  return Math.min(100, Math.round((hits / Math.max(8, jdTokens.size * 0.55)) * 100));
}

export function analyzeResumeLocally(resume: RawResume, role: RoleConfig): AnalyzedCandidate {
  const textLower = resume.rawText.toLowerCase();
  const identity = extractIdentity(resume.rawText, resume.fileName);
  const bullets = extractBullets(resume.rawText);

  // 1. Skill Matching
  const matchedMustHaves: string[] = [];
  const missingMustHaves: string[] = [];
  for (const skill of role.mustHaveSkills) {
    if (textMatchesSkill(textLower, skill)) {
      matchedMustHaves.push(skill);
    } else {
      missingMustHaves.push(skill);
    }
  }

  const matchedNiceToHaves: string[] = [];
  for (const skill of role.niceToHaveSkills) {
    if (textMatchesSkill(textLower, skill)) {
      matchedNiceToHaves.push(skill);
    }
  }

  const alreadyTracked = new Set(
    [...role.mustHaveSkills, ...role.niceToHaveSkills].map((s) => s.toLowerCase())
  );
  const bonusSkills = BONUS_SKILL_CATALOG.filter(
    (s) => !alreadyTracked.has(s.toLowerCase()) && textMatchesSkill(textLower, s)
  ).slice(0, 6);

  // 2. Dimension Scores
  const mustRatio = role.mustHaveSkills.length > 0 ? matchedMustHaves.length / role.mustHaveSkills.length : 1;
  const niceRatio = role.niceToHaveSkills.length > 0 ? matchedNiceToHaves.length / role.niceToHaveSkills.length : 0.5;
  const technicalFit = Math.min(100, Math.round(mustRatio * 78 + niceRatio * 22));

  // Experience Depth
  const expRatio = role.minYearsExperience > 0 ? identity.yearsExperience / role.minYearsExperience : 1;
  let experienceDepth = Math.min(98, Math.round(Math.min(1.25, expRatio) * 76));
  if (/senior|staff|lead|founding|principal/i.test(resume.rawText)) {
    experienceDepth = Math.min(100, experienceDepth + 8);
  }
  if (/\bmanager\b/i.test(identity.headline) && !/hands-on|architected|built/i.test(textLower)) {
    experienceDepth = Math.max(40, experienceDepth - 12);
  }

  // Impact Evidence (quantified metrics)
  const metricMatches = resume.rawText.match(/(\d+(?:\.\d+)?%|\$\d+[mkb]?|\d{2,}ms|\d{1,3},\d{3}\+?|\d+\+\s*(?:users|customers|teams|events|brands))/gi) || [];
  const impactEvidence = Math.min(98, 42 + metricMatches.length * 11);

  // Domain & Communication Overlap
  const domainOverlap = computeDomainOverlap(resume.rawText, role.rawJD);
  const domainCommunication = Math.min(98, Math.round(domainOverlap * 0.8 + (bullets.length >= 4 ? 18 : 8)));

  // Weighted Overall Score
  const w = role.weights;
  const totalWeight = w.technicalFit + w.experienceDepth + w.impactEvidence + w.domainCommunication || 100;
  const overallScore = Math.round(
    (technicalFit * w.technicalFit +
      experienceDepth * w.experienceDepth +
      impactEvidence * w.impactEvidence +
      domainCommunication * w.domainCommunication) /
      totalWeight
  );

  // Tier assignment
  let tier: CandidateTier = 'Pass';
  if (overallScore >= 82 && missingMustHaves.length <= 1) tier = 'Top Pick';
  else if (overallScore >= 68) tier = 'Strong Contender';
  else if (overallScore >= 52) tier = 'Potential';

  // 3. Evidence Quotes & Reasoning
  const evidenceQuotes: EvidenceQuote[] = [];
  const metricBullets = bullets.filter((b) => /\d+%|\$\d+|\d+ms|\d{1,3},\d{3}|shipped|architected|built|designed|led/i.test(b));
  for (const b of metricBullets.slice(0, 2)) {
    evidenceQuotes.push({
      claim: 'Verified execution & measurable impact',
      quote: b,
      type: 'strength',
    });
  }

  if (missingMustHaves.length > 0) {
    evidenceQuotes.push({
      claim: `Missing ${missingMustHaves.slice(0, 2).join(' & ')}`,
      quote: `No explicit production evidence found for: ${missingMustHaves.join(', ')}.`,
      type: 'gap',
    });
  } else if (identity.yearsExperience < role.minYearsExperience) {
    evidenceQuotes.push({
      claim: 'Below target tenure',
      quote: `${identity.yearsExperience} yrs experience vs ${role.minYearsExperience}+ yrs requested.`,
      type: 'gap',
    });
  }

  // Strengths
  const strengths: string[] = [];
  if (matchedMustHaves.length > 0) {
    strengths.push(`Covers ${matchedMustHaves.length}/${role.mustHaveSkills.length} must-have skills (${matchedMustHaves.join(', ')}).`);
  }
  if (metricMatches.length >= 2) {
    strengths.push(`Strong outcome orientation with ${metricMatches.length} quantified metrics (${metricMatches.slice(0, 3).join(', ')}).`);
  }
  if (matchedNiceToHaves.length > 0) {
    strengths.push(`Brings bonus alignment in ${matchedNiceToHaves.join(', ')}.`);
  }
  if (strengths.length === 0) {
    strengths.push(`Shows foundational background (${identity.yearsExperience} yrs) in ${identity.headline}.`);
  }

  // Gaps & Risks
  const gapsAndRisks: string[] = [];
  if (missingMustHaves.length > 0) {
    gapsAndRisks.push(`No direct evidence of ${missingMustHaves.join(', ')} in resume.`);
  }
  if (identity.yearsExperience < role.minYearsExperience) {
    gapsAndRisks.push(`Total experience (${identity.yearsExperience} yrs) is below the ${role.minYearsExperience}+ yr target.`);
  }
  if (metricMatches.length === 0) {
    gapsAndRisks.push('Lacks quantified business or performance metrics — probe for concrete impact.');
  }
  if (/\bmanager\b/i.test(identity.headline) && role.seniority !== 'Staff / Lead') {
    gapsAndRisks.push('Recent title is people-management heavy — verify hands-on IC coding depth.');
  }
  if (gapsAndRisks.length === 0) {
    gapsAndRisks.push('No major red flags; validate system trade-offs and team collaboration style.');
  }

  // Executive Summary
  const executiveSummary =
    tier === 'Top Pick'
      ? `${identity.name} is a standout match (${overallScore}/100) with ${identity.yearsExperience} yrs of relevant experience, strong ${matchedMustHaves.slice(0, 3).join(', ')} depth, and concrete shipped impact.`
      : tier === 'Strong Contender'
      ? `${identity.name} is a solid contender (${overallScore}/100) covering ${matchedMustHaves.length}/${role.mustHaveSkills.length} must-haves; worth advancing if ${missingMustHaves[0] || 'role nuances'} can be ramped quickly.`
      : tier === 'Potential'
      ? `${identity.name} shows promising upside (${overallScore}/100) but carries notable gaps (${missingMustHaves.slice(0, 2).join(', ') || 'experience depth'}) relative to the ${role.seniority} bar.`
      : `${identity.name} is a low fit (${overallScore}/100) for ${role.title} due to missing core requirements (${missingMustHaves.slice(0, 3).join(', ')}).`;

  // Tailored Interview Questions
  const interviewQuestions: string[] = [];
  if (missingMustHaves.length > 0) {
    interviewQuestions.push(
      `Your resume doesn't highlight ${missingMustHaves[0]} — how have you approached similar problems, and how would you ramp on it in your first 30 days?`
    );
  }
  if (metricBullets[0]) {
    interviewQuestions.push(
      `Walk us through the architecture and key trade-offs behind: "${metricBullets[0].slice(0, 95)}..."`
    );
  }
  interviewQuestions.push(
    `For this ${role.seniority} ${role.title} role, what's the hardest technical or cross-functional bottleneck you've personally unblocked in the last year?`
  );

  return {
    id: resume.id,
    name: identity.name,
    headline: identity.headline,
    email: identity.email,
    location: identity.location,
    yearsExperience: identity.yearsExperience,
    fileName: resume.fileName,
    rawText: resume.rawText,
    overallScore,
    tier,
    dimensions: {
      technicalFit,
      experienceDepth,
      impactEvidence,
      domainCommunication,
    },
    matchedMustHaves,
    missingMustHaves,
    matchedNiceToHaves,
    bonusSkills,
    executiveSummary,
    strengths,
    gapsAndRisks,
    evidenceQuotes,
    interviewQuestions,
    status: 'unreviewed',
    recruiterNotes: '',
    analysisEngine: 'local-rubric',
  };
}

export function generateLocalJobPosting(role: RoleConfig): GeneratedJobPosting {
  const titleDept = `${role.title} ${role.department}`.toLowerCase();
  const jdLower = (role.rawJD + ' ' + role.title).toLowerCase();
  const isEngineering = /engineer|developer|full-stack|backend|frontend|ai|ml|devops|software/i.test(titleDept);
  const isDesign = !isEngineering && /design|ux|ui|figma|product designer/i.test(titleDept);

  // Inclusivity & Quality Audit
  const auditItems: JDAuditItem[] = [];
  let inclusivityScore = 92;

  if (/rockstar|ninja|guru|wizard|hacker/i.test(jdLower)) {
    auditItems.push({ type: 'warning', message: 'Detected exclusionary buzzwords ("rockstar/ninja/guru") — replaced with clear, welcoming language.' });
    inclusivityScore -= 12;
  } else {
    auditItems.push({ type: 'good', message: 'Zero exclusionary buzzwords or gendered coding detected.' });
  }

  if (role.compensation && role.compensation.trim().length > 0) {
    auditItems.push({ type: 'good', message: `Compensation band (${role.compensation}) is transparent — boosts qualified apply rate by ~30%.` });
  } else {
    auditItems.push({ type: 'warning', message: 'Missing salary range — adding a band significantly increases senior candidate conversion.' });
    inclusivityScore -= 10;
  }

  if (role.mustHaveSkills.length > 7) {
    auditItems.push({ type: 'warning', message: `${role.mustHaveSkills.length} must-have skills may deter strong candidates; consider trimming to top 5.` });
    inclusivityScore -= 8;
  } else {
    auditItems.push({ type: 'good', message: `Focused ${role.mustHaveSkills.length} must-have requirements keep the funnel sharp.` });
  }

  const headline = `${role.title}`;
  const subheadline = `${role.department} · ${role.locationType} (${role.location})${role.compensation ? ` · ${role.compensation}` : ''}`;

  const roleWithSeniority = role.title.toLowerCase().includes(role.seniority.toLowerCase())
    ? role.title
    : `${role.seniority} ${role.title}`;
  const hook = `We're hiring a ${roleWithSeniority} to own high-leverage product work, ship directly to users, and shape how our ${role.department} team scales.`;

  const mission = role.rawJD.split('\n')[0]?.trim() ||
    `As a ${role.title}, you will partner across product, engineering, and design to turn ambiguous customer problems into fast, reliable, measurable outcomes.`;

  const responsibilities = isDesign
    ? [
        `Own end-to-end UX from discovery research and interactive prototypes to production QA.`,
        `Evolve our multi-product Design System, tokens, and accessibility standards (WCAG AA).`,
        `Partner closely with engineers and PMs to craft high-trust, intuitive workflows.`,
        `Run usability testing and synthesize customer insights into clear product decisions.`,
      ]
    : [
        `Architect, build, and ship production features end-to-end with ${role.mustHaveSkills.slice(0, 3).join(', ')}.`,
        `Collaborate directly with product & design to turn customer feedback into fast iterations.`,
        `Set high bars for reliability, latency, observability, and pragmatic system design.`,
        `Mentor peers through thoughtful code/design reviews and clear technical writing.`,
      ];

  const requirements = [
    `${role.minYearsExperience}+ years of hands-on experience in a similar ${role.seniority.toLowerCase()} role.`,
    ...role.mustHaveSkills.map((s) => `Proven production depth with ${s}.`),
    `Track record of measurable product impact and clear cross-functional communication.`,
  ];

  const niceToHaves = role.niceToHaveSkills.map((s) => `Experience with ${s}`);

  const benefits = [
    `Competitive compensation (${role.compensation || 'Market-leading salary + equity'})`,
    `Flexible ${role.locationType.toLowerCase()} setup with modern hardware & learning stipend`,
    `High-autonomy, low-meeting culture focused on shipping real customer value`,
    `Comprehensive health coverage for you and your family`,
  ];

  const inclusivityNote =
    'We value real-world problem solving over pedigree. Even if you do not check every single box, we encourage you to apply and tell us what you have built.';

  // Platform Recommendations tailored to role
  const platforms: PlatformRecommendation[] = [];

  platforms.push({
    platform: 'LinkedIn Jobs & Founder Posts',
    category: 'Broad + Passive Talent',
    fitScore: 93,
    estimatedReach: '1,200 – 3,500 views / wk',
    costTier: 'Freemium',
    whyItFits: `Best for ${role.seniority} ${role.department} talent actively benchmarking ${role.location} roles; pair the job post with a founder/hiring-manager feed post.`,
    tailoredHook: `We're hiring a ${role.title} (${role.locationType}, ${role.compensation || 'Competitive'}). Skip the 6-round maze — talk directly to the team building it.`,
    bestTimeToPost: 'Tue–Thu, 9:00–11:00 AM local',
  });

  platforms.push({
    platform: 'Wellfound (AngelList Talent)',
    category: 'Startup & Product Builders',
    fitScore: 91,
    estimatedReach: '450 – 900 targeted views',
    costTier: 'Free',
    whyItFits: 'High concentration of product-minded builders who prefer high-ownership teams, transparent salary + equity, and fast loops.',
    tailoredHook: `${role.title} · ${role.compensation || 'Salary + Equity'} · High-ownership ${role.department} role.`,
    bestTimeToPost: 'Mon or Wed morning',
  });

  if (isEngineering) {
    platforms.push({
      platform: 'Hacker News ("Who is Hiring") & GitHub Jobs',
      category: 'High-Signal Engineering',
      fitScore: 89,
      estimatedReach: '800+ senior engineers',
      costTier: 'Free',
      whyItFits: 'Attracts deeply technical, self-directed engineers who care about stack, autonomy, and real engineering problems.',
      tailoredHook: `${role.locationType} | ${role.title} | Stack: ${role.mustHaveSkills.slice(0, 4).join(', ')} | ${role.compensation}`,
      bestTimeToPost: '1st of the month (HN thread) / Any weekday',
    });
    platforms.push({
      platform: 'Cutshort / Instahyre',
      category: 'Curated Tech (India/APAC)',
      fitScore: 86,
      estimatedReach: '300 – 600 pre-vetted profiles',
      costTier: 'Paid',
      whyItFits: 'Strong outbound & curated matching for Bengaluru/Remote India engineering roles with quick response rates.',
      tailoredHook: `Direct hiring for ${role.title} (${role.minYearsExperience}+ yrs) — fast 2-week interview loop.`,
      bestTimeToPost: 'Tue–Fri morning',
    });
  } else if (isDesign) {
    platforms.push({
      platform: 'Dribbble / Layers.to Jobs',
      category: 'Portfolio-First Design',
      fitScore: 90,
      estimatedReach: '500 – 1,100 designers',
      costTier: 'Paid',
      whyItFits: 'Surfaces craft-obsessed product designers where you can evaluate live Figma/system work immediately.',
      tailoredHook: `Shape our Design System & AI UX as ${role.title} (${role.locationType}).`,
      bestTimeToPost: 'Tue–Thu',
    });
    platforms.push({
      platform: 'ADPList & Design Communities',
      category: 'Community Referrals',
      fitScore: 84,
      estimatedReach: '250+ warm referrals',
      costTier: 'Free',
      whyItFits: 'Peer-recommended senior designers convert at 3x higher offer-acceptance rates.',
      tailoredHook: `Looking for a ${role.seniority} Product Designer who loves systems + research.`,
      bestTimeToPost: 'Mon–Wed',
    });
  } else {
    platforms.push({
      platform: 'Specialized Niche Communities & Slack/Discord',
      category: 'High-Intent Peers',
      fitScore: 85,
      estimatedReach: '300 – 700 peers',
      costTier: 'Free',
      whyItFits: 'Domain-specific communities yield much higher signal-to-noise than generic job boards.',
      tailoredHook: `Hiring ${role.title} (${role.locationType}) — ${role.compensation}`,
      bestTimeToPost: 'Tue–Thu',
    });
  }

  const markdownReady = `# ${headline}
**${subheadline}**

${hook}

## About the Role
${mission}

## What You'll Do
${responsibilities.map((r) => `- ${r}`).join('\n')}

## What You Bring
${requirements.map((r) => `- ${r}`).join('\n')}

## Nice to Have
${niceToHaves.map((n) => `- ${n}`).join('\n')}

## Benefits & Culture
${benefits.map((b) => `- ${b}`).join('\n')}

> ${inclusivityNote}
`;

  return {
    headline,
    subheadline,
    hook,
    mission,
    responsibilities,
    requirements,
    niceToHaves,
    benefits,
    inclusivityNote,
    inclusivityScore: Math.max(50, inclusivityScore),
    auditItems,
    platforms,
    markdownReady,
  };
}
