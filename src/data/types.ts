export type Lang = 'fr' | 'en';
export type Theme = 'ballet' | 'burgundy' | 'midnight' | 'closing';
export type ViewMode = 'immersive' | 'recruiter';

export type VisitorProfileId = 'recruiter' | 'finance-pro' | 'student' | 'explorer';

export type SectionKey =
  | 'dashboard'
  | 'arcade'
  | 'challenge'
  | 'projects'
  | 'skills'
  | 'lab'
  | 'timeline'
  | 'feedback'
  | 'contact';

export type PassportMilestoneId =
  | 'profile'
  | 'project'
  | 'sandbox'
  | 'skill'
  | 'lab'
  | 'challenge'
  | 'quiz'
  | 'assistant';

export interface BiText {
  fr: string;
  en: string;
}

export interface BiList {
  fr: string[];
  en: string[];
}

export type DomainId =
  | 'actuariat-risques'
  | 'finance-quantitative'
  | 'ingenierie-financiere'
  | 'finance-entreprise'
  | 'controle-interne'
  | 'comptabilite-fiscalite'
  | 'data-analytics';

export interface SkillNode {
  id: string;
  domainId: DomainId;
  name: BiText;
  description: BiText;
  tools: string[];
  projectIds: string[];
  certificationIds: string[];
  proof: BiText;
}

export interface SkillDomain {
  id: DomainId;
  label: BiText;
  shortLabel: BiText;
  accent: string;
  summary: BiText;
}

export interface CaseStudy {
  id: string;
  kind: 'internship' | 'project';
  featured: boolean;
  title: BiText;
  organization: BiText;
  period: BiText;
  year: number;
  location?: BiText;
  domains: DomainId[];
  tools: string[];
  tagline: BiText;
  context: BiText;
  objectives: BiList;
  methodology: BiList;
  dataUsed: BiText;
  modelsAndAnalyses: BiList;
  results: BiText;
  resultsNote: BiText;
  vizType:
    | 'tmsa-pipeline'
    | 'ipo-event'
    | 'montage-structure'
    | 'ocp-diagnostic'
    | 'dri-control'
    | 'stm-accounting'
    | 'entrepreneuriat-bp'
    | 'akdital-ratios';
  skillsDemonstrated: BiList;
  limitsAndPerspectives: BiText;
}

export interface Certification {
  id: string;
  title: BiText;
  issuer: string;
  platform?: string;
  domains: DomainId[];
  summary: BiText;
}

export interface TimelineStep {
  id: string;
  period: BiText;
  year: number;
  category: 'education' | 'internship' | 'distinction' | 'engagement';
  title: BiText;
  organization: BiText;
  location?: BiText;
  description: BiText;
  linkedProjectId?: string;
  highlight?: boolean;
}

export interface VisitorProfileConfig {
  id: VisitorProfileId;
  label: BiText;
  shortLabel: BiText;
  tagline: BiText;
  sectionOrder: SectionKey[];
  recommendedProjects: string[];
  recommendedDomains: DomainId[];
  recommendedChallenge: 'portfolio' | 'crisis' | 'risk' | 'quiz';
  bannerTitle: BiText;
  bannerSubtitle: BiText;
  primaryCta: {
    label: BiText;
    target: string;
  };
}

export interface PassportMilestone {
  id: PassportMilestoneId;
  title: BiText;
  description: BiText;
  targetSection: string;
  actionLabel: BiText;
}
