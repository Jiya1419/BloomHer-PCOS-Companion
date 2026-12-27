import React, { useState, useEffect } from "react";
import { Sparkles, Utensils, Apple, Dumbbell, Flame, CheckCircle, RotateCw, Heart } from "lucide-react";
import { UserProfile } from "../types";

interface Meal {
  name: string;
  desc: string;
  benefit: string;
}

interface DietPlan {
  breakfast: Meal;
  morningSnack: Meal;
  lunch: Meal;
  eveningSnack: Meal;
  dinner: Meal;
  targets: {
    calories: number;
    protein: number;
    fiber: number;
    water: number;
  };
  recommendations: {
    exercise: string;
    sleep: string;
  };
}

interface DietPlannerProps {
  profile: UserProfile;
  onAddMessage: (content: string) => void;
}

export default function DietPlanner({ profile, onAddMessage }: DietPlannerProps) {
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchDietPlan = async (forceRegenerate = false) => {
    setLoading(true);
    try {
      const response = await fetch("/api/generate-diet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate: forceRegenerate, profile })
      });
      const data = await response.json();
      if (response.ok) {
        setDietPlan(data);
      } else {
        console.error("Error loading diet:", data);
      }
    } catch (e) {
      console.error("Error fetching diet:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDietPlan();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Title block */}
      <div className="text-center py-5 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20 relative">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal flex items-center justify-center gap-1.5">
          <Utensils className="w-5 h-5 text-bloom-pink-dark" /> AI Anti-Inflammatory Diet
        </h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Scientifically optimized to reverse insulin resistance and lower androgens.</p>
        
        <button
          onClick={() => fetchDietPlan(true)}
          disabled={loading}
          className="absolute right-4 top-4 p-2 bg-white hover:bg-bloom-lavender-light border border-bloom-purple/40 text-bloom-purple-dark hover:text-bloom-purple-dark rounded-xl shadow-xs transition-transform hover:rotate-180 duration-500 cursor-pointer"
          title="Regenerate meal plan"
        >
          <RotateCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-3 bg-white rounded-3xl border border-bloom-purple-light">
          <div className="w-10 h-10 border-4 border-bloom-pink-dark border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-bloom-charcoal/70">Assembling PCOS therapeutic ingredients...</p>
        </div>
      )}

      {!loading && dietPlan && (
        <>
          {/* Daily nutrition targets */}
          <div className="grid grid-cols-4 gap-2.5">
            <div className="bg-white p-3 rounded-2xl border border-bloom-purple-light text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Calories</span>
              <span className="text-sm font-black text-bloom-charcoal block mt-0.5">{dietPlan.targets.calories} <span className="text-[10px] font-normal text-bloom-charcoal/50">kcal</span></span>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-bloom-purple-light text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Protein</span>
              <span className="text-sm font-black text-bloom-charcoal block mt-0.5">{dietPlan.targets.protein} <span className="text-[10px] font-normal text-bloom-charcoal/50">g</span></span>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-bloom-purple-light text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Fiber</span>
              <span className="text-sm font-black text-bloom-charcoal block mt-0.5">{dietPlan.targets.fiber} <span className="text-[10px] font-normal text-bloom-charcoal/50">g</span></span>
            </div>
            <div className="bg-white p-3 rounded-2xl border border-bloom-purple-light text-center">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Water Goal</span>
              <span className="text-sm font-black text-bloom-charcoal block mt-0.5">{(dietPlan.targets.water / 1000).toFixed(1)} <span className="text-[10px] font-normal text-bloom-charcoal/50">L</span></span>
            </div>
          </div>

          {/* Meals list */}
          <div className="space-y-4">
            {[
              { title: "Breakfast", icon: "🍳", meal: dietPlan.breakfast },
              { title: "Morning Snack", icon: "🍓", meal: dietPlan.morningSnack },
              { title: "Lunch", icon: "🥗", meal: dietPlan.lunch },
              { title: "Evening Snack", icon: "🥜", meal: dietPlan.eveningSnack },
              { title: "Dinner", icon: "🍗", meal: dietPlan.dinner }
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-bloom-purple-light p-5 space-y-2.5 shadow-xs hover:border-bloom-pink/40 transition-colors duration-300">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-wider text-bloom-pink-dark flex items-center gap-1.5">
                    <span className="text-base">{item.icon}</span> {item.title}
                  </span>
                  <span className="text-[10px] font-bold text-bloom-charcoal/40 uppercase bg-bloom-lavender-light px-2.5 py-0.5 rounded-full">
                    Therapeutic
                  </span>
                </div>

                <h4 className="font-serif text-base font-bold text-bloom-charcoal leading-snug">
                  {item.meal.name}
                </h4>

                <p className="text-xs text-bloom-charcoal/70 leading-relaxed">
                  {item.meal.desc}
                </p>

                {item.meal.benefit && (
                  <div className="bg-bloom-pink-light/30 p-3 rounded-xl border border-bloom-pink/10 text-[11px] text-bloom-pink-dark leading-relaxed font-medium">
                    <strong>PCOS Science:</strong> {item.meal.benefit}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Lifestyle recommendations */}
          <div className="bg-linear-to-br from-bloom-purple-light/50 to-bloom-pink-light/50 p-5 rounded-3xl border border-bloom-purple/20 space-y-4">
            <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
              <Dumbbell className="w-5 h-5 text-bloom-purple-dark" />
              <span>Somatic Energy Alignment</span>
            </h3>

            <div className="space-y-3">
              <div className="bg-white/80 p-3.5 rounded-2xl border border-bloom-purple/15 text-xs">
                <span className="block font-bold text-bloom-purple-dark uppercase tracking-wider text-[10px] mb-1">Recommended Movement</span>
                <p className="text-bloom-charcoal/80 leading-relaxed">{dietPlan.recommendations.exercise}</p>
              </div>

              <div className="bg-white/80 p-3.5 rounded-2xl border border-bloom-purple/15 text-xs">
                <span className="block font-bold text-bloom-purple-dark uppercase tracking-wider text-[10px] mb-1">Rest & Cortisol Balance</span>
                <p className="text-bloom-charcoal/80 leading-relaxed">{dietPlan.recommendations.sleep}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
