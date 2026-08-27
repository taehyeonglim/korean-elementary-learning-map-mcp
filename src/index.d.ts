export type GradeBand = '1-2' | '3-4' | '5-6';
export type LearningDirection = 'prerequisites' | 'unlocks';
export type DependencyStrength = 'hard' | 'soft';

export interface CurriculumSummary {
  id: string;
  subjectKorean: string;
  subject: string;
  standardCount: number;
  gradeBands: GradeBand[];
  domains: string[];
}

export interface StandardSummary {
  key: string;
  code: string;
  subjectKorean: string;
  gradeBand: GradeBand;
  domainKorean: string;
  module?: string | null;
  focus?: string | null;
}

export interface TopicSummary {
  id: string;
  titleKorean: string;
  subjectKorean: string;
  gradeBand: GradeBand;
  domainKorean: string;
  type: string;
  module?: string | null;
}

export interface StandardDetail extends StandardSummary {
  officialText: string | null;
  linkedTopics: Array<{ id: string; titleKorean: string }>;
  [key: string]: unknown;
}

export interface TopicDetail extends TopicSummary {
  description?: string;
  evidence?: string[];
  assessmentPrompt?: string;
  verificationStatus?: string;
  [key: string]: unknown;
}

export interface SearchResult<T> {
  total: number;
  results: T[];
}

export interface LearningMap {
  packageVersion: string;
  manifest: {
    taxonomyVersion: string;
    verificationStatus?: string;
    counts: Record<string, number>;
    [key: string]: unknown;
  };
  listCurricula(): CurriculumSummary[];
  searchStandards(args?: {
    query?: string;
    subject?: string;
    gradeBand?: GradeBand;
    domain?: string;
    limit?: number;
  }): SearchResult<StandardSummary>;
  searchStandardTexts(args: {
    query: string;
    subject?: string;
    gradeBand?: GradeBand;
    limit?: number;
  }): SearchResult<{
    code: string;
    subjectKorean: string;
    gradeBand: GradeBand;
    snippet: string;
  }>;
  getStandard(code: string): StandardDetail | null;
  searchTopics(args?: {
    query?: string;
    subject?: string;
    gradeBand?: GradeBand;
    type?: string;
    standardCode?: string;
    limit?: number;
  }): SearchResult<TopicSummary>;
  getTopic(topicId: string): TopicDetail | null;
  getPrerequisites(
    topicId: string,
    options?: {
      direction?: LearningDirection;
      depth?: 1 | 'all';
      strength?: DependencyStrength;
    }
  ): Record<string, unknown> | null;
  listClusters(args?: {
    clusterId?: string;
    subject?: string;
    gradeBand?: GradeBand;
  }): Record<string, unknown> | null;
  getLearningRoadmap(args: {
    subject: string;
    gradeBand: GradeBand;
    domain?: string;
  }): Record<string, unknown>;
}

export function createLearningMap(options?: { dataDir?: string }): LearningMap;
export const PACKAGE_VERSION: string;
