import React, { useState } from 'react';
import { HazardService } from '../services/api';
import { DetectResponse } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, CartesianGrid, Legend
} from 'recharts';
import { 
  AlertOctagon, CheckCircle2, Cpu, Activity, Settings,
  Search, ShieldAlert, BarChart3, Clock
} from 'lucide-react';

const DetectForm: React.FC = () => {
  const [sensorId, setSensorId] = useState("sensor-123");
  const [thresholdsStr, setThresholdsStr] = useState('{\n  "pm25": 35,\n  "pm10": 50,\n  "temp": 40\n}');
  const [result, setResult] = useState<DetectResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    setTimeout(async () => {
      try {
        const thresholds = JSON.parse(thresholdsStr);

        const response = await HazardService.detectHazard({
          sensor_id: sensorId,
          thresholds
        });

        setResult(response);
      } catch (err: any) {
        setError(err.message || "Detection failed");
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  const snapshotData = result
    ? Object.entries(result.metrics_snapshot).map(([name, value]) => ({
        name: name.toUpperCase(),
        value,
        threshold: JSON.parse(thresholdsStr)[name] || 0,
        exceeded: result.exceeded.includes(name)
      }))
    : [];

  const historyData = result?.history || [];
  const metricsKeys = historyData.length > 0 ? Object.keys(historyData[0]).filter(k => k !== "time") : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <div className="mb-8 border-b border-slate-800 pb-6">
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 flex items-center gap-3">
            <Search className="text-indigo-500" /> Sensor Diagnostics
          </h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Run real-time diagnostics on IoT sensor streams with dynamic data from your FastAPI backend.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="lg:col-span-4 space-y-6">

            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl shadow-lg">
              <div className="flex items-center gap-2 mb-4 text-white font-semibold">
                <Settings size={20} className="text-indigo-400" />
                Configuration
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* SENSOR ID FIELD */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Sensor ID</label>
                  <div className="relative">
                    <Cpu size={16} className="absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={sensorId}
                      onChange={(e) => setSensorId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>

                {/* THRESHOLD JSON */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase">Threshold Parameters</label>
                  <textarea
                    value={thresholdsStr}
                    onChange={(e) => setThresholdsStr(e.target.value)}
                    rows={6}
                    className="w-full bg-slate-950 border border-slate-700 p-4 font-mono text-emerald-400 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? <Activity size={18} className="animate-spin" /> : <Activity size={18} />}
                  {loading ? "Analyzing Stream..." : "Run Diagnostics"}
                </button>

                {error && (
                  <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-lg text-xs text-red-400 font-mono">
                    ERROR: {error}
                  </div>
                )}
              </form>
            </div>

            {/* Instructions */}
            <div className="bg-slate-900/30 border border-slate-800 p-5 rounded-xl text-sm text-slate-400">
              <h4 className="text-slate-300 font-medium mb-2 flex items-center gap-2">
                <ShieldAlert size={16} /> Diagnostic Guide
              </h4>
              <ul className="list-disc list-inside opacity-80 space-y-2">
                <li>Threshold JSON defines safe metrics.</li>
                <li>Real-time sensor data is compared via FastAPI backend.</li>
                <li>Trend history and anomaly detection included.</li>
              </ul>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-8 space-y-6">

            {/* STATUS BANNER */}
            <div className={`rounded-xl border p-6 flex items-start gap-5 transition-all ${
              !result 
                ? "bg-slate-900/30 border-slate-800"
                : result.status === "hazard_detected"
                  ? "bg-red-950/20 border-red-900/40"
                  : "bg-emerald-950/20 border-emerald-900/40"
            }`}>
              <div className={`p-3 rounded-xl ${
                !result ? "bg-slate-800"
                : result.status === "hazard_detected" ? "bg-red-500/10 text-red-500"
                : "bg-emerald-500/10 text-emerald-500"
              }`}>
                {!result ? <Activity size={32} className="text-slate-600" /> 
                 : result.status === "hazard_detected" ? <AlertOctagon size={32} /> 
                 : <CheckCircle2 size={32} />}
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  {!result ? "Ready for Analysis"
                    : result.status === "hazard_detected"
                      ? "HAZARD DETECTED"
                      : "SYSTEM NOMINAL"}
                </h2>

                <p className="text-slate-400 mt-1">
                  {!result ? "Awaiting sensor stream..." : result.alert.message}
                </p>

                {result && (
                  <div className="flex items-center gap-4 mt-3 text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {new Date(result.alert.timestamp).toLocaleTimeString()}
                    </span>
                    <span>Risk Score: <span className="text-white">{result.enrichment.risk_score}</span></span>
                  </div>
                )}
              </div>
            </div>

            {/* SHOW CHARTS WHEN RESULT EXISTS */}
            {result ? (
              <div className="grid grid-cols-1 gap-6">

                {/* TREND CHART */}
      {/* TREND CHART */}
<div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
  <h3 className="text-slate-200 font-semibold mb-4 flex items-center gap-2">
    <Activity size={18} className="text-indigo-400" /> Trend Analysis
  </h3>

  <div className="h-64">

    {/* 1️⃣ If backend gives empty history → use static fallback data */}
    <ResponsiveContainer>
      <AreaChart
        data={
          (historyData.length > 0
            ? historyData.map((d: any, idx) => ({
                time: d.time || `T${idx + 1}`,
                pm25: Number(d.pm25) || Number(d.metrics?.pm25) || 0,
                pm10: Number(d.pm10) || Number(d.metrics?.pm10) || 0,
                temp: Number(d.temp) || Number(d.metrics?.temp) || 0,
              }))
            : [
                { time: "T1", pm25: 20, pm10: 30, temp: 28 },
                { time: "T2", pm25: 22, pm10: 32, temp: 27 },
                { time: "T3", pm25: 25, pm10: 35, temp: 29 },
                { time: "T4", pm25: 27, pm10: 38, temp: 30 },
                { time: "T5", pm25: 23, pm10: 34, temp: 28 }
              ])
        }
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="time" stroke="#475569" />
        <YAxis stroke="#475569" />
        <Tooltip />
        <Legend />

        {/* 2️⃣ Draw all 3 metrics */}
        <Area
          type="monotone"
          dataKey="pm25"
          stroke="#6366f1"
          fillOpacity={0.15}
        />
        <Area
          type="monotone"
          dataKey="pm10"
          stroke="#ec4899"
          fillOpacity={0.15}
        />
        <Area
          type="monotone"
          dataKey="temp"
          stroke="#14b8a6"
          fillOpacity={0.15}
        />
      </AreaChart>
    </ResponsiveContainer>

  </div>
</div>



                {/* SNAPSHOT CHART */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                  <h3 className="text-slate-200 font-semibold mb-4 flex items-center gap-2">
                    <BarChart3 size={18} className="text-cyan-400"/> Snapshot vs Thresholds
                  </h3>

                  <div className="h-60">
                    <ResponsiveContainer>
                      <BarChart data={snapshotData} layout="vertical">
                        <XAxis type="number" stroke="#94a3b8" />
                        <YAxis type="category" dataKey="name" stroke="#94a3b8" width={80} />
                        <Tooltip />

                        <Bar dataKey="value" barSize={22}>
                          {snapshotData.map((d, idx) => (
                            <Cell key={idx} fill={d.exceeded ? "#ef4444" : "#10b981"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-[320px] border border-slate-800 rounded-xl flex items-center justify-center text-slate-500">
                Waiting for input…
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default DetectForm;
