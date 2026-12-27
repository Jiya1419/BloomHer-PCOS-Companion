import { initializeApp, getApps } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword as fbSignInWithEmailAndPassword,
  createUserWithEmailAndPassword as fbCreateUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged as fbOnAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile as fbUpdateProfile,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  doc as fbDoc, 
  getDoc as fbGetDoc, 
  setDoc as fbSetDoc, 
  updateDoc as fbUpdateDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit
} from "firebase/firestore";
import firebaseConfig from "./firebase-applet-config.json";
import { UserProfile, DailyLog, MedicalEmergency, CommunityPost } from "./types";

// Determine if we should use Mock Mode
const isMockMode = 
  !firebaseConfig.apiKey || 
  firebaseConfig.apiKey.includes("mock-api-key") || 
  firebaseConfig.apiKey === "";

// Firebase Instances
let app: any = null;
let authInstance: any = null;
let dbInstance: any = null;

if (!isMockMode) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    authInstance = getAuth(app);
    dbInstance = getFirestore(app);
    console.log("Firebase initialized successfully in production mode.");
  } catch (err) {
    console.error("Failed to initialize production Firebase. Falling back to Simulated Mode.", err);
  }
}

// --- MOCK SIMULATOR FOR AUTH & FIRESTORE ---
export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

type AuthObserver = (user: AuthUser | null) => void;
const authObservers = new Set<AuthObserver>();

let currentMockUser: AuthUser | null = (() => {
  const saved = localStorage.getItem("bloomher_auth_session");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
})();

const notifyObservers = () => {
  const currentUser = getCurrentUser();
  authObservers.forEach(callback => callback(currentUser));
};

// Get current logged-in user
export function getCurrentUser(): AuthUser | null {
  if (!isMockMode && authInstance?.currentUser) {
    const fbUser = authInstance.currentUser;
    return {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName
    };
  }
  return currentMockUser;
}

// Helper to initialize a brand-new user document in Firestore/Simulator
export async function initializeUserDocument(uid: string, email: string, name: string): Promise<UserProfile> {
  const defaultProfile: UserProfile & { habits: string[]; periodData: any; settings: any } = {
    name: name || email.split("@")[0],
    email: email,
    points: 0,
    habits: [
      "Hydration Goal", 
      "8 Hours Sleep", 
      "Mindful Slow Breathing", 
      "Hormone Balancing Diet"
    ],
    periodData: {
      lastPeriodDate: "",
      cycleLengthDays: 28,
      periodDurationDays: 5
    },
    settings: {
      notificationsEnabled: true,
      reminderTime: "09:00",
      theme: "light"
    },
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
    dailyWaterIntake: 2500,
    currentExerciseRoutine: "",
    foodsLikes: "",
    foodsDislikes: "",
    budgetForFood: "",
    goals: []
  };

  await saveProfileToFirestore(uid, defaultProfile);
  return defaultProfile;
}

// Sign up with email
export async function signUpWithEmail(email: string, password: string, name: string): Promise<AuthUser> {
  if (!isMockMode && authInstance) {
    try {
      const cred = await fbCreateUserWithEmailAndPassword(authInstance, email, password);
      
      // Update display name
      try {
        await fbUpdateProfile(cred.user, { displayName: name });
      } catch (profileErr) {
        console.error("Error setting displayName on auth user:", profileErr);
      }

      // Automatically create a new document under /users/{uid}
      await initializeUserDocument(cred.user.uid, email, name);

      return {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: name
      };
    } catch (err: any) {
      throw new Error(err.message || "Failed to create account");
    }
  } else {
    // Simulator
    if (password.length < 6) {
      throw new Error("Password should be at least 6 characters");
    }
    const simulatedUsers = JSON.parse(localStorage.getItem("bloomher_sim_users") || "[]");
    if (simulatedUsers.some((u: any) => u.email === email)) {
      throw new Error("Email already in use");
    }
    const newUser = {
      uid: "sim_user_" + Math.random().toString(36).substring(2, 11),
      email,
      password // storing simulated password for simulation
    };
    simulatedUsers.push(newUser);
    localStorage.setItem("bloomher_sim_users", JSON.stringify(simulatedUsers));

    // Automatically create a new document under /users/{uid} for simulation
    await initializeUserDocument(newUser.uid, email, name);

    const authUser: AuthUser = {
      uid: newUser.uid,
      email: newUser.email,
      displayName: name
    };
    currentMockUser = authUser;
    localStorage.setItem("bloomher_auth_session", JSON.stringify(authUser));
    notifyObservers();
    return authUser;
  }
}

// Sign in with email
export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  if (!isMockMode && authInstance) {
    try {
      const cred = await fbSignInWithEmailAndPassword(authInstance, email, password);
      return {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName
      };
    } catch (err: any) {
      throw new Error(err.message || "Invalid credentials");
    }
  } else {
    // Simulator
    const simulatedUsers = JSON.parse(localStorage.getItem("bloomher_sim_users") || "[]");
    const user = simulatedUsers.find((u: any) => u.email === email && u.password === password);
    if (!user) {
      throw new Error("Invalid email or password");
    }
    const authUser: AuthUser = {
      uid: user.uid,
      email: user.email,
      displayName: email.split("@")[0]
    };
    currentMockUser = authUser;
    localStorage.setItem("bloomher_auth_session", JSON.stringify(authUser));
    notifyObservers();
    return authUser;
  }
}

// Sign in with Google
export async function signInWithGooglePopup(): Promise<AuthUser> {
  if (!isMockMode && authInstance) {
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(authInstance, provider);
      
      const authUser: AuthUser = {
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: cred.user.displayName
      };

      // Check if user already has a document under /users/{uid}
      const existingProfile = await fbGetDoc(fbDoc(dbInstance!, "users", cred.user.uid));
      if (!existingProfile.exists()) {
        await initializeUserDocument(
          cred.user.uid, 
          cred.user.email || "", 
          cred.user.displayName || (cred.user.email ? cred.user.email.split("@")[0] : "Google User")
        );
      }

      return authUser;
    } catch (err: any) {
      throw new Error(err.message || "Google sign in failed");
    }
  } else {
    // Simulator
    const uid = "sim_google_" + Math.random().toString(36).substring(2, 11);
    const email = "google.user@example.com";
    const displayName = "Google User";

    const authUser: AuthUser = {
      uid,
      email,
      displayName
    };

    // Automatically create a new document for simulator Google sign-in
    await initializeUserDocument(uid, email, displayName);

    currentMockUser = authUser;
    localStorage.setItem("bloomher_auth_session", JSON.stringify(authUser));
    notifyObservers();
    return authUser;
  }
}

// Sign out
export async function signOutUser(): Promise<void> {
  if (!isMockMode && authInstance) {
    await fbSignOut(authInstance);
  }
  currentMockUser = null;
  localStorage.removeItem("bloomher_auth_session");
  notifyObservers();
}

// Auth State Changed listener
export function onAuthChanged(callback: AuthObserver): () => void {
  authObservers.add(callback);
  
  // Call initially
  callback(getCurrentUser());

  let unsubscribeReal: (() => void) | null = null;
  if (!isMockMode && authInstance) {
    unsubscribeReal = fbOnAuthStateChanged(authInstance, (fbUser) => {
      if (fbUser) {
        callback({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName
        });
      } else {
        callback(currentMockUser);
      }
    });
  }

  return () => {
    authObservers.delete(callback);
    if (unsubscribeReal) {
      unsubscribeReal();
    }
  };
}

// --- FIRESTORE PERSISTENT STORAGE HELPERS ---

// Fetch user profile from Firestore or Simulator (localStorage)
export async function fetchProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid);
      const snapshot = await fbGetDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data() as UserProfile;
      }
      return null;
    } catch (err) {
      console.error("Firestore read error:", err);
      // Fallback to local profile
      return fetchLocalProfileFallback(uid);
    }
  } else {
    return fetchLocalProfileFallback(uid);
  }
}

function fetchLocalProfileFallback(uid: string): UserProfile | null {
  const saved = localStorage.getItem(`bloomher_profile_${uid}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
}

// Save user profile to Firestore or Simulator (localStorage)
export async function saveProfileToFirestore(uid: string, profile: UserProfile): Promise<void> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid);
      await fbSetDoc(docRef, profile, { merge: true });
    } catch (err) {
      console.error("Firestore write error:", err);
      saveLocalProfileFallback(uid, profile);
    }
  } else {
    saveLocalProfileFallback(uid, profile);
  }
}

function saveLocalProfileFallback(uid: string, profile: UserProfile) {
  localStorage.setItem(`bloomher_profile_${uid}`, JSON.stringify(profile));
}

// Fetch Daily Log from Firestore or Simulator (localStorage)
export async function fetchDailyLogFromFirestore(uid: string, date: string): Promise<DailyLog | null> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "dailyLogs", date);
      const snapshot = await fbGetDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data() as DailyLog;
      }
      return null;
    } catch (err) {
      console.error("Firestore log read error:", err);
      return fetchLocalDailyLogFallback(uid, date);
    }
  } else {
    return fetchLocalDailyLogFallback(uid, date);
  }
}

function fetchLocalDailyLogFallback(uid: string, date: string): DailyLog | null {
  const saved = localStorage.getItem(`bloomher_log_${uid}_${date}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
}

// Save Daily Log to Firestore or Simulator (localStorage)
export async function saveDailyLogToFirestore(uid: string, date: string, log: DailyLog): Promise<void> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "dailyLogs", date);
      await fbSetDoc(docRef, log, { merge: true });
    } catch (err) {
      console.error("Firestore log write error:", err);
      saveLocalDailyLogFallback(uid, date, log);
    }
  } else {
    saveLocalDailyLogFallback(uid, date, log);
  }
}

function saveLocalDailyLogFallback(uid: string, date: string, log: DailyLog) {
  localStorage.setItem(`bloomher_log_${uid}_${date}`, JSON.stringify(log));
}

// --- MEDICAL EMERGENCY CARE FIRESTORE HELPERS ---

export async function fetchEmergencyFromFirestore(uid: string): Promise<MedicalEmergency | null> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "emergency", "data");
      const snapshot = await fbGetDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data() as MedicalEmergency;
      }
      return null;
    } catch (err) {
      console.error("Firestore emergency read error:", err);
      return fetchLocalEmergencyFallback(uid);
    }
  } else {
    return fetchLocalEmergencyFallback(uid);
  }
}

function fetchLocalEmergencyFallback(uid: string): MedicalEmergency | null {
  const saved = localStorage.getItem(`bloomher_emergency_${uid}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
}

export async function saveEmergencyToFirestore(uid: string, data: MedicalEmergency): Promise<void> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "emergency", "data");
      await fbSetDoc(docRef, data, { merge: true });
    } catch (err) {
      console.error("Firestore emergency write error:", err);
      saveLocalEmergencyFallback(uid, data);
    }
  } else {
    saveLocalEmergencyFallback(uid, data);
  }
}

function saveLocalEmergencyFallback(uid: string, data: MedicalEmergency) {
  localStorage.setItem(`bloomher_emergency_${uid}`, JSON.stringify(data));
}

// --- REDEEMED PRODUCTS FIRESTORE HELPERS ---

export async function fetchRedeemedFromFirestore(uid: string): Promise<any[]> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "redeemedProducts", "list");
      const snapshot = await fbGetDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data().items || [];
      }
      return [];
    } catch (err) {
      console.error("Firestore redeemed read error:", err);
      return fetchLocalRedeemedFallback(uid);
    }
  } else {
    return fetchLocalRedeemedFallback(uid);
  }
}

function fetchLocalRedeemedFallback(uid: string): any[] {
  const saved = localStorage.getItem(`bloomher_redeemed_${uid}`);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [];
}

export async function saveRedeemedToFirestore(uid: string, items: any[]): Promise<void> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "users", uid, "redeemedProducts", "list");
      await fbSetDoc(docRef, { items }, { merge: true });
    } catch (err) {
      console.error("Firestore redeemed write error:", err);
      saveLocalRedeemedFallback(uid, items);
    }
  } else {
    saveLocalRedeemedFallback(uid, items);
  }
}

function saveLocalRedeemedFallback(uid: string, items: any[]) {
  localStorage.setItem(`bloomher_redeemed_${uid}`, JSON.stringify(items));
}

// --- COMMUNITY POSTS FIRESTORE HELPERS ---

export async function fetchCommunityPostsFromFirestore(): Promise<CommunityPost[]> {
  if (!isMockMode && dbInstance) {
    try {
      const colRef = collection(dbInstance, "community");
      const q = query(colRef, orderBy("timestamp", "desc"), limit(50));
      const querySnapshot = await getDocs(q);
      const posts: CommunityPost[] = [];
      querySnapshot.forEach((doc) => {
        posts.push({ id: doc.id, ...doc.data() } as CommunityPost);
      });
      return posts;
    } catch (err) {
      console.error("Firestore community read error, using local fallback:", err);
      return fetchLocalCommunityFallback();
    }
  } else {
    return fetchLocalCommunityFallback();
  }
}

function fetchLocalCommunityFallback(): CommunityPost[] {
  const saved = localStorage.getItem("bloomher_community_posts");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [];
}

export async function saveCommunityPostToFirestore(post: CommunityPost): Promise<void> {
  if (!isMockMode && dbInstance) {
    try {
      const docRef = fbDoc(dbInstance, "community", post.id);
      await fbSetDoc(docRef, post);
    } catch (err) {
      console.error("Firestore community write error:", err);
      saveLocalCommunityFallback(post);
    }
  } else {
    saveLocalCommunityFallback(post);
  }
}

function saveLocalCommunityFallback(post: CommunityPost) {
  const current = fetchLocalCommunityFallback();
  const updated = [post, ...current.filter(p => p.id !== post.id)];
  localStorage.setItem("bloomher_community_posts", JSON.stringify(updated));
}
