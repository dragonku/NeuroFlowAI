import { UIConfig } from './types';

export const MAX_DATA_POINTS = 50;
export const SIMULATION_INTERVAL_MS = 100;
export const ANALYSIS_INTERVAL_MS = 5000;

export const DEFAULT_UI_CONFIG: UIConfig = {
  backgroundColor: '#0f172a', // slate-900
  accentColor: '#38bdf8', // sky-400
  textColor: '#f8fafc', // slate-50
  fontSizeScale: 1.0,
  paddingScale: 1.0,
  blurStrength: 'backdrop-blur-xl',
};

// Mappings for simulated generation
// Stress 0-100
export const WAVE_RANGES = {
  alpha: { min: 10, max: 50 },
  beta: { min: 10, max: 40 },
  theta: { min: 5, max: 30 },
  delta: { min: 0, max: 20 },
};
