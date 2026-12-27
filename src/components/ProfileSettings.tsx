import React, { useState } from "react";
import { UserProfile, DailyLog } from "../types";
import { Award, Trophy, Settings, Shield, User, Edit3, CheckCircle2, Bookmark, LogOut } from "lucide-react";

interface ProfileSettingsProps {
  profile: UserProfile;
  log: DailyLog;
  onUpdateProfile: (data: Partial<UserProfile>) => void;
  onResetOnboarding: () => void;
  onLogout: () => void;
}

export default function ProfileSettings({ profile, log, onUpdateProfile, onResetOnboarding, onLogout }: ProfileSettingsProps) {
  const [editing, setEditing] = useState(false);
  const [goalWeightInput, setGoalWeightInput] = useState(profile.goalWeight);
  const [success, setSuccess] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Dynamic gamified Achievements validation
  const achievements = [
    {
      id: "hydration_hero",
      name: "Hydration Hero",
      desc: "Hit your daily water target.",
      icon: "💧",
      unlocked: log.waterIntake >= profile.dailyWaterIntake
    },
    {
      id: "healthy_queen",
      name: "Healthy Queen",
      desc: "Complete 4+ healthy habits in a single day.",
      icon: "👑",
      unlocked: log.completedHabits.length >= 4
    },
    {
      id: "workout_warrior",
      name: "Workout Warrior",
      desc: "Complete your somatic yoga or workout flow.",
      icon: "🏋️‍♀️",
      unlocked: log.completedHabits.includes("workout") || log.completedHabits.includes("yoga")
    },
    {
      id: "period_pro",
      name: "Period Pro",
      desc: "Use the AI Cycle sync tool successfully.",
      icon: "🩸",
      unlocked: true // Initial unlock once onboarded!
    }
  ];

  const handleSaveProfile = async () => {
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalWeight: goalWeightInput })
      });
      if (response.ok) {
        onUpdateProfile({ goalWeight: goalWeightInput });
        setEditing(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-6">
      {/* Profile Header */}
      <div className="bg-linear-to-br from-bloom-pink-light to-bloom-lavender-light p-6 rounded-3xl border border-bloom-pink/20 shadow-sm text-center space-y-3">
        <div className="w-20 h-20 bg-white rounded-full border-2 border-bloom-pink flex items-center justify-center mx-auto text-3xl shadow-xs">
          🌸
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-bloom-charcoal">{profile.name}</h2>
          <span className="text-[10px] bg-bloom-pink-dark text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
            Premium Member
          </span>
        </div>
        <div className="flex justify-center gap-6 pt-2">
          <div className="text-center">
            <span className="text-xs text-bloom-charcoal/50 block">Current Weight</span>
            <span className="text-sm font-extrabold text-bloom-charcoal">{profile.weight} kg</span>
          </div>
          <div className="w-px bg-bloom-purple-light self-stretch" />
          <div className="text-center">
            <span className="text-xs text-bloom-charcoal/50 block">Goal Weight</span>
            <span className="text-sm font-extrabold text-bloom-charcoal">{profile.goalWeight} kg</span>
          </div>
          <div className="w-px bg-bloom-purple-light self-stretch" />
          <div className="text-center">
            <span className="text-xs text-bloom-charcoal/50 block">Total Points</span>
            <span className="text-sm font-extrabold text-bloom-pink-dark flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> {profile.points}
            </span>
          </div>
        </div>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-1.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Goal updated successfully!
        </div>
      )}

      {/* Edit Goal weight form */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
            <User className="w-5 h-5 text-bloom-pink-dark" />
            <span>Profile Management</span>
          </h3>

          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="text-xs font-bold text-bloom-pink-dark flex items-center gap-1 hover:opacity-85"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Goals
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(false)}
                className="text-xs font-semibold text-bloom-charcoal/50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="text-xs font-bold text-bloom-pink-dark"
              >
                Save
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="space-y-2.5 animate-fadeIn">
            <label className="block text-xs font-semibold text-bloom-charcoal/60 uppercase">Update Goal Weight (kg)</label>
            <input
              id="profile-goalWeightInput"
              type="number"
              value={goalWeightInput}
              onChange={(e) => setGoalWeightInput(Number(e.target.value))}
              className="w-full px-4 py-3 bg-bloom-lavender-light border border-bloom-purple rounded-xl focus:outline-none"
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-bloom-lavender-light/35 p-3 rounded-2xl border border-bloom-purple/15">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Diet Choice</span>
              <span className="font-bold text-bloom-charcoal mt-1 block">{profile.foodPreference}</span>
            </div>
            <div className="bg-bloom-lavender-light/35 p-3 rounded-2xl border border-bloom-purple/15">
              <span className="text-[10px] font-bold text-bloom-charcoal/50 uppercase block">Allergies</span>
              <span className="font-bold text-bloom-charcoal mt-1 block">{profile.allergies || "None"}</span>
            </div>
          </div>
        )}
      </div>

      {/* Achievements badges collection */}
      <div className="bg-white p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-4">
        <h3 className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
          <Award className="w-5 h-5 text-bloom-pink-dark" />
          <span>Earned Badges & Achievements</span>
        </h3>

        <div className="grid grid-cols-2 gap-3.5">
          {achievements.map(ach => (
            <div
              key={ach.id}
              className={`p-3.5 rounded-2xl border flex flex-col justify-between items-center text-center space-y-2 relative transition-all duration-300 ${
                ach.unlocked
                  ? "bg-bloom-pink-light/30 border-bloom-pink/40"
                  : "bg-bloom-lavender-light/10 border-bloom-purple-light/20 opacity-40 grayscale"
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-white border border-bloom-purple flex items-center justify-center text-2xl shadow-xs">
                {ach.icon}
              </div>
              <div>
                <span className="text-[11px] font-black text-bloom-charcoal block leading-none">{ach.name}</span>
                <span className="text-[9px] text-bloom-charcoal/50 block leading-tight mt-1">{ach.desc}</span>
              </div>
              {ach.unlocked && (
                <span className="absolute top-1 right-2.5 text-[8px] font-black uppercase text-bloom-pink-dark tracking-wider">
                  Unlocked
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Logout Action */}
      <div className="bg-bloom-purple-light/25 p-5 rounded-3xl border border-bloom-purple-light shadow-xs space-y-3">
        <span className="text-xs font-bold text-bloom-charcoal flex items-center gap-1.5">
          <Settings className="w-4 h-4 text-bloom-pink-dark" /> Account Actions
        </span>
        <button
          id="profile-logout-btn"
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full py-2.5 bg-bloom-pink-dark hover:opacity-95 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Log Out of BloomHer
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50/50 p-5 rounded-3xl border border-red-200 space-y-3">
        <span className="text-xs font-bold text-red-700 flex items-center gap-1">
          <Shield className="w-4 h-4 text-red-600" /> Danger Zone
        </span>
        <p className="text-[10px] text-red-600/80 leading-relaxed">
          Resetting Onboarding will erase all your personal details, current points balance, goals, and logged history on this device. This is irreversible.
        </p>
        <button
          onClick={onResetOnboarding}
          className="w-full py-2.5 bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
        >
          Reset Onboarding Data
        </button>
      </div>

      {/* Styled Logout Confirmation Modal Overlay */}
      {showLogoutConfirm && (
        <div id="logout-confirm-modal" className="fixed inset-0 bg-bloom-charcoal/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-bloom-pink/20 shadow-xl space-y-4 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-bloom-pink-light rounded-full flex items-center justify-center mx-auto border border-bloom-pink">
                <LogOut className="w-6 h-6 text-bloom-pink-dark" />
              </div>
              <h4 className="font-serif text-lg font-bold text-bloom-charcoal">Are you sure you want to log out?</h4>
              <p className="text-[11px] text-bloom-charcoal/60 leading-relaxed">
                This will end your session on this device. Your clinical records and progress will be kept safely in Firestore.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                id="logout-cancel-btn"
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 bg-bloom-lavender hover:bg-bloom-purple/20 text-bloom-charcoal font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="logout-confirm-btn"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="flex-1 py-2.5 bg-bloom-pink-dark hover:opacity-95 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
