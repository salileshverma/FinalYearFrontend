import React, { useState } from 'react';
import { HazardService } from '../services/api';
import { PredictRunResponse } from '../types';

import { 
  Activity, Cpu, BrainCircuit, Play, Zap, FileJson, 
  BarChart4 
} from 'lucide-react';

import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Cell 
} from 'recharts';

const PredictForm: React.FC = () => {

  const [fusedDataStr, setFusedDataStr] = useState('{\n  "temperature": 32,\n  "humidity": 85,\n  "water_level": 12.5,\n  "pressure": 1005,\n  "vibration": 4.2\n}');
  
  const [result, setResult] = useState<PredictRunResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let fused_data;
      try {
        fused_data = JSON.parse(fusedDataStr);
      } catch {
        throw new Error('Invalid JSON format for Fused Data');
      }

      const response = await HazardService.runPrediction({ fused_data });
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score > 0.8) return 'text-emerald-400';
    if (score > 0.5) return 'text-yellow-400';
    return 'text-slate-400';
  };

  const getConfidenceBarColor = (score: number) => {
    if (score > 0.8) return 'bg-emerald-500';
    if (score > 0.5) return 'bg-yellow-500';
    return 'bg-slate-500';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-8 border-b border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 flex items-center gap-3">
            <BrainCircuit className="text-purple-500" /> ML Predictor
          </h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Submit fused sensor data vectors to determine hazard probabilities using our ML model.
          </p>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* INPUT PANEL */}
          <div className="space-y-6">

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <FileJson size={18} className="text-slate-400" /> Input Vector
                </h3>
                <span className="text-xs text-slate-500 font-mono">JSON Format</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                <textarea
                  value={fusedDataStr}
                  onChange={(e) => setFusedDataStr(e.target.value)}
                  rows={12}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-sm font-mono text-purple-200 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none shadow-inner resize-none"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full group bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 rounded-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 relative"
                >
                  {loading ? (
                    <Cpu className="animate-spin" size={18} />
                  ) : (
                    <Play size={18} fill="currentColor" />
                  )}
                  {loading ? 'Processing Tensors...' : 'Run Prediction Model'}
                </button>

                {error && (
                  <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-lg text-xs text-red-400 font-mono flex items-center gap-2">
                    <Zap size={14} /> Error: {error}
                  </div>
                )}
              </form>
            </div>


            {/* MODEL SPECS */}
            <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5">
              <h4 className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-3">
                Model Specifications
              </h4>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800/50">
                  <span className="text-slate-500">Architecture</span>
                  <span className="text-slate-300 font-mono">ResNet-Hazard-V3</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800/50">
                  <span className="text-slate-500">Latency</span>
                  <span className="text-slate-300 font-mono">~150ms</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800/50">
                  <span className="text-slate-500">Last Trained</span>
                  <span className="text-slate-300 font-mono">2h ago</span>
                </div>
                <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800/50">
                  <span className="text-slate-500">Accuracy</span>
                  <span className="text-emerald-400 font-mono">99.4%</span>
                </div>
              </div>
            </div>

          </div>

          {/* OUTPUT PANEL */}
          <div className="relative flex flex-col">
            <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent rounded-xl pointer-events-none"></div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">

              {/* Terminal header */}
              <div className="bg-slate-950 border-b border-slate-800 p-3 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
                </div>
                <span className="text-xs font-mono text-slate-500 ml-4">output_console.log</span>
              </div>

              <div className="p-8 flex-1">
                {!result ? (
                  <div className="flex flex-col h-full items-center justify-center text-slate-600 opacity-50">
                    <Cpu size={48} className="mb-4 text-slate-700" />
                    <p className="text-sm font-mono">Awaiting inference request...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    
                    {/* ID + Model */}
                    <div className="flex justify-between">
                      <div>
                        <p className="text-slate-500 text-xs mb-1 font-mono">PREDICTION_ID</p>
                        <p className="text-white font-mono">{result.prediction.prediction_id}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-500 text-xs font-mono mb-1">MODEL_VERSION</p>
                        <p className="text-purple-400 font-mono">{result.model_version}</p>
                      </div>
                    </div>

                    {/* Hazard + Confidence */}
                    <div className="py-6 border-y border-slate-800/50 grid grid-cols-2 gap-8">

                      <div>
                        <p className="text-slate-500 text-xs uppercase mb-2">Primary Hazard Class</p>
                        <div className="text-3xl font-bold text-white capitalize flex items-center gap-2">
                          {result.prediction.hazard_type}
                        </div>
                      </div>

                      <div>
                        <p className="text-slate-500 text-xs uppercase mb-2">Confidence Score</p>
                        <div className={`text-3xl font-bold font-mono ${getConfidenceColor(result.prediction.confidence_score)}`}>
                          {(result.prediction.confidence_score * 100).toFixed(2)}%
                        </div>

                        <div className="w-full h-1.5 bg-slate-800 mt-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${getConfidenceBarColor(result.prediction.confidence_score)}`}
                            style={{ width: `${result.prediction.confidence_score * 100}%` }}
                          />
                        </div>
                      </div>

                    </div>

                    {/* XAI — Feature Importance */}
                    <div>
                      <h4 className="text-slate-300 font-semibold text-sm mb-2 flex items-center gap-2">
                        <BarChart4 size={16} className="text-purple-400" /> Feature Influence (XAI)
                      </h4>

                      <div className="h-40 bg-slate-950/50 rounded-lg border border-slate-800/50 p-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={result.feature_importance} layout="vertical">
                            <XAxis type="number" hide />
                            <YAxis dataKey="feature" type="category" width={80} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                            <Tooltip contentStyle={{ background: '#0f172a', borderColor: '#334155', borderRadius: '4px', fontSize: '12px' }} />
                            <Bar dataKey="importance" barSize={12} radius={[0, 4, 4, 0]}>
                              {result.feature_importance?.map((entry, idx) => (
                                <Cell key={idx} fill={idx === 0 ? '#a855f7' : '#64748b'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Location + Status */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/50">
                        <p className="text-slate-500 text-xs mb-1">Detected Location</p>
                        <p className="text-white">{result.prediction.location}</p>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/50">
                        <p className="text-slate-500 text-xs mb-1">Status Classification</p>
                        <p className="text-white">{result.prediction.status}</p>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50 text-xs font-mono text-slate-400">
                      <div className="flex justify-between">
                        <span>Inference Time</span>
                        <span className="text-white">{result.processing_time_ms}ms</span>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              <div className="bg-slate-950/50 p-2 text-center text-[10px] text-slate-600 border-t border-slate-800">
                System Ready • GPU Accelerated • Secure Enclave
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default PredictForm;
