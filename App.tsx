import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  EEGDataPoint, 
  UIConfig, 
  CognitiveLoadLevel, 
  GeminiAnalysisResult 
} from './types';
import { 
  MAX_DATA_POINTS, 
  SIMULATION_INTERVAL_MS, 
  ANALYSIS_INTERVAL_MS, 
  DEFAULT_UI_CONFIG 
} from './constants';
import { analyzeEEGData } from './services/geminiService';
import EEGChart from './components/EEGChart';
import GlassCard from './components/GlassCard';

const App: React.FC = () => {
  // --- State ---
  const [eegData, setEegData] = useState<EEGDataPoint[]>([]);
  const [stressLevel, setStressLevel] = useState<number>(30); // 0 to 100
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  // Gemini Data
  const [analysisResult, setAnalysisResult] = useState<GeminiAnalysisResult | null>(null);
  
  // UI State (Adaptive)
  const [uiConfig, setUiConfig] = useState<UIConfig>(DEFAULT_UI_CONFIG);

  // Refs for data persistence across closures
  const eegDataRef = useRef<EEGDataPoint[]>([]);
  const stressLevelRef = useRef<number>(30);

  // --- Effects ---

  // 1. Update refs when state changes (to avoid closure staleness in simulation loop)
  useEffect(() => {
    stressLevelRef.current = stressLevel;
  }, [stressLevel]);

  useEffect(() => {
    eegDataRef.current = eegData;
  }, [eegData]);

  // 2. Data Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const currentStress = stressLevelRef.current;
      const time = Date.now();

      // Simulation Logic based on Stress Level
      // Low Stress = High Alpha, High Theta
      // High Stress = High Beta, Low Alpha
      
      const stressFactor = currentStress / 100;
      
      // Random variation helper
      const noise = (mag: number) => (Math.random() - 0.5) * mag;

      const alpha = Math.max(0, (50 * (1 - stressFactor)) + noise(10)); // Drops with stress
      const beta = Math.max(0, (10 + (60 * stressFactor)) + noise(15)); // Rises with stress
      const theta = Math.max(0, (30 * (1 - stressFactor * 0.8)) + noise(8)); // Drops with stress
      const delta = Math.max(0, 10 + noise(5)); // Relatively constant

      const newDataPoint: EEGDataPoint = {
        timestamp: time,
        alpha,
        beta,
        theta,
        delta,
      };

      setEegData(prev => {
        const updated = [...prev, newDataPoint];
        if (updated.length > MAX_DATA_POINTS) {
          return updated.slice(updated.length - MAX_DATA_POINTS);
        }
        return updated;
      });

    }, SIMULATION_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  // 3. Gemini Analysis Loop (Adaptive UI Trigger)
  useEffect(() => {
    const runAnalysis = async () => {
      if (eegDataRef.current.length < 10) return; // Wait for buffer fill
      
      setIsAnalyzing(true);
      const snapshot = [...eegDataRef.current]; // Copy current buffer
      
      const result = await analyzeEEGData(snapshot, stressLevelRef.current);
      
      setAnalysisResult(result);
      
      // Apply Adaptive UI changes based on result
      applyAdaptiveUI(result);
      
      setIsAnalyzing(false);
    };

    const interval = setInterval(runAnalysis, ANALYSIS_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // --- Helpers ---

  const applyAdaptiveUI = (result: GeminiAnalysisResult) => {
    const { themeMode, primaryColorHex } = result.suggestedUI;
    
    let newConfig: UIConfig = { ...uiConfig };
    
    if (themeMode === 'calm') {
      // High Load -> Simplify UI, Darker background, Larger text
      newConfig = {
        backgroundColor: '#020617', // Very dark slate
        accentColor: '#4ade80', // Soothing Green
        textColor: '#e2e8f0',
        fontSizeScale: 1.2, // Easier to read
        paddingScale: 1.3, // More whitespace
        blurStrength: 'backdrop-blur-sm', // Reduce visual noise
      };
    } else if (themeMode === 'alert') {
      // Low Load -> Stimulate
      newConfig = {
        backgroundColor: '#1e1b4b', // Deep Indigo
        accentColor: '#f472b6', // Vibrant Pink
        textColor: '#fff',
        fontSizeScale: 1.0,
        paddingScale: 1.0,
        blurStrength: 'backdrop-blur-xl',
      };
    } else {
      // Focus (Medium)
      newConfig = DEFAULT_UI_CONFIG;
    }

    // Override with Gemini specific color suggestion if reasonable
    if (primaryColorHex) {
      newConfig.accentColor = primaryColorHex;
    }

    setUiConfig(newConfig);
  };

  // --- Render Styles ---
  
  const containerStyle = {
    backgroundColor: uiConfig.backgroundColor,
    color: uiConfig.textColor,
  };

  const adaptiveTextStyle = {
    fontSize: `${1 * uiConfig.fontSizeScale}rem`,
  };

  const getLoadColor = (load: CognitiveLoadLevel | undefined) => {
    if (!load) return 'text-gray-400';
    switch (load) {
      case CognitiveLoadLevel.HIGH: return 'text-red-400';
      case CognitiveLoadLevel.MEDIUM: return 'text-yellow-400';
      case CognitiveLoadLevel.LOW: return 'text-green-400';
    }
  };

  return (
    <div 
      style={containerStyle} 
      className="min-h-screen w-full transition-colors duration-1000 ease-in-out p-4 md:p-8 flex flex-col gap-6"
    >
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            Neuro-Flow AI
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Real-time Biometric Cognition Interface
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isAnalyzing ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`} />
          <span className="text-xs uppercase tracking-wider opacity-70">
            {isAnalyzing ? 'Gemini Analyzing...' : 'System Active'}
          </span>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Left Column: Visualization */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <GlassCard className="flex-1 min-h-[400px] flex flex-col relative" uiConfig={uiConfig}>
            <div className="absolute top-4 left-6 z-10">
              <h2 className="text-lg font-semibold opacity-90">EEG Stream</h2>
              <div className="flex gap-4 mt-2 text-xs opacity-70">
                <span className="text-purple-400">● Alpha</span>
                <span style={{ color: uiConfig.accentColor }}>● Beta</span>
                <span className="text-teal-400">● Theta</span>
              </div>
            </div>
            
            <div className="flex-1 mt-8">
              <EEGChart data={eegData} accentColor={uiConfig.accentColor} />
            </div>
          </GlassCard>

          {/* Controls */}
          <GlassCard className="h-auto" uiConfig={uiConfig}>
             <h3 className="text-sm uppercase tracking-wider mb-4 opacity-60">Simulation Control</h3>
             <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span>Relaxed State</span>
                  <span className="font-mono text-xs opacity-80">Stress Level: {stressLevel}%</span>
                  <span>High Stress</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={stressLevel} 
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white hover:bg-white/20 transition-all"
                />
             </div>
          </GlassCard>
        </div>

        {/* Right Column: AI Insights */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <GlassCard className="flex-1 flex flex-col" uiConfig={uiConfig}>
            <div className="border-b border-white/10 pb-4 mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Gemini Analyzer
              </h2>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-6" style={adaptiveTextStyle}>
              
              {/* Cognitive Load Status */}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-50 mb-1">Cognitive Load</p>
                <div className={`text-3xl font-bold ${getLoadColor(analysisResult?.cognitiveLoad)} transition-colors duration-500`}>
                  {analysisResult?.cognitiveLoad || 'CALIBRATING...'}
                </div>
              </div>

              {/* AI Reasoning */}
              <div className="bg-white/5 p-4 rounded-lg border-l-2" style={{ borderColor: uiConfig.accentColor }}>
                <p className="text-xs uppercase tracking-widest opacity-50 mb-2">Analysis</p>
                <p className="opacity-90 leading-relaxed transition-all">
                  {analysisResult?.reasoning || "Gathering simulated biometric data for initial assessment..."}
                </p>
              </div>

              {/* Adaptive UI Status */}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-50 mb-2">Adaptive UI Response</p>
                <div className="grid grid-cols-2 gap-2 text-xs opacity-70">
                  <div className="bg-black/20 p-2 rounded">
                    Theme: {analysisResult?.suggestedUI.themeMode.toUpperCase() || 'DEFAULT'}
                  </div>
                  <div className="bg-black/20 p-2 rounded flex items-center gap-2">
                    Color: 
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: uiConfig.accentColor }} 
                    />
                  </div>
                </div>
              </div>

            </div>
          </GlassCard>
        </div>

      </main>
    </div>
  );
};

export default App;
