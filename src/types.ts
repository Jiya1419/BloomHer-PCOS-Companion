export interface UserProfile {
  name: string;
  email?: string;
  age: number;
  height: number;
  weight: number;
  bmi: number;
  goalWeight: number;
  country: string;
  foodPreference: string;
  allergies: string;
  medicalConditions: string;
  symptoms: string[];
  sleepHours: number;
  activityLevel: string;
  dailyWaterIntake: number;
  currentExerciseRoutine: string;
  foodsLikes: string;
  foodsDislikes: string;
  budgetForFood: string;
  goals: string[];
  points: number;
}

export interface DailyLog {
  date: string;
  waterIntake: number;
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  sleepHours: number;
  steps: number;
  completedHabits: string[];
  mood: string;
  flow: string;
  cravings: string;
  painLevel: number;
  symptomsLogged: string[];
  meals: {
    breakfast?: boolean;
    lunch?: boolean;
    dinner?: boolean;
    snack?: boolean;
  };
  foodItems: any[];
}

export interface CommunityPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  likedBy: string[];
  comments: { id: string; author: string; content: string; timestamp: string }[];
  tags: string[];
}

export interface StoreProduct {
  id: string;
  name: string;
  category: "product" | "coupon";
  pointsCost: number;
  image: string;
  desc: string;
}

export interface DoctorContact {
  doctorName: string;
  doctorSpecialty: string;
  doctorPhone: string;
  doctorEmail: string;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  timing: string;
}

export interface MedicalReport {
  id: string;
  title: string;
  date: string;
  summary: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface MedicalEmergency {
  doctorName: string;
  doctorSpecialty: string;
  doctorPhone: string;
  doctorEmail: string;
  medicines: Medicine[];
  medicalReports: MedicalReport[];
  emergencyContacts: EmergencyContact[];
}
