import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { SYMPTOM_OPTIONS, GOAL_OPTIONS } from "../data";
import { Sparkles, ArrowRight, ArrowLeft, Heart, Scale, Activity, Smile, Coffee } from "lucide-react";

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    name: "",
    age: 26,
    height: 165,
    weight: 68,
    bmi: 25.0,
    goalWeight: 60,
    country: "United States",
    foodPreference: "Vegetarian",
    allergies: "",
    medicalConditions: "PCOS",
    symptoms: [] as string[],
    sleepHours: 7,
    activityLevel: "Moderate",
    dailyWaterIntake: 2500,
    currentExerciseRoutine: "None",
    foodsLikes: "",
    foodsDislikes: "",
    budgetForFood: "Moderate",
    goals: [] as string[],
    points: 150
  });

  // Automatically calculate BMI when height or weight changes
  useEffect(() => {
    if (formData.height > 0) {
      const heightInMeters = formData.height / 100;
      const calculatedBmi = Number((formData.weight / (heightInMeters * heightInMeters)).toFixed(1));
      setFormData(prev => ({ ...prev, bmi: calculatedBmi }));
    }
  }, [formData.height, formData.weight]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: e.target.type === "number" ? Number(value) : value
    }));
  };

  const toggleSymptom = (symptom: string) => {
    setFormData(prev => {
      const current = prev.symptoms;
      if (current.includes(symptom)) {
        return { ...prev, symptoms: current.filter(s => s !== symptom) };
      } else {
        return { ...prev, symptoms: [...current, symptom] };
      }
    });
  };

  const toggleGoal = (goal: string) => {
    setFormData(prev => {
      const current = prev.goals;
      if (current.includes(goal)) {
        return { ...prev, goals: current.filter(g => g !== goal) };
      } else {
        return { ...prev, goals: [...current, goal] };
      }
    });
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(s => s + 1);
    } else {
      onComplete(formData);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(s => s - 1);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl border border-bloom-purple-light overflow-hidden transition-all duration-300">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-bloom-pink-light to-bloom-lavender-light p-8 text-center border-b border-bloom-purple-light relative">
        <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md border border-bloom-purple/30 text-bloom-purple-dark text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-bloom-pink-dark animate-pulse" /> Onboarding
        </div>
        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-md mb-3 border border-bloom-pink">
          <Heart className="w-8 h-8 text-bloom-pink-dark fill-bloom-pink/40" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-bloom-charcoal">Welcome to BloomHer</h1>
        <p className="text-sm text-bloom-charcoal/70 mt-1 max-w-sm mx-auto">
          Let's tailor an AI-guided scientific PCOS care plan to heal your hormones naturally.
        </p>

        {/* Custom Progress Bar */}
        <div className="flex justify-center gap-2 mt-6">
          {[1, 2, 3, 4].map(idx => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-500 ${
                step === idx
                  ? "w-8 bg-bloom-pink-dark"
                  : step > idx
                  ? "w-2 bg-bloom-pink"
                  : "w-2 bg-bloom-purple"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-8">
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2 text-bloom-pink-dark font-medium mb-1">
              <Smile className="w-5 h-5" />
              <span>Personal Details</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">What is your Name?</label>
              <input
                id="onboarding-name"
                type="text"
                name="name"
                placeholder="e.g. Jiya Agarwal"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Age (Years)</label>
                <input
                  id="onboarding-age"
                  type="number"
                  name="age"
                  min="12"
                  max="80"
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Country</label>
                <input
                  id="onboarding-country"
                  type="text"
                  name="country"
                  placeholder="e.g. India"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-bloom-pink-light/50 p-4 rounded-2xl border border-bloom-pink/20">
              <div className="text-center">
                <span className="block text-xs font-medium text-bloom-charcoal/60 mb-1">Height (cm)</span>
                <input
                  id="onboarding-height"
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  className="w-full text-center font-semibold bg-white border border-bloom-purple/40 rounded-lg p-2 text-bloom-charcoal focus:outline-none focus:ring-1 focus:ring-bloom-pink"
                />
              </div>
              <div className="text-center">
                <span className="block text-xs font-medium text-bloom-charcoal/60 mb-1">Weight (kg)</span>
                <input
                  id="onboarding-weight"
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  className="w-full text-center font-semibold bg-white border border-bloom-purple/40 rounded-lg p-2 text-bloom-charcoal focus:outline-none focus:ring-1 focus:ring-bloom-pink"
                />
              </div>
              <div className="text-center flex flex-col justify-center">
                <span className="block text-xs font-medium text-bloom-charcoal/60">Current BMI</span>
                <span className="text-lg font-bold text-bloom-charcoal mt-1.5">{formData.bmi}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Goal Weight (kg)</label>
              <input
                id="onboarding-goalWeight"
                type="number"
                name="goalWeight"
                value={formData.goalWeight}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2 text-bloom-pink-dark font-medium mb-1">
              <Coffee className="w-5 h-5" />
              <span>Lifestyle & Nutrition</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Food Preference</label>
              <select
                id="onboarding-foodPreference"
                name="foodPreference"
                value={formData.foodPreference}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
              >
                <option value="Vegetarian">Vegetarian (Veg)</option>
                <option value="Vegan">Vegan (Plant-based)</option>
                <option value="Eggetarian">Eggetarian (Eggs + Veg)</option>
                <option value="Non Vegetarian">Non Vegetarian</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Allergies</label>
                <input
                  id="onboarding-allergies"
                  type="text"
                  name="allergies"
                  placeholder="e.g. Gluten, Nuts or None"
                  value={formData.allergies}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Food Budget</label>
                <select
                  id="onboarding-budgetForFood"
                  name="budgetForFood"
                  value={formData.budgetForFood}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                >
                  <option value="Low">Affordable / Low Budget</option>
                  <option value="Moderate">Moderate / Balanced</option>
                  <option value="Premium">Premium / Organic Focused</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Daily Sleep Hours</label>
                <input
                  id="onboarding-sleepHours"
                  type="number"
                  name="sleepHours"
                  min="4"
                  max="16"
                  value={formData.sleepHours}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Daily Water Intake Goal (ml)</label>
                <input
                  id="onboarding-dailyWaterIntake"
                  type="number"
                  name="dailyWaterIntake"
                  step="250"
                  value={formData.dailyWaterIntake}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Foods You Like</label>
                <input
                  id="onboarding-foodsLikes"
                  type="text"
                  name="foodsLikes"
                  placeholder="e.g. Avocado, Paneer, Oats"
                  value={formData.foodsLikes}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Foods You Dislike</label>
                <input
                  id="onboarding-foodsDislikes"
                  type="text"
                  name="foodsDislikes"
                  placeholder="e.g. Bitter melon, Tofu"
                  value={formData.foodsDislikes}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2 text-bloom-pink-dark font-medium mb-1">
              <Scale className="w-5 h-5" />
              <span>Select Your PCOS Symptoms</span>
            </div>
            <p className="text-xs text-bloom-charcoal/60 -mt-2">
              Select all that apply to guide our AI recommendations.
            </p>

            <div className="grid grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto pr-1">
              {SYMPTOM_OPTIONS.map(symptom => {
                const selected = formData.symptoms.includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleSymptom(symptom)}
                    className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-all duration-300 ${
                      selected
                        ? "bg-bloom-pink-light border-bloom-pink-dark text-bloom-pink-dark shadow-xs"
                        : "bg-white border-bloom-purple/50 text-bloom-charcoal/80 hover:bg-bloom-lavender-light"
                    }`}
                  >
                    {symptom}
                  </button>
                );
              })}
            </div>

            <div className="pt-3">
              <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Activity Level</label>
              <select
                id="onboarding-activityLevel"
                name="activityLevel"
                value={formData.activityLevel}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
              >
                <option value="Sedentary">Sedentary (Little to no exercise)</option>
                <option value="Light">Light (Light exercise 1-3 days/week)</option>
                <option value="Moderate">Moderate (Active exercise 3-5 days/week)</option>
                <option value="Active">Highly Active (Daily intensive exercise)</option>
              </select>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2 text-bloom-pink-dark font-medium mb-1">
              <Activity className="w-5 h-5" />
              <span>Your Primary Goals</span>
            </div>
            <p className="text-xs text-bloom-charcoal/60 -mt-2">
              Tell us what you want to achieve naturally.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {GOAL_OPTIONS.map(goal => {
                const selected = formData.goals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-all duration-300 ${
                      selected
                        ? "bg-bloom-purple-light border-bloom-purple-dark text-bloom-purple-dark shadow-xs"
                        : "bg-white border-bloom-purple/50 text-bloom-charcoal/80 hover:bg-bloom-lavender-light"
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>

            <div className="pt-3">
              <label className="block text-xs font-semibold text-bloom-charcoal/80 uppercase tracking-wider mb-1.5">Current Exercise Routine</label>
              <input
                id="onboarding-currentExerciseRoutine"
                type="text"
                name="currentExerciseRoutine"
                placeholder="e.g. Walking 20 mins, occasionally yoga, etc."
                value={formData.currentExerciseRoutine}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none focus:ring-2 focus:ring-bloom-pink-dark text-bloom-charcoal"
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-4 mt-8 pt-4 border-t border-bloom-purple/30">
          {step > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              className="flex-1 py-3 px-4 border border-bloom-purple text-bloom-charcoal/80 hover:bg-bloom-lavender-light rounded-xl font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={step === 1 && !formData.name}
            className={`flex-1 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
              step === 1 && !formData.name
                ? "bg-bloom-purple/50 text-bloom-charcoal/30 cursor-not-allowed"
                : "bg-linear-to-r from-bloom-pink-dark to-bloom-purple-dark text-white shadow-md hover:opacity-90 active:scale-95"
            }`}
          >
            {step === totalSteps ? "Launch BloomHer" : "Continue"}{" "}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
