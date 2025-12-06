export interface EEGDataPoint {
  timestamp: number;
  alpha: number; // Relaxation (8-12Hz)
  beta: number;  // Active thinking / Stress (12-30Hz)
  theta: number; // Drowsiness / Deep Calm (4-8Hz)
  delta: number; // Sleep (0.5-4Hz)
}

export enum CognitiveLoadLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export interface UIConfig {
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  fontSizeScale: number; // Multiplier, e.g., 1.0, 1.2
  paddingScale: number; // Multiplier, e.g., 1.0, 1.5
  blurStrength: string; // e.g., 'backdrop-blur-md'
}

export interface GeminiAnalysisResult {
  cognitiveLoad: CognitiveLoadLevel;
  reasoning: string;
  suggestedUI: {
    themeMode: 'calm' | 'focus' | 'alert';
    primaryColorHex: string;
  };
}
