// FULLY MERGED DASHBOARD UI (YOUR BEAUTIFUL UI + TIMELINE CHART INTEGRATED)

import React, { useEffect, useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, ScatterChart, Scatter, ZAxis, Legend, LineChart, Line 
} from 'recharts';

import { HazardService } from '../services/api';
import { Prediction, RealtimeResponse } from '../types';

import { 
  RefreshCcw, MapPin, AlertTriangle, ShieldCheck, Activity,
  Wind, Droplets, Flame, Zap, TrendingUp, AlertOctagon
} from 'lucide-react';


// COLOR MAP
const HAZARD_COLORS: Record<string, string> = {
  fire: '#f97316',
  flood: '#3b82f6',
  air_quality: '#a855f7',
  earthquake: '#eab308',
  storm: '#64748b',
};


const Dashboard: React.FC = () => {
  const [data, setData] = useState<RealtimeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [timelineData, setTimelineData] = useState<any[]>([]);


  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await HazardService.getRealtimeAlerts();
      setData(response);
      setLastRefreshed(new Date());

      // Build timeline chart
      const timeline = response.results.map((item: any) => ({
        time: new Date(item.timestamp).toLocaleTimeString(),
        confidence: item.confidence_score * 100,
      }));

      setTimelineData(timeline);

    } catch (err: any) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchData();
  }, []);

  // ---------- Derived Statistics ----------
  const stats = useMemo(() => {
    if (!data) return { total: 0, critical: 0, avgConfidence: 0, topHazard: "None" };

    const total = data.results.length;
    const critical = data.results.filter(
      (r) => (r.latest_alert?.severity === "critical") || r.confidence_score > 0.85
    ).length;

    const avgConfidence = total
      ? (data.results.reduce((acc, cur) => acc + cur.confidence_score, 0) / total) * 100
      : 0;

    const counts: any = {};
    data.results.forEach((r) => {
      counts[r.hazard_type] = (counts[r.hazard_type] || 0) + 1;
    });

    const topHazard = Object.entries(counts).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || "None";

    return { total, critical, avgConfidence: avgConfidence.toFixed(1), topHazard };
  }, [data]);


  // ---------- Bar Chart Data ----------
  const chartData = useMemo(() => {
    if (!data) return [];

    const groups: Record<string, { name: string; count: number; avgConf: number }> = {};

    data.results.forEach((p) => {
      if (!groups[p.hazard_type]) {
        groups[p.hazard_type] = { name: p.hazard_type, count: 0, avgConf: 0 };
      }
      groups[p.hazard_type].count++;
      groups[p.hazard_type].avgConf += p.confidence_score;
    });

    return Object.values(groups).map((g) => ({
      ...g,
      name: g.name.replace("_", " ").toUpperCase(),
      avgConf: Math.round((g.avgConf / g.count) * 100),
      rawType: g.name,
    }));
  }, [data]);


  // ---------- Scatter Data ----------
  const scatterData = useMemo(() => {
    if (!data) return [];

    return data.results.map((p) => ({
      x: p.coordinates?.lat || Math.random() * 100,
      y: p.coordinates?.lng || Math.random() * 100,
      z: p.confidence_score * 100,
      type: p.hazard_type,
      id: p.prediction_id,
      name: p.location,
    }));
  }, [data]);


  // ---------- Icon Resolver ----------
  const getHazardIcon = (type: string) => {
    switch (type) {
      case 'fire': return <Flame size={18} />;
      case 'flood': return <Droplets size={18} />;
      case 'air_quality': return <Wind size={18} />;
      case 'storm': return <Zap size={18} />;
      case 'earthquake': return <Activity size={18} />;
      default: return <AlertTriangle size={18} />;
    }
  };


  // ---------- TOOLTIP COMPONENTS ----------
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg text-xs">
        <p className="font-bold text-white">{label}</p>
        <p className="text-slate-300">Count: <span className="text-white">{payload[0].value}</span></p>
        <p className="text-slate-300">Avg Confidence: <span className="text-emerald-400">{payload[0].payload.avgConf}%</span></p>
      </div>
    );
  };

  const ScatterTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg text-xs">
        <span className="font-bold text-white">{d.type.toUpperCase()}</span>
        <p className="text-slate-400">{d.name}</p>
        <p className="text-emerald-400">{d.z.toFixed(0)}%</p>
      </div>
    );
  };


  // UI STARTS HERE
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">


        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">HazardGuard AI</h1>
            <p className="text-slate-500 text-sm mt-1">
              Updated: {lastRefreshed.toLocaleTimeString()}
            </p>
          </div>

          <button 
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 rounded-lg hover:bg-slate-700 border border-slate-700 text-sm shadow-lg disabled:opacity-50"
          >
            <RefreshCcw size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>


        {/* ERROR */}
        {error && (
          <div className="p-4 rounded-lg bg-red-950/30 border border-red-900/50 text-red-400 flex items-center gap-3">
            <AlertOctagon size={20} /> {error}
          </div>
        )}


        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Hazards" value={stats.total} icon={<Activity />} />
          <StatCard label="Critical Alerts" value={stats.critical} icon={<AlertTriangle />} isWarning />
          <StatCard label="Average Confidence" value={`${stats.avgConfidence}%`} icon={<ShieldCheck />} />
          <StatCard label="Top Hazard" value={stats.topHazard.toUpperCase()} icon={<TrendingUp />} />
        </div>



        {/* TIMELINE CHART (FROM YOUR SECOND CODE) */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
          <h3 className="text-white font-semibold mb-4 text-lg">Alert Confidence Timeline</h3>

          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
              <Line type="monotone" dataKey="confidence" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>



        {/* MAIN VISUALIZATION (YOUR BEAUTIFUL UI) */}
        {data && data.results.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* VOLUME BAR */}
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl">
              <h3 className="text-slate-300 mb-3 flex items-center gap-2"><Activity size={16}/>Hazard Volume</h3>

              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count">
                      {chartData.map((e, i) => (
                        <Cell key={i} fill={HAZARD_COLORS[e.rawType]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>


            {/* SCATTER PLOT */}
            <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 p-5 rounded-xl">
              <h3 className="text-slate-300 mb-3 flex items-center gap-2"><MapPin size={16}/>Regional Spread</h3>

              <div className="h-64">
                <ResponsiveContainer>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="x" hide />
                    <YAxis dataKey="y" hide />
                    <ZAxis dataKey="z" range={[50, 400]} />
                    <Tooltip content={<ScatterTooltip />} />
                    <Legend />

                    {Object.keys(HAZARD_COLORS).map(type => (
                      <Scatter 
                        key={type}
                        name={type.toUpperCase()}
                        data={scatterData.filter(d => d.type === type)}
                        fill={HAZARD_COLORS[type]}
                      />
                    ))}

                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}


        {/* HAZARD CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.results.map((p) => (
            <HazardCard key={p.prediction_id} prediction={p} getIcon={getHazardIcon} />
          ))}
        </div>

      </div>
    </div>
  );
};



// ------------------ SUB COMPONENTS ------------------ //

const StatCard = ({ label, value, icon, isWarning }: any) => (
  <div className={`p-5 rounded-xl border ${isWarning ? "bg-red-900/20 border-red-800" : "bg-slate-900/50 border-slate-800"}`}>
    <div className="flex justify-between mb-2">
      <div className="p-2 bg-slate-800 rounded-lg">{icon}</div>
    </div>
    <div className="text-3xl font-bold text-white">{value}</div>
    <div className="text-slate-400 text-sm">{label}</div>
  </div>
);


const HazardCard = ({ prediction, getIcon }: any) => {
  const color = HAZARD_COLORS[prediction.hazard_type];

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl hover:border-slate-600 p-5 transition shadow-xl">

      <div className="flex justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-950" style={{ color }}>{getIcon(prediction.hazard_type)}</div>
          <div>
            <h3 className="text-white font-bold">{prediction.hazard_type.toUpperCase()}</h3>
            <p className="text-xs text-slate-500">#{prediction.prediction_id}</p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Confidence</p>
          <p className="text-emerald-400 text-xl font-bold">{(prediction.confidence_score * 100).toFixed(0)}%</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 text-sm text-slate-300">
        <MapPin size={14}/> {prediction.location}
      </div>

      {prediction.latest_alert ? (
        <div className="mt-4 bg-slate-950/60 p-3 rounded-lg border border-slate-800">
          <p className="text-xs text-slate-400 uppercase">Latest Intel</p>
          <p className="text-sm text-slate-300 mt-1">{prediction.latest_alert.message}</p>
        </div>
      ) : (
        <div className="mt-4 p-3 text-center bg-slate-800/20 rounded-lg text-slate-500 text-sm italic">
          No Alerts Yet
        </div>
      )}

    </div>
  );
};


export default Dashboard;
