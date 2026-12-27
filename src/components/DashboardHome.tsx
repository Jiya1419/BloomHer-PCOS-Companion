import React from "react";
import { UserProfile, DailyLog } from "../types";
import { MOTIVATIONAL_QUOTES } from "../data";
import { Droplet, Flame, Sparkles, Award, ShieldAlert, Calendar, CheckCircle2, ChevronRight, Trophy } from "lucide-react";

interface DashboardHomeProps {
  profile: UserProfile;
  log: DailyLog;
  onUpdateLog: (data: Partial<DailyLog>) => void;
  predictedCycle: {
    nextPeriodDate?: string;
    ovulationDate?: string;
    fertilityWindowStart?: string;
    fertilityWindowEnd?: string;
  };
  setActiveTab: (tab: string) => void;
}

export default function DashboardHome({ profile, log, onUpdateLog, predictedCycle, setActiveTab }: DashboardHomeProps) {
  // Rotate motivational quote based on date index
  const quoteIndex = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
  const quote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Calculate cycle countdowns
  const calculateDaysUntil = (dateStr?: string) => {
    if (!dateStr) return null;
    const diffTime = new Date(dateStr).getTime() - new Date().getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 ? diffDays : null;
  };

  const daysToPeriod = calculateDaysUntil(predictedCycle.nextPeriodDate);
  const daysToOvulation = calculateDaysUntil(predictedCycle.ovulationDate);

  // Quick actions
  const handleQuickAddWater = () => {
    onUpdateLog({ waterIntake: log.waterIntake + 250 });
  };

  const handleToggleMeal = (mealKey: "breakfast" | "lunch" | "dinner" | "snack") => {
    const updatedMeals = { ...log.meals, [mealKey]: !log.meals[mealKey] };
    
    // Auto add points if checked completed
    let calorieIncrement = 0;
    if (updatedMeals[mealKey]) {
      if (mealKey === "breakfast") calorieIncrement = 350;
      if (mealKey === "lunch") calorieIncrement = 500;
      if (mealKey === "dinner") calorieIncrement = 450;
      if (mealKey === "snack") calorieIncrement = 150;
    } else {
      if (mealKey === "breakfast") calorieIncrement = -350;
      if (mealKey === "lunch") calorieIncrement = -500;
      if (mealKey === "dinner") calorieIncrement = -450;
      if (mealKey === "snack") calorieIncrement = -150;
    }

    onUpdateLog({
      meals: updatedMeals,
      caloriesConsumed: Math.max(0, log.caloriesConsumed + calorieIncrement)
    });
  };

  const completedHabitCount = log.completedHabits.length;
  const totalHabitCount = 8;
  const habitPercentage = Math.round((completedHabitCount / totalHabitCount) * 100);

  // Water Percentage
  const waterGoal = profile.dailyWaterIntake || 2500;
  const waterPercentage = Math.round((log.waterIntake / waterGoal) * 100);

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Good Morning Header & Quote card */}
      <div className="bg-linear-to-br from-bloom-pink-light via-bloom-lavender-light to-bloom-purple-light p-6 rounded-3xl border border-bloom-pink/20 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24 text-bloom-pink-dark" />
        </div>
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-semibold text-bloom-charcoal/60 uppercase tracking-widest block mb-1">Today's Focus</span>
            <h2 className="font-serif text-2xl font-bold text-bloom-charcoal">
              Good morning, {profile.name.split(" ")[0]} 🌸
            </h2>
            <p className="text-xs text-bloom-charcoal/60 mt-0.5">Your body is an orchard. Be kind to its blossoms.</p>
          </div>
          <div className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-bloom-pink/30 flex items-center gap-1.5 shadow-xs">
            <Trophy className="w-4 h-4 text-bloom-pink-dark" />
            <span className="text-xs font-bold text-bloom-charcoal">{profile.points} pts</span>
          </div>
        </div>

        {/* Quote banner */}
        <div className="mt-5 bg-white/65 backdrop-blur-xs p-4 rounded-2xl border border-white flex items-start gap-3">
          <div className="p-2 bg-bloom-pink rounded-xl text-bloom-pink-dark font-serif text-lg leading-none">“</div>
          <p className="text-sm italic font-medium text-bloom-charcoal/80 leading-relaxed">
            {quote}
          </p>
        </div>
      </div>

      {/* Cycle countdown banners */}
      <div className="grid grid-cols-2 gap-4">
        <div 
          onClick={() => setActiveTab("cycle")}
          className="bg-white p-4 rounded-2xl border border-bloom-purple/40 hover:border-bloom-pink/60 transition-all duration-300 shadow-xs cursor-pointer flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-bloom-pink-light text-bloom-pink-dark rounded-xl flex items-center justify-center font-bold">
            <Calendar className="w-5 h-5 text-bloom-pink-dark" />
          </div>
          <div>
            <span className="text-[10px] font-semibold text-bloom-charcoal/50 uppercase block">Next Period</span>
            <span className="text-sm font-bold text-bloom-charcoal block">
              {daysToPeriod !== null ? `In ${daysToPeriod} days` : "Not predicted"}
            </span>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab("cycle")}
          className="bg-white p-4 rounded-2xl border border-bloom-purple/40 hover:border-bloom-purple/60 transition-all duration-300 shadow-xs cursor-pointer flex items-center gap-3"
        >
          <div className="w-10 h-10 bg-bloom-lavender text-bloom-lavender-dark rounded-xl flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5 text-bloom-purple-dark" />
          </div>
          <div>
            <span className="text-[10px] font-semibold text-bloom-charcoal/50 uppercase block">Ovulation</span>
            <span className="text-sm font-bold text-bloom-charcoal block">
              {daysToOvulation !== null ? `In ${daysToOvulation} days` : "Not predicted"}
            </span>
          </div>
        </div>
      </div>

      {/* Today's Goals Grid */}
      <div>
        <h3 className="font-serif text-lg font-bold text-bloom-charcoal mb-3 flex items-center gap-2">
          Today's Milestones
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Water Intake Tracker */}
          <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                <Droplet className="w-5 h-5 fill-blue-500/20" />
              </div>
              <span className="text-xs font-semibold text-blue-500 bg-blue-50/50 px-2 py-0.5 rounded-full">
                {waterPercentage}%
              </span>
            </div>
            <div className="my-4">
              <span className="text-2xl font-black text-bloom-charcoal block">{log.waterIntake} <span className="text-sm font-normal text-bloom-charcoal/60">ml</span></span>
              <span className="text-xs text-bloom-charcoal/50">Goal: {waterGoal} ml</span>
            </div>
            <button
              onClick={handleQuickAddWater}
              className="w-full py-2 bg-blue-50 hover:bg-blue-100 active:scale-95 text-blue-600 font-bold rounded-xl text-xs transition-all cursor-pointer"
            >
              + Quick 250ml
            </button>
          </div>

          {/* Habit Completion Progress card */}
          <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="w-10 h-10 rounded-2xl bg-bloom-purple-light text-bloom-purple-dark flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-bloom-purple-dark bg-bloom-purple-light/50 px-2 py-0.5 rounded-full">
                {habitPercentage}%
              </span>
            </div>
            <div className="my-4">
              <span className="text-2xl font-black text-bloom-charcoal block">
                {completedHabitCount} <span className="text-sm font-normal text-bloom-charcoal/60">/ {totalHabitCount}</span>
              </span>
              <span className="text-xs text-bloom-charcoal/50">Habits Done (+5 pts each)</span>
            </div>
            <button
              onClick={() => setActiveTab("habits")}
              className="w-full py-2 bg-bloom-purple-light hover:bg-bloom-purple text-bloom-purple-dark font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              Track Habits <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Meal Checklist */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal mb-4 flex items-center justify-between">
          <span>Meal Checklist</span>
          <span className="text-xs font-normal text-bloom-charcoal/50">{log.caloriesConsumed} kcal consumed</span>
        </h3>

        <div className="space-y-2.5">
          {[
            { key: "breakfast", label: "Breakfast (Low GI Protein)", calories: "350 kcal" },
            { key: "lunch", label: "Lunch (High Fiber Greens)", calories: "500 kcal" },
            { key: "dinner", label: "Dinner (Anti-inflammatory)", calories: "450 kcal" },
            { key: "snack", label: "Snack (Blood Sugar Balancing)", calories: "150 kcal" }
          ].map(meal => {
            const isCompleted = log.meals[meal.key as "breakfast" | "lunch" | "dinner" | "snack"];
            return (
              <div
                key={meal.key}
                onClick={() => handleToggleMeal(meal.key as any)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isCompleted
                    ? "bg-bloom-pink-light/40 border-bloom-pink/60 text-bloom-pink-dark"
                    : "bg-bloom-lavender-light/30 border-bloom-purple/30 text-bloom-charcoal/80 hover:bg-bloom-lavender-light/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCompleted ? "border-bloom-pink-dark bg-bloom-pink-dark text-white" : "border-bloom-charcoal/30 bg-white"
                  }`}>
                    {isCompleted && (
                      <div className="w-2.5 h-2.5 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="text-sm font-semibold">{meal.label}</span>
                </div>
                <span className="text-xs text-bloom-charcoal/50">{meal.calories}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Streaks & Badges Teaser card */}
      <div className="bg-linear-to-r from-bloom-purple-dark to-bloom-lavender-dark text-white p-5 rounded-3xl shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-bloom-pink">
            <Award className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">PCOS Queen Streak</span>
          </div>
          <span className="text-xl font-extrabold block">7-Day Consistency Loop</span>
          <span className="text-xs text-white/70 block">Finish all habits daily for 100 bonus points!</span>
        </div>
        <div className="text-center bg-white/10 px-4 py-3 rounded-2xl border border-white/20">
          <span className="text-3xl font-black block">3</span>
          <span className="text-[10px] font-bold uppercase tracking-wide opacity-80">Days Run</span>
        </div>
      </div>
    </div>
  );
}
