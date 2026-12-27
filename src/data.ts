import { StoreProduct } from "./types";

export const MOTIVATIONAL_QUOTES = [
  "Small healthy choices today become huge results tomorrow. Be gentle with your body.",
  "Your ovaries do not define your strength. Every healing step you take counts.",
  "Progress, not perfection. Loving your body means giving it nutrition and peace.",
  "Balance is not something you find, it's something you create. Today is a fresh start.",
  "Healing PCOS is a journey of self-discovery and holistic self-care. Trust the process.",
  "You are worthy of feeling energetic, clear, and balanced. Feed your flame today."
];

export const SYMPTOM_OPTIONS = [
  "Irregular Periods",
  "Acne",
  "Hair Fall",
  "Facial Hair",
  "Weight Gain",
  "Mood Swings",
  "Insulin Resistance",
  "Bloating",
  "Pelvic Pain",
  "Sugar Cravings"
];

export const GOAL_OPTIONS = [
  "Weight Loss",
  "Regular Periods",
  "Improve Fertility",
  "Reduce Acne",
  "Reduce Hair Fall",
  "Improve Energy",
  "Balance Hormones"
];

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "p1",
    name: "Organic Spearmint Tea (20 bags)",
    category: "product",
    pointsCost: 400,
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=400",
    desc: "Clinically beneficial for lowering androgen/testosterone levels in PCOS."
  },
  {
    id: "p2",
    name: "Premium Vegan Myo-Inositol Powder",
    category: "product",
    pointsCost: 1500,
    image: "https://images.unsplash.com/photo-1611079830811-b65d1a36838a?auto=format&fit=crop&q=80&w=400",
    desc: "40:1 Myo-Chiro Inositol ratio. Supports cellular insulin sensitivity and regular ovulation."
  },
  {
    id: "p3",
    name: "Organic Rosewater Lip Balm",
    category: "product",
    pointsCost: 350,
    image: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=400",
    desc: "Nourishing, chemical-free lip protectant made with pure Bulgarian rose essential oil."
  },
  {
    id: "p4",
    name: "Calming Amethyst Lavender Eye Mask",
    category: "product",
    pointsCost: 800,
    image: "https://images.unsplash.com/photo-1511295742364-92767fa62d9f?auto=format&fit=crop&q=80&w=400",
    desc: "Weighted eye mask scented with real organic lavender buds to assist sound sleep and cortisol reduction."
  },
  {
    id: "p5",
    name: "Toxin-Free Tea Tree Foaming Face Wash",
    category: "product",
    pointsCost: 650,
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400",
    desc: "Gentle clarifying cleanser targets hormonal acne without stripping natural moisture."
  },
  {
    id: "p6",
    name: "Rosemary & Biotin Anti-Hairfall Serum",
    category: "product",
    pointsCost: 1200,
    image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=400",
    desc: "Nourishing scalp hair treatment to improve blood circulation and reduce hormonal hair fall."
  },
  {
    id: "p7",
    name: "Eco-Friendly TPE Non-Slip Yoga Mat",
    category: "product",
    pointsCost: 1800,
    image: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&q=80&w=400",
    desc: "Thick premium cushioning for daily somatic alignment, restorative yoga, and slow weighted workouts."
  },
  {
    id: "p8",
    name: "$10 Organic Foods Gift Voucher",
    category: "coupon",
    pointsCost: 1000,
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
    desc: "Digital e-coupon redeemable at partner wholefoods grocers for fresh leafy greens, seeds, and berries."
  }
];

export const DEMO_PRESETS_FOOD = [
  {
    id: "avocado_salad",
    name: "Avocado, Chickpea & Spinach Power Salad",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "chia_pudding",
    name: "Almond Milk Chia Seed Pudding with Berries",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "salmon_quinoa",
    name: "Mediterranean Pan-Seared Salmon & Quinoa Bowl",
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "berry_smoothie",
    name: "Antioxidant Berry Protein Shake",
    image: "https://images.unsplash.com/photo-1553530979-7ee52a2670c4?auto=format&fit=crop&q=80&w=400"
  }
];
