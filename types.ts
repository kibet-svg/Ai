export enum AppStatus {
  ApiKeyEntry,
  Start,
  Questions,
  Loading,
  Dashboard,
  Error,
}

export interface ConversationEntry {
  question: string;
  answer: string;
}

export interface ProductivityTips {
  goalSetting: string;
  antiProcrastination: string;
  selfSabotage: string;
}

export interface CommunicationStyle {
  style: string;
  blindSpots: string;
  tips: string;
}

export type GrowthChallenge = string[];

export interface SpectrumTrait {
  dimension: 'Introversion' | 'Extraversion' | 'Sensing' | 'Intuition' | 'Thinking' | 'Feeling' | 'Judging' | 'Perceiving';
  score: number; // Percentage from 51-100
}

export interface PersonalitySpectrum {
  ei: SpectrumTrait; // Energy: Introversion vs Extraversion
  sn: SpectrumTrait; // Information: Sensing vs Intuition
  tf: SpectrumTrait; // Decisions: Thinking vs Feeling
  jp: SpectrumTrait; // Lifestyle: Judging vs Perceiving
}

export interface ActionPlan {
  earningStrategy: {
    title: string;
    description: string;
  };
  motivationHook: string;
  thirtyDayPlan: string[];
  socialSkills: {
    areaOfFocus: string;
    practiceTips: string[];
  };
}

export interface PersonalityResult {
  personalityType: string;
  title: string;
  description: string;
  careers: string[];
  sideHustles: string[];
  icon: string;
  productivityTips: ProductivityTips;
  communicationStyle: CommunicationStyle;
  growthChallenge: GrowthChallenge;
  spectrum: PersonalitySpectrum;
  actionPlan: ActionPlan;
}
