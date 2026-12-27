import React, { useState, useEffect } from "react";
import Onboarding from "./components/Onboarding";
import DashboardHome from "./components/DashboardHome";
import CycleTracker from "./components/CycleTracker";
import DietPlanner from "./components/DietPlanner";
import FoodTracker from "./components/FoodTracker";
import HabitTracker from "./components/HabitTracker";
import AICoach from "./components/AICoach";
import CommunityBoard from "./components/CommunityBoard";
import RewardStore from "./components/RewardStore";
import HealthInsights from "./components/HealthInsights";
import EmergencyCare from "./components/EmergencyCare";
import ProfileSettings from "./components/ProfileSettings";
import Login from "./components/Login";
import { UserProfile, DailyLog } from "./types";
import { 
  onAuthChanged, signOutUser, fetchProfileFromFirestore, saveProfileToFirestore, 
  fetchDailyLogFromFirestore, saveDailyLogToFirestore, AuthUser, initializeUserDocument 
} from "./firebase";
import { 
  Heart, Home, Calendar, Utensils, MessageCircle, Gift, 
  Sparkles, ShieldAlert, Award, Grid, Menu, X, ArrowLeft, Trophy, Settings
} from "lucide-react";

const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [log, setLog] = useState<DailyLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("home");
  const [showDrawer, setShowDrawer] = useState(false);
  const [predictedCycle, setPredictedCycle] = useState<any>({});

  const todayStr = getTodayDateString();

  // Listen for Firebase Auth changes and dynamically load profile/logs
  useEffect(() => {
    const unsubscribe = onAuthChanged(async (user) => {
      setCurrentUser(user);
      if (user) {
        setLoading(true);
        try {
          // Attempt to load from Firestore (Requirement 5: Keep all user data in Firestore)
          let userProfile = await fetchProfileFromFirestore(user.uid);

          // Migration/upgrade path: if user exists but has no Firestore profile,
          // check if they onboarded locally earlier so they don't lose progress!
          if (!userProfile) {
            const profileRes = await fetch("/api/profile");
            const profileData = await profileRes.json();
            if (profileRes.ok && profileData.profile && profileData.profile.name) {
              userProfile = profileData.profile;
              // Synchronize to Firestore
              await saveProfileToFirestore(user.uid, userProfile);
            } else {
              // Automatically create default document under /users/{uid} as requested!
              userProfile = await initializeUserDocument(
                user.uid, 
                user.email || "", 
                user.displayName || user.email?.split("@")[0] || "Sister"
              );
            }
          }

          setProfile(userProfile);

          if (userProfile) {
            // Fetch today's log from Firestore
            let todayLog = await fetchDailyLogFromFirestore(user.uid, todayStr);
            if (!todayLog) {
              const logRes = await fetch(`/api/logs/${todayStr}`);
              const logData = await logRes.json();
              if (logRes.ok && logData.log) {
                todayLog = logData.log;
              } else {
                todayLog = {
                  date: todayStr,
                  waterIntake: 0,
                  caloriesConsumed: 0,
                  proteinConsumed: 0,
                  carbsConsumed: 0,
                  fatConsumed: 0,
                  sleepHours: 7,
                  steps: 0,
                  completedHabits: [],
                  mood: "neutral",
                  flow: "none",
                  cravings: "none",
                  painLevel: 0,
                  symptomsLogged: [],
                  meals: {},
                  foodItems: []
                };
              }
              await saveDailyLogToFirestore(user.uid, todayStr, todayLog);
            }
            setLog(todayLog);
          }
        } catch (err) {
          console.error("Error synchronizing profile from Firestore:", err);
        } finally {
          setLoading(false);
        }
      } else {
        setProfile(null);
        setLog(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [todayStr]);

  const handleOnboardingComplete = async (newProfile: UserProfile) => {
    if (!currentUser) return;
    setLoading(true);
    try {
      // Get the existing profile from Firestore to keep habits, periodData, and settings
      const existing = await fetchProfileFromFirestore(currentUser.uid);
      const mergedProfile = {
        ...existing,
        ...newProfile,
        points: 150 // Welcome bonus on onboarding completion!
      };

      // 1. Submit to server endpoint
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mergedProfile)
      });
      const data = await res.json();
      let profileWithPoints = { ...mergedProfile };
      if (res.ok && data.profile) {
        profileWithPoints = data.profile;
      }

      // 2. Persist in Firestore
      await saveProfileToFirestore(currentUser.uid, profileWithPoints);
      setProfile(profileWithPoints);

      // Create empty daily log for today
      const todayLog: DailyLog = {
        date: todayStr,
        waterIntake: 0,
        caloriesConsumed: 0,
        proteinConsumed: 0,
        carbsConsumed: 0,
        fatConsumed: 0,
        sleepHours: 7,
        steps: 0,
        completedHabits: [],
        mood: "neutral",
        flow: "none",
        cravings: "none",
        painLevel: 0,
        symptomsLogged: [],
        meals: {},
        foodItems: []
      };
      await saveDailyLogToFirestore(currentUser.uid, todayStr, todayLog);
      setLog(todayLog);
    } catch (e) {
      console.error("Onboarding submission error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLog = async (updatedFields: Partial<DailyLog>) => {
    if (!log || !currentUser) return;
    try {
      const updatedLog = {
        ...log,
        ...updatedFields,
        meals: { ...log.meals, ...(updatedFields.meals || {}) },
        completedHabits: updatedFields.completedHabits || log.completedHabits,
        symptomsLogged: updatedFields.symptomsLogged || log.symptomsLogged,
        foodItems: updatedFields.foodItems || log.foodItems
      };

      // Direct Firestore Sync (Requirement 5)
      await saveDailyLogToFirestore(currentUser.uid, todayStr, updatedLog);
      setLog(updatedLog);

      // Backend API call fallback
      await fetch(`/api/logs/${todayStr}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      
      if (profile) {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (res.ok && data.profile) {
          const updatedProfile = { ...profile, points: data.points };
          setProfile(updatedProfile);
          await saveProfileToFirestore(currentUser.uid, updatedProfile);
        }
      }
    } catch (e) {
      console.error("Error updating daily log:", e);
    }
  };

  const handleUpdateProfile = async (updatedFields: Partial<UserProfile>) => {
    if (!profile || !currentUser) return;
    const updatedProfile = { ...profile, ...updatedFields };
    setProfile(updatedProfile);
    try {
      await saveProfileToFirestore(currentUser.uid, updatedProfile);
      
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
    } catch (e) {
      console.error("Error updating profile:", e);
    }
  };

  const handleResetOnboarding = async () => {
    if (!window.confirm("Are you sure you want to completely reset your BloomHer records?")) return;
    if (!currentUser) return;
    setLoading(true);
    try {
      const emptyProfile: UserProfile = {
        name: "",
        age: 0,
        height: 0,
        weight: 0,
        bmi: 0,
        goalWeight: 0,
        country: "",
        foodPreference: "",
        allergies: "",
        medicalConditions: "",
        symptoms: [],
        sleepHours: 0,
        activityLevel: "",
        dailyWaterIntake: 0,
        currentExerciseRoutine: "",
        foodsLikes: "",
        foodsDislikes: "",
        budgetForFood: "",
        goals: [],
        points: 0
      };
      await saveProfileToFirestore(currentUser.uid, emptyProfile);
      setProfile(null);
      setLog(null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchPrediction = async (lastPeriodDate: string, cycleLengthDays: number) => {
    try {
      const res = await fetch("/api/predict-cycle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastPeriodDate, cycleLengthDays })
      });
      const data = await res.json();
      if (res.ok) {
        setPredictedCycle(data);
      }
    } catch (e) {
      console.error("Prediction cycle error:", e);
    }
  };

  const refreshProfileOnly = async () => {
    if (!currentUser || !profile) return;
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (res.ok && data.profile) {
        const updatedProfile = { ...profile, points: data.points };
        setProfile(updatedProfile);
        await saveProfileToFirestore(currentUser.uid, updatedProfile);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      // Sign out from Firebase Authentication (Requirement 3)
      await signOutUser();
      
      // Clear locally cached session/tokens and reset state (Requirement 3)
      setProfile(null);
      setLog(null);
      setCurrentUser(null);
      
      // Navigate user back to the login screen and reset tab (Requirement 3)
      setActiveTab("home");
    } catch (err) {
      console.error("Logout execution failure:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bloom-lavender-light flex flex-col justify-center items-center space-y-4">
        <div className="w-16 h-16 bg-white border border-bloom-pink rounded-3xl flex items-center justify-center shadow-lg animate-pulse">
          <Heart className="w-8 h-8 text-bloom-pink-dark fill-bloom-pink/40" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-bloom-charcoal">BloomHer</h1>
        <p className="text-xs text-bloom-charcoal/60">Assembling your clinical hormonal wellness plan...</p>
      </div>
    );
  }

  // If user is not authenticated, always show the Login Screen (Requirement 4)
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-bloom-lavender-light flex items-center justify-center p-4 animate-fadeIn">
        <Login onLoginSuccess={(user) => setCurrentUser(user)} />
      </div>
    );
  }

  // If user hasn't onboarded, display Onboarding Form in premium centered layout
  if (!profile || !profile.name || profile.age === 0) {
    return (
      <div className="min-h-screen bg-bloom-lavender-light flex items-center justify-center p-4">
        <Onboarding onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bloom-lavender-light flex items-center justify-center p-0 md:p-8">
      {/* Mobile-Framed Web Container */}
      <div className="w-full max-w-md h-screen md:h-[840px] bg-white rounded-none md:rounded-[40px] shadow-2xl border-0 md:border-8 border-bloom-charcoal/90 relative overflow-hidden flex flex-col">
        
        {/* Curved Screen Punch/Bezel (for desktop mock feel) */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-bloom-charcoal/90 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-3 h-3 bg-white/10 rounded-full mr-2" />
          <div className="w-12 h-1 bg-white/10 rounded-full" />
        </div>

        {/* Global Web-App Header */}
        <header className="p-4 pt-6 md:pt-10 bg-white border-b border-bloom-purple-light flex justify-between items-center z-20 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-bloom-pink-light rounded-xl flex items-center justify-center border border-bloom-pink">
              <Heart className="w-4.5 h-4.5 text-bloom-pink-dark fill-bloom-pink/30 animate-pulse" />
            </div>
            <div>
              <h1 className="font-serif text-base font-bold text-bloom-charcoal leading-none">BloomHer</h1>
              <span className="text-[9px] text-bloom-charcoal/50 font-semibold uppercase tracking-wider">Hormone Balance</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick points balance display */}
            <div className="bg-bloom-pink-light/60 border border-bloom-pink/30 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Trophy className="w-3 h-3 text-bloom-pink-dark" />
              <span className="text-[10px] font-black text-bloom-charcoal">{profile.points} pts</span>
            </div>

            {/* Menu icon to pull drawer with secondary tabs */}
            <button 
              onClick={() => setShowDrawer(!showDrawer)}
              className="p-1.5 bg-bloom-lavender border border-bloom-purple/40 rounded-lg hover:bg-bloom-pink-light transition-all cursor-pointer text-bloom-charcoal"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Sliding Panel Drawer for secondary modules */}
        {showDrawer && (
          <div className="absolute inset-0 bg-bloom-charcoal/40 backdrop-blur-xs z-40 animate-fadeIn" onClick={() => setShowDrawer(false)}>
            <div 
              className="absolute top-0 right-0 w-3/4 h-full bg-white shadow-xl flex flex-col justify-between p-6 animate-slideLeft z-50"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-bloom-purple-light pb-4">
                  <span className="font-serif text-base font-bold text-bloom-charcoal flex items-center gap-1.5">
                    <Grid className="w-4.5 h-4.5 text-bloom-pink-dark" /> Suite Directory
                  </span>
                  <button onClick={() => setShowDrawer(false)} className="p-1.5 hover:bg-bloom-lavender rounded-lg text-bloom-charcoal">
                    <X className="w-4.5 h-4.5" />
                  </button>
                </div>

                {/* Grid of secondary directory features */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "home", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
                    { id: "cycle", label: "Cycle Sync", icon: <Calendar className="w-4 h-4" /> },
                    { id: "diet", label: "AI Diet Plan", icon: <Utensils className="w-4 h-4" /> },
                    { id: "food", label: "Food Lens", icon: <Grid className="w-4 h-4" /> },
                    { id: "habits", label: "Habits Track", icon: <Award className="w-4 h-4" /> },
                    { id: "coach", label: "AI Coach", icon: <Sparkles className="w-4 h-4" /> },
                    { id: "community", label: "Community", icon: <MessageCircle className="w-4 h-4" /> },
                    { id: "store", label: "Reward Store", icon: <Gift className="w-4 h-4" /> },
                    { id: "insights", label: "AI Insights", icon: <Sparkles className="w-4 h-4" /> },
                    { id: "emergency", label: "Care & Clinic", icon: <ShieldAlert className="w-4 h-4" /> },
                    { id: "profile", label: "Profile", icon: <Settings className="w-4 h-4" /> }
                  ].map(dir => (
                    <button
                      key={dir.id}
                      onClick={() => {
                        setActiveTab(dir.id);
                        setShowDrawer(false);
                      }}
                      className={`p-3.5 rounded-2xl border text-left text-xs font-semibold flex flex-col gap-2 items-start transition-all cursor-pointer ${
                        activeTab === dir.id
                          ? "bg-bloom-pink-light border-bloom-pink-dark text-bloom-pink-dark"
                          : "bg-bloom-lavender-light/30 border-bloom-purple-light text-bloom-charcoal hover:bg-bloom-lavender"
                      }`}
                    >
                      <div className="p-1.5 rounded-lg bg-white border border-bloom-purple-light shadow-2xs">
                        {dir.icon}
                      </div>
                      <span>{dir.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-center text-[10px] text-bloom-charcoal/40 font-medium">
                BloomHer v1.1.2 • Healing naturally
              </div>
            </div>
          </div>
        )}

        {/* Active Module Panel Viewport */}
        <main className="flex-1 overflow-y-auto px-5 py-4 z-10 scroll-smooth">
          {activeTab === "home" && log && (
            <DashboardHome 
              profile={profile} 
              log={log} 
              onUpdateLog={handleUpdateLog} 
              predictedCycle={predictedCycle}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "cycle" && log && (
            <CycleTracker 
              log={log} 
              onUpdateLog={handleUpdateLog} 
              predictedCycle={predictedCycle} 
              onFetchPrediction={handleFetchPrediction} 
            />
          )}

          {activeTab === "diet" && profile && (
            <DietPlanner profile={profile} onAddMessage={() => {}} />
          )}

          {activeTab === "food" && log && (
            <FoodTracker log={log} onUpdateLog={handleUpdateLog} />
          )}

          {activeTab === "habits" && log && (
            <HabitTracker log={log} profile={profile} onUpdateLog={handleUpdateLog} />
          )}

          {activeTab === "coach" && profile && (
            <AICoach profile={profile} />
          )}

          {activeTab === "community" && profile && (
            <CommunityBoard currentUser={currentUser} profile={profile} />
          )}

          {activeTab === "store" && profile && (
            <RewardStore uid={currentUser.uid} profile={profile} onUpdateProfile={handleUpdateProfile} />
          )}

          {activeTab === "insights" && log && profile && (
            <HealthInsights log={log} profile={profile} />
          )}

          {activeTab === "emergency" && (
            <EmergencyCare uid={currentUser.uid} />
          )}

          {activeTab === "profile" && log && (
            <ProfileSettings 
              profile={profile} 
              log={log} 
              onUpdateProfile={handleUpdateProfile} 
              onResetOnboarding={handleResetOnboarding} 
              onLogout={handleLogout}
            />
          )}
        </main>

        {/* Bottom Tab Bar Navigation */}
        <nav className="h-16 bg-white border-t border-bloom-purple-light flex justify-around items-center px-4 pb-2 shrink-0 z-20">
          {[
            { id: "home", label: "Home", icon: <Home className="w-5 h-5" /> },
            { id: "cycle", label: "Cycle", icon: <Calendar className="w-5 h-5" /> },
            { id: "diet", label: "Diet Plan", icon: <Utensils className="w-5 h-5" /> },
            { id: "coach", label: "AI Coach", icon: <Sparkles className="w-5 h-5" /> },
            { id: "profile", label: "Profile", icon: <Settings className="w-5 h-5" /> }
          ].map(tab => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center flex-1 h-full relative transition-all cursor-pointer ${
                  isSelected ? "text-bloom-pink-dark" : "text-bloom-charcoal/55 hover:text-bloom-charcoal/80"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-0 w-8 h-1 bg-bloom-pink-dark rounded-full" />
                )}
                <div className={`${isSelected ? "scale-110" : ""} transition-transform`}>
                  {tab.icon}
                </div>
                <span className="text-[9px] font-bold mt-0.5 tracking-wider">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
