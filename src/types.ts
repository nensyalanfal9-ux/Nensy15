export interface Transaction {
  id: string;
  date: string;       // YYYY-MM-DD
  type: 'expense' | 'income';
  amount: number;
  category: string;
  note: string;
}

export interface ParseResult {
  type: 'expense' | 'income';
  amount: number;
  category: string;
  note: string;
  confidence?: number;
}

export interface WeeklyAnalysis {
  summary: string;
  suggestions: string[];
  balanceMood: 'sehat' | 'waspada' | 'kritis' | 'kosong';
  offline?: boolean;
}

export interface CategoryInfo {
  name: string;
  color: string;
  icon: string;
}

export const CATEGORIES: Record<string, CategoryInfo> = {
  "Makanan & Minuman": { name: "Makanan & Minuman", color: "#f97316", icon: "Utensils" },
  "Transportasi": { name: "Transportasi", color: "#3b82f6", icon: "Car" },
  "Kebutuhan Rumah": { name: "Kebutuhan Rumah", color: "#10b981", icon: "Home" },
  "Gaji & Pendapatan": { name: "Gaji & Pendapatan", color: "#22c55e", icon: "TrendingUp" },
  "Pekerjaan": { name: "Pekerjaan", color: "#a855f7", icon: "Briefcase" },
  "Pendidikan": { name: "Pendidikan", color: "#eab308", icon: "GraduationCap" },
  "Hiburan": { name: "Hiburan", color: "#ec4899", icon: "Gamepad2" },
  "Kesehatan": { name: "Kesehatan", color: "#ef4444", icon: "HeartPulse" },
  "Investasi & Tabungan": { name: "Investasi & Tabungan", color: "#06b6d4", icon: "PiggyBank" },
  "Lain-lain": { name: "Lain-lain", color: "#6b7280", icon: "FolderOpen" }
};
