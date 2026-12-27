import React, { useState } from "react";
import { DEMO_PRESETS_FOOD } from "../data";
import { Camera, Sparkles, Plus, AlertCircle, Utensils, Heart, CheckCircle2 } from "lucide-react";
import { DailyLog } from "../types";

interface FoodTrackerProps {
  log: DailyLog;
  onUpdateLog: (data: Partial<DailyLog>) => void;
}

export default function FoodTracker({ log, onUpdateLog }: FoodTrackerProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>("avocado_salad");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  // Handle detection
  const handleDetectFood = async () => {
    setLoading(true);
    setSaved(false);
    try {
      const response = await fetch("/api/detect-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preselectedType: selectedPreset })
      });
      const data = await response.json();
      if (response.ok) {
        setResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLog = () => {
    if (!result) return;
    
    // Add nutrients to current logs
    onUpdateLog({
      caloriesConsumed: log.caloriesConsumed + (result.calories || 0),
      proteinConsumed: log.proteinConsumed + (result.protein || 0),
      carbsConsumed: log.carbsConsumed + (result.carbs || 0),
      fatConsumed: log.fatConsumed + (result.fat || 0),
      foodItems: [...(log.foodItems || []), {
        name: result.foodName,
        calories: result.calories,
        score: result.healthyScore,
        loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]
    });
    setSaved(true);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Title Header */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal flex items-center justify-center gap-1.5">
          <Camera className="w-5 h-5 text-bloom-pink-dark" /> AI Food Lens
        </h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Snap or select food. AI calculates nutrition and PCOS safety scores.</p>
      </div>

      {/* Preset selector */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
          <Utensils className="w-4.5 h-4.5 text-bloom-pink-dark" />
          <span>Select a Meal to Analyze</span>
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {DEMO_PRESETS_FOOD.map(item => (
            <div
              key={item.id}
              onClick={() => {
                setSelectedPreset(item.id);
                setResult(null);
                setSaved(false);
              }}
              className={`p-2.5 rounded-2xl border-2 cursor-pointer transition-all ${
                selectedPreset === item.id
                  ? "border-bloom-pink bg-bloom-pink-light/30"
                  : "border-bloom-purple/30 bg-white hover:bg-bloom-lavender-light"
              }`}
            >
              <div className="h-20 rounded-xl overflow-hidden mb-2 border border-bloom-purple/20">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[11px] font-bold text-bloom-charcoal leading-tight block text-center truncate">
                {item.name}
              </span>
            </div>
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleDetectFood}
          disabled={loading}
          className="w-full py-3.5 bg-linear-to-r from-bloom-pink-dark to-bloom-purple-dark text-white rounded-xl font-bold text-sm shadow-md hover:opacity-95 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Run AI Nutrition Analysis
            </>
          )}
        </button>
      </div>

      {/* Results banner */}
      {result && (
        <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-5 animate-fadeIn">
          {/* Main header block */}
          <div className="flex justify-between items-start gap-3 border-b border-bloom-purple/20 pb-4">
            <div>
              <span className="text-[10px] font-bold text-bloom-pink-dark uppercase tracking-widest block">Detected Plate</span>
              <h4 className="font-serif text-lg font-bold text-bloom-charcoal mt-1 leading-snug">
                {result.foodName}
              </h4>
            </div>

            {/* Score circle */}
            <div className="text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/40 uppercase block mb-1">PCOS Score</span>
              <div className="w-12 h-12 rounded-full bg-bloom-pink-light border border-bloom-pink-dark flex flex-col items-center justify-center font-black text-bloom-pink-dark">
                <span className="text-sm">{result.healthyScore}</span>
                <span className="text-[7px] font-bold uppercase -mt-0.5">/ 10</span>
              </div>
            </div>
          </div>

          {/* Macros grid */}
          <div className="grid grid-cols-4 gap-2 bg-bloom-lavender-light/50 p-3 rounded-2xl border border-bloom-purple/20">
            <div className="text-center p-1.5 bg-white rounded-xl border border-bloom-purple/10">
              <span className="text-[8px] font-bold text-bloom-charcoal/50 uppercase block">Calories</span>
              <span className="text-xs font-extrabold text-bloom-charcoal block mt-0.5">{result.calories} kcal</span>
            </div>
            <div className="text-center p-1.5 bg-white rounded-xl border border-bloom-purple/10">
              <span className="text-[8px] font-bold text-bloom-charcoal/50 uppercase block">Protein</span>
              <span className="text-xs font-extrabold text-bloom-charcoal block mt-0.5">{result.protein} g</span>
            </div>
            <div className="text-center p-1.5 bg-white rounded-xl border border-bloom-purple/10">
              <span className="text-[8px] font-bold text-bloom-charcoal/50 uppercase block">Carbs</span>
              <span className="text-xs font-extrabold text-bloom-charcoal block mt-0.5">{result.carbs} g</span>
            </div>
            <div className="text-center p-1.5 bg-white rounded-xl border border-bloom-purple/10">
              <span className="text-[8px] font-bold text-bloom-charcoal/50 uppercase block">Fats</span>
              <span className="text-xs font-extrabold text-bloom-charcoal block mt-0.5">{result.fat} g</span>
            </div>
          </div>

          {/* AI review text */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase tracking-wider block">Dietitian Feedback</span>
            <p className="text-xs text-bloom-charcoal/80 leading-relaxed bg-bloom-pink-light/30 p-4 rounded-2xl border border-bloom-pink/10 italic">
              {result.pcosReview}
            </p>
          </div>

          {/* Add to log CTA */}
          <button
            onClick={handleSaveToLog}
            disabled={saved}
            className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              saved
                ? "bg-emerald-50 border border-emerald-300 text-emerald-600 cursor-default"
                : "bg-bloom-pink-dark text-white shadow-md hover:bg-opacity-90 active:scale-98"
            }`}
          >
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" /> Logged to Your Day!
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Save and Add to Today's Logs
              </>
            )}
          </button>
        </div>
      )}

      {/* Logged foods directory */}
      {(log.foodItems || []).length > 0 && (
        <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-3">
          <h4 className="text-xs font-bold uppercase text-bloom-charcoal/60 tracking-wider">Logged Meals Today</h4>
          <div className="space-y-2">
            {log.foodItems.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-bloom-lavender-light/40 rounded-xl border border-bloom-purple/10">
                <div>
                  <span className="text-xs font-semibold text-bloom-charcoal block leading-tight">{item.name}</span>
                  <span className="text-[10px] text-bloom-charcoal/50">{item.loggedAt}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-bloom-charcoal/70">{item.calories} kcal</span>
                  <span className="text-[10px] font-bold text-bloom-pink-dark bg-bloom-pink-light px-2 py-0.5 rounded-full">
                    ★ {item.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
