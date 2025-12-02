import React, { useState } from 'react';
import { HazardService } from '../services/api';
import { CreateAlertResponse } from '../types';
import { BellPlus, CheckCircle2, XCircle } from 'lucide-react';

const CreateAlertForm: React.FC = () => {
  const [formData, setFormData] = useState({
    prediction_id: 1,
    llm_output_text:
      'System analysis indicates elevated risk levels based on recent inputs.',
    actions: 'Notify residents, Evacuate low-lying areas, Prepare sandbags',
    provenance: 'manual, operator-override',
  });

  const [response, setResponse] = useState<CreateAlertResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const recommended_actions = formData.actions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const provenance_ids = formData.provenance
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await HazardService.createAlert({
        prediction_id: Number(formData.prediction_id),
        llm_output_text: formData.llm_output_text,
        recommended_actions,
        provenance_ids,
      });

      setResponse(res);
    } catch (err: any) {
      setError(err.message || 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* HEADER */}
      <div className="text-center mb-10">
        <h2 className="text-3xl font-extrabold bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent flex justify-center items-center gap-3 drop-shadow-md">
          <BellPlus className="text-yellow-500 animate-pulse" size={28} />
          Manual Alert Creation
        </h2>
        <p className="text-slate-400 text-sm mt-2 tracking-wide">
          Attach an alert to an existing prediction ID with enhanced manual control.
        </p>
      </div>

      {/* CARD */}
      <div className="relative p-[2px] rounded-2xl bg-gradient-to-r from-yellow-700/40 via-yellow-500/10 to-yellow-600/40 shadow-xl">
        <div className="bg-slate-950/80 backdrop-blur-xl border border-slate-800 p-10 rounded-2xl shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Prediction ID */}
            <div className="group">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Prediction ID
              </label>
              <input
                type="number"
                value={formData.prediction_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    prediction_id: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-shadow"
                required
              />
            </div>

            {/* LLM Message */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Alert Message (LLM Generated)
              </label>
              <textarea
                value={formData.llm_output_text}
                onChange={(e) =>
                  setFormData({ ...formData, llm_output_text: e.target.value })
                }
                rows={3}
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-shadow"
                required
              />
            </div>

            {/* Actions */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Recommended Actions{' '}
                <span className="text-slate-500 text-xs">(Comma separated)</span>
              </label>
              <input
                type="text"
                value={formData.actions}
                onChange={(e) =>
                  setFormData({ ...formData, actions: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-shadow"
              />
            </div>

            {/* Provenance */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Provenance IDs{' '}
                <span className="text-slate-500 text-xs">(Comma separated)</span>
              </label>
              <input
                type="text"
                value={formData.provenance}
                onChange={(e) =>
                  setFormData({ ...formData, provenance: e.target.value })
                }
                className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-yellow-500 outline-none transition-shadow"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-black bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-[0_0_20px_rgba(255,255,0,0.4)] disabled:opacity-50"
            >
              {loading ? 'Creating Alert...' : 'Create Alert'}
            </button>
          </form>

          {/* ERROR */}
          {error && (
            <div className="mt-8 p-5 rounded-xl bg-red-900/30 border border-red-600/40 flex gap-3">
              <XCircle className="text-red-400 mt-1" size={22} />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* SUCCESS */}
          {response && (
            <div className="mt-8 p-5 rounded-xl bg-emerald-900/20 border border-emerald-500/40 animate-fade-in">
              <div className="flex items-center gap-3 text-emerald-400 font-semibold mb-2">
                <CheckCircle2 size={22} />
                Alert Created Successfully
              </div>

              <div className="text-slate-300 text-sm pl-8 space-y-1">
                <p>
                  Alert ID:{' '}
                  <span className="font-mono text-white">
                    {response.alert.alert_id}
                  </span>
                </p>
                <p>
                  Prediction:{' '}
                  <span className="font-mono text-white">
                    {response.alert.prediction_id}
                  </span>
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  {response.alert.message}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateAlertForm;
