import React, { useState, useEffect } from "react";
import { Sparkles, Trophy, CheckCircle, Activity, Coffee, Compass, Moon } from "lucide-react";
import { DailyLog, UserProfile } from "../types";

interface HealthInsightsProps {
  log: DailyLog;
  profile: UserProfile;
}

interface InsightResults {
  healthScore: number;
  consistencyScore: number;
  dietScore: number;
  waterScore: number;
  workoutScore: number;
  sleepScore: number;
  suggestions: string[];
}

export default function HealthInsights({ log, profile }: HealthInsightsProps) {
  const [insights, setInsights] = useState<InsightResults | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: log.date, log, profile })
      });
      const data = await response.json();
      if (response.ok) {
        setInsights(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [log]);

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Title block */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal flex items-center justify-center gap-1.5">
          <Sparkles className="w-5 h-5 text-bloom-pink-dark animate-pulse" /> Daily AI Synthesis
        </h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Every night, analyze your metrics to see how today supported your ovarian balance.</p>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-3 bg-white rounded-3xl border border-bloom-purple-light">
          <div className="w-10 h-10 border-4 border-bloom-pink-dark border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-bloom-charcoal/70">Synthesizing hormonal tracking data...</p>
        </div>
      )}

      {!loading && insights && (
        <>
          {/* Main big dial scorecard */}
          <div className="bg-linear-to-br from-bloom-pink-light/40 to-bloom-purple-light/40 p-6 rounded-3xl border border-bloom-pink/20 text-center space-y-4">
            <span className="text-[10px] font-black uppercase text-bloom-pink-dark tracking-widest block">Daily Health Score</span>
            
            <div className="w-32 h-32 rounded-full border-4 border-dashed border-bloom-pink mx-auto flex flex-col justify-center items-center bg-white shadow-md relative">
              <span className="text-4xl font-black text-bloom-charcoal">{insights.healthScore}</span>
              <span className="text-xs font-bold uppercase text-bloom-charcoal/40 tracking-wider">Optimal</span>
            </div>

            <p className="text-xs text-bloom-charcoal/70 max-w-sm mx-auto leading-relaxed">
              Your consistency score today is <span className="font-bold text-bloom-purple-dark">{insights.consistencyScore}%</span>. Perfecting small choices builds cellular health.
            </p>
          </div>

          {/* Breakdown mini scores list */}
          <div className="grid grid-cols-2 gap-3.5">
            {[
              { label: "Diet Score", val: insights.dietScore, icon: "🥗", color: "border-emerald-200 text-emerald-600 bg-emerald-50/40" },
              { label: "Water Score", val: insights.waterScore, icon: "💧", color: "border-blue-200 text-blue-600 bg-blue-50/40" },
              { label: "Workout Score", val: insights.workoutScore, icon: "🏋️‍♀️", color: "border-rose-200 text-rose-600 bg-rose-50/40" },
              { label: "Sleep Score", val: insights.sleepScore, icon: "🌙", color: "border-indigo-200 text-indigo-600 bg-indigo-50/40" }
            ].map((sub, idx) => (
              <div key={idx} className={`p-3.5 rounded-2xl border flex items-center justify-between ${sub.color}`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{sub.icon}</span>
                  <span className="text-xs font-bold text-bloom-charcoal">{sub.label}</span>
                </div>
                <span className="text-sm font-black text-bloom-charcoal">{sub.val}%</span>
              </div>
            ))}
          </div>

          {/* Actionable suggestions */}
          <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
            <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-bloom-pink-dark" />
              <span>Personal Suggestions for Tomorrow</span>
            </h3>

            <div className="space-y-3">
              {insights.suggestions.map((tip, idx) => (
                <div key={idx} className="flex gap-2.5 items-start p-3 bg-bloom-lavender-light/40 border border-bloom-purple-light/50 rounded-2xl">
                  <div className="w-1.5 h-1.5 rounded-full bg-bloom-pink-dark shrink-0 mt-1.5" />
                  <p className="text-xs text-bloom-charcoal/80 leading-relaxed font-medium">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
