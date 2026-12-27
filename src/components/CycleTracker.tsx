import React, { useState } from "react";
import { DailyLog } from "../types";
import { Sparkles, Calendar, Plus, Smile, Flame, ShieldAlert, Heart, CalendarRange, Clock } from "lucide-react";

interface CycleTrackerProps {
  log: DailyLog;
  onUpdateLog: (data: Partial<DailyLog>) => void;
  predictedCycle: {
    nextPeriodDate?: string;
    ovulationDate?: string;
    fertilityWindowStart?: string;
    fertilityWindowEnd?: string;
    cycleTip?: string;
  };
  onFetchPrediction: (lastPeriodDate: string, cycleLengthDays: number) => void;
}

export default function CycleTracker({ log, onUpdateLog, predictedCycle, onFetchPrediction }: CycleTrackerProps) {
  const [lastPeriodInput, setLastPeriodInput] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [cycleLengthInput, setCycleLengthInput] = useState(30);
  const [loading, setLoading] = useState(false);

  // Symptoms checklist
  const symptomsList = [
    "Cramps", "Bloating", "Acne breakout", "Headache", "Backache", "Insulin Spike", "Fatigue", "Breast tenderness", "Pelvic pressure"
  ];

  const handlePredictClick = async () => {
    setLoading(true);
    try {
      await onFetchPrediction(lastPeriodInput, cycleLengthInput);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSymptomToggle = (symptom: string) => {
    const current = log.symptomsLogged || [];
    const updated = current.includes(symptom)
      ? current.filter(s => s !== symptom)
      : [...current, symptom];
    onUpdateLog({ symptomsLogged: updated });
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Title block */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal">Hormonal Cycle Tracker</h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Understand your cycle phases with clinical-grade AI guidance.</p>
      </div>

      {/* Predict Form card */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
          <CalendarRange className="w-5 h-5 text-bloom-pink-dark" />
          <span>Sync Cycle Predictor</span>
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-bloom-charcoal/60 uppercase tracking-wide mb-1.5">Last Period Start</label>
            <input
              id="cycle-lastPeriodInput"
              type="date"
              value={lastPeriodInput}
              onChange={(e) => setLastPeriodInput(e.target.value)}
              className="w-full px-3 py-2 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-1 focus:ring-bloom-pink text-sm text-bloom-charcoal font-medium"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-bloom-charcoal/60 uppercase tracking-wide mb-1.5">Avg Cycle Length</label>
            <div className="relative">
              <input
                id="cycle-cycleLengthInput"
                type="number"
                min="20"
                max="90"
                value={cycleLengthInput}
                onChange={(e) => setCycleLengthInput(Number(e.target.value))}
                className="w-full px-3 py-2 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-1 focus:ring-bloom-pink text-sm text-bloom-charcoal font-medium"
              />
              <span className="absolute right-3 top-2.5 text-xs text-bloom-charcoal/50">days</span>
            </div>
          </div>
        </div>

        <button
          onClick={handlePredictClick}
          disabled={loading}
          className="w-full py-3 bg-linear-to-r from-bloom-pink-dark to-bloom-purple-dark text-white rounded-xl font-bold text-sm shadow-md hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Predict Cycles with AI
            </>
          )}
        </button>
      </div>

      {/* Prediction results */}
      {predictedCycle.nextPeriodDate && (
        <div className="bg-linear-to-br from-bloom-pink-light/40 to-bloom-purple-light/40 p-5 rounded-3xl border border-bloom-pink/20 space-y-4 animate-fadeIn">
          <h4 className="text-xs font-bold uppercase text-bloom-pink-dark tracking-widest flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> AI Prediction Insights
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/80 p-4 rounded-2xl border border-bloom-pink/30 text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Predicted Period</span>
              <span className="text-base font-black text-bloom-pink-dark block mt-1">
                {new Date(predictedCycle.nextPeriodDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <div className="bg-white/80 p-4 rounded-2xl border border-bloom-purple/30 text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Predicted Ovulation</span>
              <span className="text-base font-black text-bloom-purple-dark block mt-1">
                {new Date(predictedCycle.ovulationDate!).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="bg-white/90 p-4 rounded-2xl border border-bloom-purple/20">
            <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block mb-1">Fertility Window</span>
            <div className="flex items-center gap-2 text-sm text-bloom-charcoal font-semibold">
              <Clock className="w-4 h-4 text-emerald-500" />
              <span>
                {new Date(predictedCycle.fertilityWindowStart!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} to {new Date(predictedCycle.fertilityWindowEnd!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">Active Window</span>
            </div>
          </div>

          {predictedCycle.cycleTip && (
            <div className="bg-bloom-pink-light/50 p-4 rounded-2xl border border-bloom-pink/10 text-xs italic text-bloom-charcoal/80 leading-relaxed">
              <strong>Tip:</strong> {predictedCycle.cycleTip}
            </div>
          )}
        </div>
      )}

      {/* Log Today's Cycle Symptoms form */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-5">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
          <Plus className="w-5 h-5 text-bloom-pink-dark animate-pulse" />
          <span>Log Daily Cycle Details</span>
        </h3>

        {/* Pain level slider */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-semibold text-bloom-charcoal/70 uppercase">Cramps / Pain Level</label>
            <span className="text-xs font-bold text-bloom-pink-dark bg-bloom-pink-light px-2.5 py-0.5 rounded-full">
              {log.painLevel} / 10
            </span>
          </div>
          <input
            id="cycle-painLevel"
            type="range"
            min="0"
            max="10"
            value={log.painLevel}
            onChange={(e) => onUpdateLog({ painLevel: Number(e.target.value) })}
            className="w-full h-1.5 bg-bloom-purple rounded-lg appearance-none cursor-pointer accent-bloom-pink-dark"
          />
        </div>

        {/* Flow & Cravings Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-bloom-charcoal/70 uppercase mb-1.5">Flow Intensity</label>
            <select
              id="cycle-flow"
              value={log.flow || "none"}
              onChange={(e) => onUpdateLog({ flow: e.target.value })}
              className="w-full px-3 py-2 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-1 focus:ring-bloom-pink text-xs text-bloom-charcoal font-medium"
            >
              <option value="none">None / Off Cycle</option>
              <option value="spotting">Spotting 💧</option>
              <option value="light">Light Flow 🩸</option>
              <option value="medium">Medium Flow 🩸🩸</option>
              <option value="heavy">Heavy Flow 🩸🩸🩸</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-bloom-charcoal/70 uppercase mb-1.5">Cravings</label>
            <select
              id="cycle-cravings"
              value={log.cravings || "none"}
              onChange={(e) => onUpdateLog({ cravings: e.target.value })}
              className="w-full px-3 py-2 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-1 focus:ring-bloom-pink text-xs text-bloom-charcoal font-medium"
            >
              <option value="none">None</option>
              <option value="chocolate">Chocolate 🍫</option>
              <option value="sweet">Sweet Stuff 🧁</option>
              <option value="salty">Salty / Savory 🍟</option>
              <option value="carb">Carbohydrates / Bread 🥖</option>
            </select>
          </div>
        </div>

        {/* Symptoms checklist */}
        <div>
          <label className="block text-xs font-semibold text-bloom-charcoal/70 uppercase mb-2">Today's Cycle Symptoms</label>
          <div className="flex flex-wrap gap-2">
            {symptomsList.map(symptom => {
              const checked = (log.symptomsLogged || []).includes(symptom);
              return (
                <button
                  key={symptom}
                  onClick={() => handleSymptomToggle(symptom)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    checked
                      ? "bg-bloom-pink-light border-bloom-pink text-bloom-pink-dark font-semibold"
                      : "bg-white border-bloom-purple text-bloom-charcoal/70 hover:bg-bloom-lavender-light"
                  }`}
                >
                  {symptom}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood select */}
        <div>
          <label className="block text-xs font-semibold text-bloom-charcoal/70 uppercase mb-2">Logged Mood</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { val: "happy", label: "Energetic 🌟" },
              { val: "peaceful", label: "Calm 🧘‍♀️" },
              { val: "neutral", label: "Neutral 🌸" },
              { val: "sad", label: "Low Energy 🥀" },
              { val: "anxious", label: "Anxious ⚡" },
              { val: "bloated", label: "Bloated 🎈" }
            ].map(m => (
              <button
                key={m.val}
                onClick={() => onUpdateLog({ mood: m.val })}
                className={`py-2 px-3 border rounded-xl text-xs font-semibold transition-colors ${
                  log.mood === m.val
                    ? "bg-bloom-purple-light border-bloom-purple-dark text-bloom-purple-dark"
                    : "bg-white border-bloom-purple text-bloom-charcoal/70 hover:bg-bloom-lavender-light"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
