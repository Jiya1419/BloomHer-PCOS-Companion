import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// --- DATABASE STATE (JSON based for persistence in container runtime) ---
const DB_FILE = path.join(process.cwd(), "db.json");

interface UserProfile {
  name: string;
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
  dailyWaterIntake: number; // Goal in ml
  currentExerciseRoutine: string;
  foodsLikes: string;
  foodsDislikes: string;
  budgetForFood: string;
  goals: string[];
  points: number;
}

interface DailyLog {
  date: string; // YYYY-MM-DD
  waterIntake: number; // ml consumed
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  sleepHours: number;
  steps: number;
  completedHabits: string[]; // ['water', 'walking', 'workout', 'yoga', 'meditation', 'medicine', 'supplements', 'sleep']
  mood: string;
  flow: string;
  cravings: string;
  painLevel: number; // 1-10
  symptomsLogged: string[];
  meals: {
    breakfast?: boolean;
    lunch?: boolean;
    dinner?: boolean;
    snack?: boolean;
  };
  foodItems: any[]; // List of analyzed food items
}

interface CommunityPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  likedBy: string[]; // Anonymous token list
  comments: { id: string; author: string; content: string; timestamp: string }[];
  tags: string[];
}

interface MedicalEmergency {
  doctorName: string;
  doctorSpecialty: string;
  doctorPhone: string;
  doctorEmail: string;
  medicines: { id: string; name: string; dosage: string; timing: string }[];
  medicalReports: { id: string; title: string; date: string; summary: string }[];
  emergencyContacts: { name: string; relationship: string; phone: string }[];
}

interface DbSchema {
  profile: UserProfile | null;
  dailyLogs: { [date: string]: DailyLog };
  communityPosts: CommunityPost[];
  redeemedProducts: { id: string; productName: string; costPoints: number; redeemedAt: string }[];
  emergency: MedicalEmergency;
}

// Initial seed database
const defaultDb: DbSchema = {
  profile: null,
  dailyLogs: {},
  communityPosts: [
    {
      id: "1",
      author: "Anonymous Butterfly",
      content: "Sharing some hope! After 6 months of gluten-free / low GI diets and yoga daily, I finally got my period naturally! Don't lose hope girls, we got this! 🌸💖",
      timestamp: "2026-07-15T18:30:00Z",
      likes: 24,
      likedBy: [],
      comments: [
        {
          id: "101",
          author: "Anonymous Sunflower",
          content: "Oh wow! That is amazing. Did you do high intensity workout or just yoga?",
          timestamp: "2026-07-15T19:00:00Z"
        },
        {
          id: "102",
          author: "Anonymous Butterfly",
          content: "Mostly slow weighted workouts and restorative yoga! Heavy HIIT was spiking my cortisol.",
          timestamp: "2026-07-15T19:30:00Z"
        }
      ],
      tags: ["Success Story", "Diet", "Yoga"]
    },
    {
      id: "2",
      author: "Anonymous Lotus",
      content: "Does anyone else suffer from crazy sugar cravings right before their predicted cycle? Any tips on PCOS-friendly snacks? 🍫😭",
      timestamp: "2026-07-14T10:00:00Z",
      likes: 12,
      likedBy: [],
      comments: [
        {
          id: "201",
          author: "Anonymous Rose",
          content: "Apple slices with peanut butter and cinnamon helps me! Cinnamon is also great for insulin sensitivity.",
          timestamp: "2026-07-14T10:45:00Z"
        },
        {
          id: "202",
          author: "Anonymous Orchid",
          content: "Chia pudding made with almond milk and berries! Tastes super sweet but doesn't spike sugar.",
          timestamp: "2026-07-14T11:15:00Z"
        }
      ],
      tags: ["Cravings", "SnackTips", "InsulinResistance"]
    }
  ],
  redeemedProducts: [],
  emergency: {
    doctorName: "Dr. Elena Vance",
    doctorSpecialty: "Reproductive Endocrinologist & Gynecologist",
    doctorPhone: "+1 (555) 019-2834",
    doctorEmail: "dr.vance@herhealth.org",
    medicines: [
      { id: "1", name: "Metformin", dosage: "500mg", timing: "With Dinner" },
      { id: "2", name: "Myo-Inositol", dosage: "2000mg", timing: "Before Breakfast" }
    ],
    medicalReports: [
      { id: "r1", title: "Pelvic Ultrasound Report", date: "2026-05-12", summary: "Polycystic appearance in left and right ovaries, 12+ small follicles on each. Normal uterine outline." },
      { id: "r2", title: "Hormone Panel Blood Test", date: "2026-05-14", summary: "LH/FSH ratio of 3:1 (indicated PCOS), elevated total testosterone (85 ng/dL), moderate insulin resistance." }
    ],
    emergencyContacts: [
      { name: "Sarah Jenkins", relationship: "Sister", phone: "+1 (555) 014-9988" },
      { name: "Marcus Thompson", relationship: "Partner", phone: "+1 (555) 012-3456" }
    ]
  }
};

function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultDb, null, 2));
      return defaultDb;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading db.json, returning default db:", error);
    return defaultDb;
  }
}

function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing to db.json:", error);
  }
}

// --- GEMINI CLIENT LAZY INITIALIZATION ---
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini Client successfully initialized server-side.");
    } else {
      console.warn("GEMINI_API_KEY is not configured or placeholder. Falling back to rule-based system.");
    }
  }
  return aiClient;
}

// --- API ROUTES ---

// 1. Onboarding & Profile
app.post("/api/onboarding", (req, res) => {
  const profileData: UserProfile = req.body;
  const db = readDb();
  db.profile = {
    ...profileData,
    points: 150 // Welcome bonus!
  };
  writeDb(db);
  res.json({ success: true, profile: db.profile });
});

app.get("/api/profile", (req, res) => {
  const db = readDb();
  res.json({ profile: db.profile });
});

app.post("/api/profile", (req, res) => {
  const db = readDb();
  if (!db.profile) {
    return res.status(400).json({ error: "No profile found. Please onboard first." });
  }
  db.profile = { ...db.profile, ...req.body };
  writeDb(db);
  res.json({ success: true, profile: db.profile });
});

// 2. Daily Logs (Habits, symptoms, water)
app.get("/api/logs/:date", (req, res) => {
  const { date } = req.params; // YYYY-MM-DD
  const db = readDb();
  
  if (!db.dailyLogs[date]) {
    // Return empty log template
    const defaultLog: DailyLog = {
      date,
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
    return res.json({ log: defaultLog });
  }
  res.json({ log: db.dailyLogs[date] });
});

app.post("/api/logs/:date", (req, res) => {
  const { date } = req.params;
  const updateData: Partial<DailyLog> = req.body;
  const db = readDb();
  
  const currentLog = db.dailyLogs[date] || {
    date,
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

  const completedBefore = currentLog.completedHabits.length;
  
  // Apply changes
  db.dailyLogs[date] = {
    ...currentLog,
    ...updateData,
    meals: { ...currentLog.meals, ...(updateData.meals || {}) },
    completedHabits: updateData.completedHabits || currentLog.completedHabits,
    symptomsLogged: updateData.symptomsLogged || currentLog.symptomsLogged,
    foodItems: updateData.foodItems || currentLog.foodItems
  };

  // Gamification: Each completed habit adds 5 points
  const completedAfter = db.dailyLogs[date].completedHabits.length;
  const diff = completedAfter - completedBefore;
  if (diff !== 0 && db.profile) {
    db.profile.points = Math.max(0, db.profile.points + (diff * 5));
  }

  writeDb(db);
  res.json({ success: true, log: db.dailyLogs[date], points: db.profile?.points || 0 });
});

// 3. AI Coach Chat
app.post("/api/chat", async (req, res) => {
  const { messages, profile } = req.body; // Array of { role: 'user'|'model', content: string } and user profile
  const lastUserMessage = messages[messages.length - 1]?.content;

  if (!lastUserMessage) {
    return res.status(400).json({ error: "Missing message content." });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      const profileInfo = profile ? `User Info: Age ${profile.age}, Height ${profile.height}cm, Weight ${profile.weight}kg, Symptoms: ${profile.symptoms ? profile.symptoms.join(", ") : ""}, Goals: ${profile.goals ? profile.goals.join(", ") : ""}, Diet Pref: ${profile.foodPreference || ""}.` : '';

      const systemInstruction = `You are "BloomHer Coach", a senior expert clinical nutritionist, endocrinology specialist, and empathetic PCOS/PCOD health coach. 
Your goal is to guide women suffering from PCOS to improve their symptoms naturally using evidence-based nutrition, lifestyle tweaks, slow weighted training, and clean living.
Always be extremely welcoming, reassuring, positive, empathetic, and clear. Avoid harsh or stressful language. High stress levels raise cortisol, which worsens PCOS!
${profileInfo}
Answer questions concisely but with scientific backing. Highlight PCOS-friendly nutrients like Magnesium, Zinc, Inositol, Spearmint Tea, Berberine, high protein, and high-fiber/low-GI choices where appropriate. Do not recommend hard fasting or extreme keto unless specifically requested; prefer low-glycemic, blood sugar balancing recommendations. Keep formatting readable and structured using friendly bullet points.`;

      // Structure messages for SDK
      const history = messages.slice(0, messages.length - 1).map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : msg.role,
        parts: [{ text: msg.content }]
      }));

      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction,
          temperature: 0.7,
        },
        history
      });

      const response = await chat.sendMessage({ message: lastUserMessage });
      return res.json({ response: response.text });
    } catch (error) {
      console.error("Gemini API Error in /api/chat:", error);
      // Fallback to rules-based chatbot response if Gemini throws error
    }
  }

  // Smart Keyword Rules-based fallback
  const query = lastUserMessage.toLowerCase();
  let answer = "I'm here to support you on your PCOS journey! Focus on slow, consistent changes in your nutrition and activity. Do you have a specific question about diet, bloating, cravings, or exercise?";

  if (query.includes("mango")) {
    answer = "✨ **Can I eat Mango with PCOS?** \n\nYes, you absolutely can enjoy mangoes! While mango is a sweet tropical fruit with a moderate Glycemic Index (GI), you don't need to eliminate it. \n\n💡 **PCOS Power Tips for Mango:**\n* **Pair it with Protein or Fats:** Never eat mango alone on an empty stomach. Pair sliced mango with Greek yogurt, organic walnuts, or pumpkin seeds. This slows down sugar absorption and prevents insulin spikes.\n* **Portion Control:** Stick to 1/2 a cup of fresh diced mango at a time.\n* **Timing:** Eat it as a morning snack or post-workout rather than right before bed.";
  } else if (query.includes("sugar") || query.includes("craving")) {
    answer = "🍫 **Why am I craving sugar with PCOS?**\n\nIntense sugar cravings are one of the most common signs of **insulin resistance** in PCOS. When your cells block insulin, your body cannot efficiently absorb glucose for energy. This tricks your brain into thinking you are starving, triggering emergency cravings for quick-energy carbs and sugar!\n\n🌿 **Scientifically Backed Tips to Stop PCOS Sugar Cravings:**\n1. **Myo-Inositol:** Taking Myo-Inositol supplements helps sensitize cells to insulin, dramatically cutting cravings in 2-4 weeks.\n2. **High-Protein Breakfast:** Eat 30g of protein within 90 minutes of waking (e.g., eggs, tofu scramble, protein smoothie). This stabilizes blood sugar for the whole day!\n3. **Cinnamon:** Sprinkle Ceylon cinnamon onto snacks or teas. It behaves similarly to insulin in blood sugar clearance.\n4. **Hydration & Sleep:** Sleep deprivation spikes cortisol and ghrelin (the hunger hormone), causing severe sugar cravings.";
  } else if (query.includes("banana")) {
    answer = "🍌 **Are bananas good for PCOS?**\n\nYes, bananas are highly beneficial! They are a fantastic source of **Potassium, Vitamin B6, and Magnesium** (which helps combat bloating, muscle fatigue, and stress). \n\n⚠️ **However, bananas do contain fast-acting carbohydrates:**\n* Prefer **slightly green bananas**, as they are packed with **resistant starch** which acts as prebiotic fiber and doesn't spike insulin!\n* Avoid overripe bananas, as their starch turns to pure sugar.\n* Pair your banana with rich healthy fats like peanut butter, almond butter, or chia seeds to buffer blood glucose.";
  } else if (query.includes("exercise") || query.includes("workout") || query.includes("gym")) {
    answer = "🏋️‍♀️ **What exercise is best for PCOS?**\n\nWhen managing PCOS, the *type* of exercise matters immensely. High-intensity cardio (like intense spinning or prolonged HIIT) can spike cortisol (stress hormone), which can worsen hormonal imbalances and trigger weight storage.\n\n🌟 **The PCOS Exercise Tier List:**\n1. **Strength Training / Resistance Training (Highly Recommended):** Building lean muscle mass increases your baseline insulin sensitivity, allowing your body to burn glucose efficiently even at rest.\n2. **Walking (Zone 1/2 cardio):** Aim for 8,000-10,000 steps daily. A brief 10-minute walk *immediately after* meals works wonders for clearing post-meal blood glucose.\n3. **Yoga & Pilates:** Excellent for lowering cortisol, reducing inflammation, and improving mental wellness.\n4. **Restorative HIIT:** Limit HIIT to 1-2 times per week max, and keep sessions under 20 minutes with plenty of rest.";
  } else if (query.includes("period") || query.includes("menstruation")) {
    answer = "🩸 **What should I eat during my period?**\n\nYour body's hormonal and energetic needs shift during your menstrual phase. With PCOS, we want to focus on **anti-inflammatory, warming, and iron-dense** choices:\n\n🍵 **Menstrual Cycle Diet Plan:**\n* **Iron & Vitamin C:** Warm lentil soups, organic spinach salads dressed with lemon juice (Vitamin C helps absorb plant iron).\n* **Healthy Omega-3s:** Salmon, walnuts, chia seeds, flaxseeds. These help reduce prostaglandins, alleviating menstrual pain and cramps.\n* **Spearmint Tea:** Enjoy 1-2 cups of spearmint tea daily to keep androgens (male hormones) balanced.\n* **Avoid cold foods:** Stick to warm, comforting meals like stews, teas, and cooked vegetables to help relax uterine muscles.";
  } else if (query.includes("weight") || query.includes("gain") || query.includes("lose")) {
    answer = "⚖️ **Why am I gaining weight and how can I lose it with PCOS?**\n\nPCOS weight gain is primarily driven by **Insulin Resistance** and **Chronic Low-Grade Inflammation**. High insulin levels lock body fat away, preventing it from being burned for energy. \n\n🌱 **The PCOS Weight Management Strategy:**\n* **Do NOT crash diet:** Starving yourself slows your thyroid, spikes cortisol, and causes rebound weight gain. Focus on *adding* nutrients, not starving.\n* **Glucose Trick Order:** Always eat fiber first, then protein/fats, and carbohydrates last during meals. This flattens glucose curves up to 75%!\n* **Manage Chronic Stress:** Prioritize 8 hours of sleep and meditation. Elevated cortisol keeps abdominal fat stored.\n* **Supplement Support:** Talk to your doctor about Myo-Inositol, Magnesium, and Vitamin D3 (which 85% of women with PCOS are deficient in!).";
  }

  res.json({ response: answer });
});

// 4. Predict Cycle (AI logic using Gemini or rule-based fallback)
app.post("/api/predict-cycle", async (req, res) => {
  const { lastPeriodDate, cycleLengthDays } = req.body; // e.g. "2026-07-01", 32
  const cycleLength = parseInt(cycleLengthDays) || 30;
  
  const lastPeriod = new Date(lastPeriodDate || new Date().toISOString().split("T")[0]);
  
  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Given that a woman's last period started on ${lastPeriod.toISOString().split("T")[0]} and her typical PCOS cycle length is ${cycleLength} days.
Predict:
1. The exact starting date of her next period (YYYY-MM-DD).
2. The exact ovulation date (YYYY-MM-DD) which typically occurs around 14 days before the next period starts.
3. The 5-day fertility window start and end dates (YYYY-MM-DD).
4. Short, highly customized, empathetic hormonal health tip for this cycle phase.

Output ONLY a JSON object matching this schema:
{
  "nextPeriodDate": "YYYY-MM-DD",
  "ovulationDate": "YYYY-MM-DD",
  "fertilityWindowStart": "YYYY-MM-DD",
  "fertilityWindowEnd": "YYYY-MM-DD",
  "cycleTip": "string"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.1
        }
      });

      const parsed = JSON.parse(response.text.trim());
      return res.json(parsed);
    } catch (error) {
      console.error("Gemini Cycle Predict error, falling back:", error);
    }
  }

  // Fallback calculation
  const nextPeriod = new Date(lastPeriod.getTime());
  nextPeriod.setDate(lastPeriod.getDate() + cycleLength);

  const ovulation = new Date(nextPeriod.getTime());
  ovulation.setDate(nextPeriod.getDate() - 14);

  const fertStart = new Date(ovulation.getTime());
  fertStart.setDate(ovulation.getDate() - 4);

  const fertEnd = new Date(ovulation.getTime());
  fertEnd.setDate(ovulation.getDate() + 1);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  res.json({
    nextPeriodDate: formatDate(nextPeriod),
    ovulationDate: formatDate(ovulation),
    fertilityWindowStart: formatDate(fertStart),
    fertilityWindowEnd: formatDate(fertEnd),
    cycleTip: "Because PCOS cycles can be irregular, tracking your basal body temperature (BBT) and cervical mucus can provide real-time accuracy alongside calendar prediction! Keep hydrating."
  });
});

// 5. Generate Diet Plan (AI generated daily PCOS nutrition or rule-based fallback)
app.post("/api/generate-diet", async (req, res) => {
  const { profile } = req.body;
  if (!profile) {
    return res.status(400).json({ error: "Please complete onboarding profile first." });
  }

  const { name, age, height, weight, bmi, goalWeight, foodPreference, allergies, medicalConditions, symptoms, budgetForFood, goals } = profile;

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Generate a single-day premium, scientific PCOS/PCOD anti-inflammatory meal plan for a user named ${name}:
User Context:
- Age: ${age}, Height: ${height}cm, Weight: ${weight}kg, Goal: ${goals.join(", ")}
- Food Preference: ${foodPreference}, Allergies: ${allergies || "None"}, Medical Conditions: ${medicalConditions || "PCOS"}
- Symptoms: ${symptoms.join(", ")}, Food Budget: ${budgetForFood}

Generate:
1. Breakfast: Name, description, scientific benefit for PCOS.
2. Morning Snack: Name, description, scientific benefit for PCOS.
3. Lunch: Name, description, scientific benefit for PCOS.
4. Evening Snack: Name, description, scientific benefit for PCOS.
5. Dinner: Name, description, scientific benefit for PCOS.
6. Daily Target Macros: Calories (kcal), Protein (g), Fiber (g), Water Goal (ml).
7. One lifestyle/exercise recommendations.

Output ONLY a JSON object matching this schema:
{
  "breakfast": { "name": "string", "desc": "string", "benefit": "string" },
  "morningSnack": { "name": "string", "desc": "string", "benefit": "string" },
  "lunch": { "name": "string", "desc": "string", "benefit": "string" },
  "eveningSnack": { "name": "string", "desc": "string", "benefit": "string" },
  "dinner": { "name": "string", "desc": "string", "benefit": "string" },
  "targets": { "calories": number, "protein": number, "fiber": number, "water": number },
  "recommendations": { "exercise": "string", "sleep": "string" }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8 // high temp for everyday variation
        }
      });

      const parsed = JSON.parse(response.text.trim());
      return res.json(parsed);
    } catch (error) {
      console.error("Gemini Diet generation error, using fallback:", error);
    }
  }

  // Pre-configured scientific PCOS diets rotating based on day
  const plans = [
    {
      breakfast: {
        name: "Avocado & Spinach Omelet with Pumpkin Seeds",
        desc: "Two organic omega-3 eggs, half an avocado, baby spinach, sauteed in coconut oil and topped with a tablespoon of roasted raw pumpkin seeds.",
        benefit: "Eggs provide choline and clean proteins to stabilize morning insulin. Spinach and avocado offer magnesium and healthy fats, while pumpkin seeds provide vital Zinc for follicular health."
      },
      morningSnack: {
        name: "Cinnamon & Walnut Chia Seed Pudding",
        desc: "Chia seeds soaked in organic almond milk, sprinkled with high-grade Ceylon cinnamon and crushed raw walnut halves.",
        benefit: "Chia seeds are loaded with soluble fiber to prevent glucose spikes. Walnuts support reproductive hormones, and cinnamon enhances cellular insulin sensitivity."
      },
      lunch: {
        name: "Mediterranean Quinoa Bowl with Baked Salmon",
        desc: "Baked wild-caught salmon fillet on a bed of cooked red quinoa, cucumber, cherry tomatoes, olives, dressed with cold-pressed extra virgin olive oil and lemon.",
        benefit: "Quinoa is a low-glycemic complex carbohydrate. Salmon contains abundant Omega-3 fatty acids which lower clinical systemic inflammation and balance androgens."
      },
      eveningSnack: {
        name: "Organic Celery Sticks with Creamy Almond Butter",
        desc: "Crunchy fresh celery ribs stuffed with raw, unsalted, stone-ground almond butter.",
        benefit: "Celery has near-zero glycemic impact and provides hydration. Almonds supply monounsaturated fats which improve cholesterol profiles in PCOS."
      },
      dinner: {
        name: "Lemon Herb Turmeric Chicken & Roasted Broccoli",
        desc: "Pan-roasted free-range chicken breast seasoned with anti-inflammatory turmeric, oregano, and lemon juice, served alongside steamed or roasted broccoli florets.",
        benefit: "Turmeric contains curcumin, which actively dampens chronic inflammation. Chicken provides clean essential amino acids for repair, and broccoli is rich in DIM (diindolylmethane) which supports healthy estrogen metabolism."
      },
      targets: { calories: 1550, protein: 92, fiber: 34, water: 2500 },
      recommendations: {
        exercise: "30-minute slow, heavy resistance training focusing on lower body squats and lunges. End with a 10-minute post-meal walk.",
        sleep: "Aim for 8.5 hours of dark-room sleep. Disconnect screens 1 hour before bed to lower evening cortisol."
      }
    },
    {
      breakfast: {
        name: "PCOS Green Power Protein Smoothie",
        desc: "Organic vegan pea/hemp protein powder, unsweetened almond milk, organic baby kale, half a green banana, 1 tablespoon ground flaxseed, and a pinch of ginger.",
        benefit: "Kale provides folate and antioxidants. Flaxseeds contain lignans which bind to excess circulating testosterone. Pea protein stabilizes blood sugar."
      },
      morningSnack: {
        name: "Handful of Organic Sprouted Pumpkin Seeds & Berries",
        desc: "1/4 cup of raw pumpkin seeds paired with 1/2 cup of organic wild blueberries.",
        benefit: "Wild blueberries have some of the highest antioxidant profiles. Pumpkin seeds provide critical zinc and plant-based iron to combat PCOS hair fall."
      },
      lunch: {
        name: "Warming Lentil & Vegetable Stew",
        desc: "Brown lentils slow-cooked with carrots, celery, spinach, ginger, and turmeric, served with a side of microgreens.",
        benefit: "Lentils are an outstanding source of both plant-based protein and prebiotic fiber, crucial for gut health and regular bowel motions which excrete used hormones."
      },
      eveningSnack: {
        name: "Boiled Egg with Sea Salt and Cucumber Slices",
        desc: "One hard-boiled egg sliced, sprinkled with kelp powder or pink salt, paired with cold crisp cucumber slices.",
        benefit: "High-protein snack with low calorie density. Provides immediate amino acids to stave off pre-dinner cortisol spikes."
      },
      dinner: {
        name: "Baked Garlic Cod with Steamed Asparagus & Mashed Cauliflower",
        desc: "Fresh wild cod baked with garlic and dill, paired with steamed asparagus spears and cauliflower mashed with a teaspoon of extra virgin olive oil.",
        benefit: "Cod is rich in Selenium and iodine which support thyroid function. Cauliflower acts as an excellent low-carb substitute for potatoes, keeping insulin low."
      },
      targets: { calories: 1480, protein: 88, fiber: 38, water: 2700 },
      recommendations: {
        exercise: "Restorative Hatha Yoga or Pilates class (35-45 minutes) focusing on hip openers and deep diaphragmatic breathing.",
        sleep: "Take a warm magnesium bath (epsom salt) 2 hours before bed to relax your nervous system."
      }
    }
  ];

  // Rotate based on current day of week
  const dayIndex = new Date().getDay() % plans.length;
  res.json(plans[dayIndex]);
});

// 6. Detect Food (Gemini image vision API or rule-based fallback)
app.post("/api/detect-food", async (req, res) => {
  const { imageBase64, preselectedType } = req.body;

  const ai = getGeminiClient();
  if (ai && imageBase64) {
    try {
      const imagePart = {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64
        }
      };
      const textPart = {
        text: `Analyze this meal image for a user with PCOS.
Determine:
1. Name of the detected dish.
2. Approximate nutritional counts: Calories (kcal), Protein (g), Carbohydrates (g), Fats (g).
3. A "healthyScore" from 1 to 10 based on how suitable it is for a PCOS diet (low glycemic index, high protein/fiber, anti-inflammatory, healthy fats are rated higher).
4. Short explanation of why it is good or what to swap to make it better (e.g. "Replace white rice with cauliflower rice to prevent insulin spike").

Output ONLY a JSON object:
{
  "foodName": "string",
  "calories": number,
  "protein": number,
  "carbs": number,
  "fat": number,
  "healthyScore": number,
  "pcosReview": "string"
}`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: { responseMimeType: "application/json", temperature: 0.1 }
      });

      const parsed = JSON.parse(response.text.trim());
      return res.json(parsed);
    } catch (error) {
      console.error("Gemini Food Detection Error:", error);
    }
  }

  // Preselected/Upload Fallback profiles
  const foodDatabase: { [key: string]: any } = {
    avocado_salad: {
      foodName: "Avocado, Chickpea & Spinach Power Salad",
      calories: 380,
      protein: 14,
      carbs: 28,
      fat: 22,
      healthyScore: 9.5,
      pcosReview: "Excellent low-GI meal! Chickpeas provide slow-burning fiber and protein, and avocado delivers monounsaturated fats that lower insulin. To make it even better, add boiled egg or grilled chicken."
    },
    chia_pudding: {
      foodName: "Almond Milk Chia Seed Pudding with Berries",
      calories: 220,
      protein: 6,
      carbs: 18,
      fat: 14,
      healthyScore: 9.0,
      pcosReview: "Brilliant breakfast or snack choice! Chia seeds are packed with Omega-3 and fiber, helping to optimize insulin and bowel regularity. Berries supply antioxidants to fight systemic inflammation."
    },
    salmon_quinoa: {
      foodName: "Mediterranean Pan-Seared Salmon & Quinoa Bowl",
      calories: 520,
      protein: 42,
      carbs: 35,
      fat: 24,
      healthyScore: 10.0,
      pcosReview: "A gold standard PCOS meal! Salmon reduces testosterone levels and clinical inflammation. Quinoa represents an incredibly rich fiber/protein seed that manages blood sugars beautifully."
    },
    berry_smoothie: {
      foodName: "Antioxidant Berry Protein Shake",
      calories: 290,
      protein: 26,
      carbs: 22,
      fat: 8,
      healthyScore: 8.5,
      pcosReview: "Highly recommended post-workout fuel. Protein powder stops blood sugar spikes from the berries. Make sure your protein powder is dairy-free and soy-free if you are sensitive to them."
    },
    default: {
      foodName: "Anti-Inflammatory Grilled Chicken with Broccolini",
      calories: 420,
      protein: 38,
      carbs: 12,
      fat: 16,
      healthyScore: 9.0,
      pcosReview: "Terrific clean source of muscle-building protein paired with sulfur-rich brassica vegetables which actively speed up estrogen detox. Highly beneficial for insulin resistance."
    }
  };

  const matched = foodDatabase[preselectedType || "default"] || foodDatabase.default;
  res.json(matched);
});

// 7. Community anonymous board
app.get("/api/community", (req, res) => {
  const db = readDb();
  res.json({ posts: db.communityPosts });
});

app.post("/api/community", (req, res) => {
  const { content, tags } = req.body;
  if (!content) return res.status(400).json({ error: "Post content cannot be empty." });

  const db = readDb();
  const userName = db.profile?.name ? `Anonymous ${db.profile.name.split(" ")[0]}` : "Anonymous Warrior";
  
  const newPost: CommunityPost = {
    id: String(Date.now()),
    author: userName,
    content,
    timestamp: new Date().toISOString(),
    likes: 0,
    likedBy: [],
    comments: [],
    tags: tags || ["General"]
  };

  db.communityPosts.unshift(newPost);
  writeDb(db);
  res.json({ success: true, post: newPost });
});

app.post("/api/community/:id/like", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const post = db.communityPosts.find(p => p.id === id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const token = db.profile?.name || "anonymous";
  if (post.likedBy.includes(token)) {
    // Unlike
    post.likedBy = post.likedBy.filter(t => t !== token);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    // Like
    post.likedBy.push(token);
    post.likes += 1;
  }

  writeDb(db);
  res.json({ success: true, likes: post.likes, likedBy: post.likedBy });
});

app.post("/api/community/:id/comment", (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: "Comment content cannot be empty." });

  const db = readDb();
  const post = db.communityPosts.find(p => p.id === id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const commenter = db.profile?.name ? `Anonymous ${db.profile.name.split(" ")[0]}` : "Anonymous Warrior";
  const newComment = {
    id: String(Date.now()),
    author: commenter,
    content,
    timestamp: new Date().toISOString()
  };

  post.comments.push(newComment);
  writeDb(db);
  res.json({ success: true, comment: newComment });
});

// 8. Medical emergency and health reports
app.get("/api/emergency", (req, res) => {
  const db = readDb();
  res.json({ emergency: db.emergency });
});

app.post("/api/emergency/medicine", (req, res) => {
  const { name, dosage, timing } = req.body;
  if (!name) return res.status(400).json({ error: "Medicine name required" });

  const db = readDb();
  const newMed = {
    id: String(Date.now()),
    name,
    dosage: dosage || "1 tab",
    timing: timing || "Once daily"
  };
  db.emergency.medicines.push(newMed);
  writeDb(db);
  res.json({ success: true, medicines: db.emergency.medicines });
});

app.post("/api/emergency/report", (req, res) => {
  const { title, date, summary } = req.body;
  if (!title) return res.status(400).json({ error: "Report title required" });

  const db = readDb();
  const newRep = {
    id: String(Date.now()),
    title,
    date: date || new Date().toISOString().split("T")[0],
    summary: summary || ""
  };
  db.emergency.medicalReports.push(newRep);
  writeDb(db);
  res.json({ success: true, medicalReports: db.emergency.medicalReports });
});

app.post("/api/emergency/doctor", (req, res) => {
  const { doctorName, doctorSpecialty, doctorPhone, doctorEmail } = req.body;
  const db = readDb();
  db.emergency.doctorName = doctorName || db.emergency.doctorName;
  db.emergency.doctorSpecialty = doctorSpecialty || db.emergency.doctorSpecialty;
  db.emergency.doctorPhone = doctorPhone || db.emergency.doctorPhone;
  db.emergency.doctorEmail = doctorEmail || db.emergency.doctorEmail;
  writeDb(db);
  res.json({ success: true, emergency: db.emergency });
});

// 9. Store points redemption
app.post("/api/redeem", (req, res) => {
  const { productId, productName, costPoints } = req.body;
  const db = readDb();
  
  if (!db.profile) {
    return res.status(400).json({ error: "No profile found. Please onboard first." });
  }

  if (db.profile.points < costPoints) {
    return res.status(400).json({ error: `Insufficient reward points. You need ${costPoints} points, but you have ${db.profile.points} points.` });
  }

  // Deduct points
  db.profile.points -= costPoints;

  const redemption = {
    id: String(Date.now()),
    productName,
    costPoints,
    redeemedAt: new Date().toISOString()
  };

  db.redeemedProducts.push(redemption);
  writeDb(db);

  res.json({ success: true, points: db.profile.points, redemption });
});

app.get("/api/redeemed-products", (req, res) => {
  const db = readDb();
  res.json({ redeemedProducts: db.redeemedProducts });
});

// 10. AI Health Insights (Daily health score and personal review suggestions)
app.post("/api/generate-insights", async (req, res) => {
  const { date, log, profile } = req.body;
  
  if (!profile || !log) {
    return res.status(400).json({ error: "Profile and Daily Log are required for synthesis." });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `Perform an end-of-day health synthesis for a PCOS user named ${profile.name}:
Daily Tracking Data:
- Water Intake: ${log.waterIntake} ml (Goal: ${profile.dailyWaterIntake} ml)
- Sleep Hours: ${log.sleepHours} hours (Typical recommendation: 8 hours)
- Calories Consumed: ${log.caloriesConsumed} kcal
- Protein Consumed: ${log.proteinConsumed}g, Carbs: ${log.carbsConsumed}g, Fat: ${log.fatConsumed}g
- Completed Habits: ${log.completedHabits.join(", ")}
- Active Symptoms Logged Today: ${log.symptomsLogged.join(", ")}, Mood: ${log.mood}, Pain Level: ${log.painLevel}/10, Cravings: ${log.cravings}

Generate:
1. Daily Health Score (1-100)
2. Consistency Score (1-100)
3. Diet Score (1-100)
4. Water Score (1-100)
5. Workout Score (1-100)
6. Sleep Score (1-100)
7. Three actionable, warm, constructive bullet-pointed tips (e.g. "Your protein intake was 15g short of your target today. Try adding sunflower seeds to your midday snacks.", "Walking for 15 minutes post-dinner tomorrow will lower insulin spikes", etc.)

Output ONLY a JSON object:
{
  "healthScore": number,
  "consistencyScore": number,
  "dietScore": number,
  "waterScore": number,
  "workoutScore": number,
  "sleepScore": number,
  "suggestions": ["string", "string", "string"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0.2 }
      });

      const parsed = JSON.parse(response.text.trim());
      return res.json(parsed);
    } catch (error) {
      console.error("Gemini Insights Error, falling back:", error);
    }
  }

  // Fallback Rule-based engine
  const waterGoal = profile.dailyWaterIntake || 2500;
  const waterPercent = Math.min(100, Math.round((log.waterIntake / waterGoal) * 100));
  
  const habitsCount = log.completedHabits.length;
  const consistencyPercent = Math.min(100, Math.round((habitsCount / 8) * 100));

  const sleepPercent = Math.min(100, Math.round((log.sleepHours / 8) * 100));
  
  let dietPercent = 50;
  if (log.caloriesConsumed > 1200 && log.caloriesConsumed < 1800) dietPercent += 25;
  if (log.proteinConsumed > 60) dietPercent += 25;

  let workoutPercent = log.completedHabits.includes("workout") || log.completedHabits.includes("yoga") ? 100 : 30;

  const averageScore = Math.round((waterPercent + consistencyPercent + sleepPercent + dietPercent + workoutPercent) / 5);

  const suggestions = [];
  if (log.waterIntake < waterGoal) {
    suggestions.push(`💧 You fell short of your water intake target by ${waterGoal - log.waterIntake} ml. Sip 1 full glass of water first thing tomorrow morning!`);
  } else {
    suggestions.push("💧 Phenomenal job hydrating! You hit your water target which helps flush out excess hormones and reduces bloating.");
  }

  if (log.proteinConsumed < 65) {
    suggestions.push("🍳 Your protein intake was a bit low today. Try adding wild salmon, organic eggs, or hemp seeds to balance tomorrow's insulin response.");
  } else {
    suggestions.push("🍳 Splendid work with your protein targets! Stabilizing your muscles lowers insulin resistance significantly.");
  }

  if (!log.completedHabits.includes("workout") && !log.completedHabits.includes("yoga")) {
    suggestions.push("🏋️‍♀️ No workout or yoga logged today. Even a gentle 15-minute restorative yoga flow before bed will lower cortisol levels and aid deep sleep.");
  } else {
    suggestions.push("🏋️‍♀️ Great consistency moving your body today! Building muscle or performing restorative yoga acts as medicine for ovaries.");
  }

  res.json({
    healthScore: averageScore,
    consistencyScore: consistencyPercent,
    dietScore: dietPercent,
    waterScore: waterPercent,
    workoutScore: workoutPercent,
    sleepScore: sleepPercent,
    suggestions: suggestions.slice(0, 3)
  });
});

// --- VITE DEV SERVER / STATIC ASSETS ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BloomHer Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
