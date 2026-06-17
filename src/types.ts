export interface ResumeAnalysis {
  score: number;
  breakdown: {
    keywordMatch: number;
    experienceRelevance: number;
    projectImpact: number;
    education: number;
    formatting: number;
  };
  feedback: {
    formatting: string[];
    passiveVoice: string[];
    actionVerbs: string[];
    contactInfo: string[];
  };
  missingKeywords: string[];
  bulletAnalysis: {
    original: string;
    critique: string;
    suggestion: string;
  }[];
  actionPlan: string[];
}

export interface JobMatch {
  matchScore: number;
  missingSkills: string[];
  keywordGap: {
    keyword: string;
    expectedCount: number;
    foundCount: number;
  }[];
  bulletTailoringSuggestions: {
    original: string;
    modified: string;
    reason: string;
  }[];
  generalAssessment: string;
}

export interface LinkedInReview {
  profileScore: number;
  impactCritique: string;
  sectionCritique: string;
  rewrittenVersion: string;
}

export interface BulletRewrite {
  original: string;
  rewritten: string;
  explanation: string;
  metricsInjected: boolean;
}

export interface BulletSample {
  id: string;
  category: "Software" | "Data Science & AI" | "Product Management" | "Marketing" | "Finance" | "Consulting" | "Sales" | "Electronics & VLSI";
  actionVerb: string;
  formulaType: "XYZ" | "CAR" | "STAR";
  original: string;
  enhanced: string;
  impactMetrics: string;
}
