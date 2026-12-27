import React, { useState } from "react";
import { DailyLog, UserProfile } from "../types";
import { Droplet, Moon, Footprints, Pill, Heart, Flame, Sparkles, AlertCircle, Sparkle } from "lucide-react";

interface HabitTrackerProps {
  log: DailyLog;
  profile: UserProfile;
  onUpdateLog: (data: Partial<DailyLog>) => void;
}

export default function HabitTracker({ log, profile, onUpdateLog }: HabitTrackerProps) {
  const [stepInput, setStepInput] = useState<number>(log.steps || 6000);

  const habits = [
    { id: "water", label: "PCOS Hydration", desc: "Flush excess estrogen & lower bloating.", icon: "💧", color: "text-blue-500 bg-blue-50 border-blue-100" },
    { id: "workout", label: "Strength Workout", desc: "Build lean muscle, sensitize insulin receptors.", icon: "🏋️‍♀️", color: "text-rose-500 bg-rose-50 border-rose-100" },
    { id: "yoga", label: "Somatic Yoga Flow", desc: "Restore parasympathetic nervous system & lower stress.", icon: "🧘‍♀️", color: "text-purple-500 bg-purple-50 border-purple-100" },
    { id: "meditation", label: "Mindful Breathwork", desc: "Calm cortisol levels to balance progesterone.", icon: "💨", color: "text-teal-500 bg-teal-50 border-teal-100" },
    { id: "medicine", label: "Prescribed Meds", desc: "Stay compliant with medical oversight.", icon: "💊", color: "text-emerald-500 bg-emerald-50 border-emerald-100" },
    { id: "supplements", label: "Myo-Inositol / D3", desc: "Key clinical support for egg quality & insulin.", icon: "🌱", color: "text-amber-500 bg-amber-50 border-amber-100" },
    { id: "sleep", label: "8-Hour restorative sleep", desc: "Lower evening stress and optimize overnight cellular recovery.", icon: "🌙", color: "text-indigo-500 bg-indigo-50 border-indigo-100" },
    { id: "walking", label: "Post-Meal Walks", desc: "10-minute brief strolls to clear glucose spikes.", icon: "🚶‍♀️", color: "text-orange-500 bg-orange-50 border-orange-100" }
  ];

  const handleHabitToggle = (habitId: string) => {
    const current = log.completedHabits || [];
    const isCompleted = current.includes(habitId);
    
    const updatedHabits = isCompleted
      ? current.filter(h => h !== habitId)
      : [...current, habitId];

    // Special behavior: toggling water/sleep also updates the values in log
    const waterUpdate = habitId === "water" 
      ? (isCompleted ? 0 : profile.dailyWaterIntake) 
      : log.waterIntake;
      
    const sleepUpdate = habitId === "sleep" 
      ? (isCompleted ? 4 : 8) 
      : log.sleepHours;

    onUpdateLog({
      completedHabits: updatedHabits,
      waterIntake: waterUpdate,
      sleepHours: sleepUpdate
    });
  };

  const handleStepsSave = () => {
    onUpdateLog({ steps: stepInput });
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Tracker Title Block */}
      <div className="text-center py-4 bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light rounded-3xl border border-bloom-pink/20">
        <h2 className="font-serif text-2xl font-bold text-bloom-charcoal">Daily Habits & Somatic Practice</h2>
        <p className="text-xs text-bloom-charcoal/60 mt-0.5">Logging each habit grants 5 points. Aim for an active streak!</p>
      </div>

      {/* Habits Checklist */}
      <div className="space-y-3">
        {habits.map(habit => {
          const checked = (log.completedHabits || []).includes(habit.id);
          return (
            <div
              key={habit.id}
              onClick={() => handleHabitToggle(habit.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer flex justify-between items-center ${
                checked
                  ? "bg-bloom-pink-light/30 border-bloom-pink/50 text-bloom-charcoal"
                  : "bg-white border-bloom-purple-light hover:border-bloom-pink/30"
              }`}
            >
              <div className="flex gap-3.5 items-center">
                {/* Custom icon */}
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border font-serif text-xl ${habit.color}`}>
                  {habit.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-bloom-charcoal leading-snug">
                    {habit.label}
                  </h4>
                  <p className="text-[11px] text-bloom-charcoal/50 leading-relaxed mt-0.5 max-w-xs">
                    {habit.desc}
                  </p>
                </div>
              </div>

              {/* Checkbox circle */}
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                checked ? "border-bloom-pink-dark bg-bloom-pink-dark text-white" : "border-bloom-purple bg-white"
              }`}>
                {checked && (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Steps Input card */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
            <Footprints className="w-5 h-5 text-bloom-pink-dark" />
            <span>PCOS Daily Steps Tracker</span>
          </h3>
          <span className="text-xs font-bold text-bloom-charcoal/50">{log.steps || 0} / 10000 steps</span>
        </div>

        <div className="flex gap-3">
          <input
            id="habit-stepInput"
            type="number"
            value={stepInput}
            onChange={(e) => setStepInput(Number(e.target.value))}
            className="flex-1 px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-1 focus:ring-bloom-pink text-sm text-bloom-charcoal font-semibold"
            placeholder="Enter steps count, e.g. 8500"
          />
          <button
            onClick={handleStepsSave}
            className="px-5 py-3 bg-bloom-pink-dark text-white rounded-xl text-sm font-bold shadow-md hover:bg-opacity-95 active:scale-95 cursor-pointer"
          >
            Update
          </button>
        </div>
        <p className="text-[10px] text-bloom-charcoal/50 italic leading-relaxed">
          *Note: Accumulating 8k-10k steps daily represents a foundational tool to naturally lower your baseline fasting blood glucose and cortisol.
        </p>
      </div>
    </div>
  );
}
