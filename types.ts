export enum StockStatus {
  WATCHLIST = 'WATCHLIST',
  OWNED = 'OWNED',
  ARCHIVED = 'ARCHIVED',
}

export type ImpactLevel = 'HIGH' | 'MEDIUM' | 'LOW';
export type ImpactDirection = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';

export interface TriggerEvent {
  id: string;
  date: string; // ISO Date string YYYY-MM-DD
  description: string;
  impactLevel: ImpactLevel;
  impactDirection: ImpactDirection;
  probability: number; // 0-100
  expectedChange: string; // e.g. "+5%"
}

export interface AnalysisData {
  summary: string;
  score: number; // 0-100
  upsidePotential: string; // e.g. "18.5%"
  fairValue: string;
  stopLoss: string;
  entryPoint: string;
  sector: string;
}

export interface Stock {
  id: string;
  symbol: string; // e.g. "SIE.DE"
  name: string;
  currentPrice: number;
  lastUpdated: string;
  status: StockStatus;
  analysis: AnalysisData;
  triggers: TriggerEvent[];
  chartData?: { date: string; price: number }[]; // Simplified historical data
}

// Structured format expected from AI Paste
export interface AIParsedResponse {
  symbol: string;
  name: string;
  analysis: AnalysisData;
  triggers: TriggerEvent[];
}
