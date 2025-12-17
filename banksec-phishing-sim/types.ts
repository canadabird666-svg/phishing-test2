export enum ViewState {
  ADMIN = 'ADMIN',
  TRAP = 'TRAP'
}

export interface CampaignConfig {
  targets: string;
  senderDomain: string;
  difficultyLevel: number;
}

export interface SimulationResult {
  triggered: boolean;
  educationalTips: string[];
}