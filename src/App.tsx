import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  BookMarked, 
  HelpCircle, 
  FolderSync, 
  Info,
  Layers,
  ArrowRight
} from "lucide-react";
import { Transaction, ParseResult, WeeklyAnalysis } from "./types";
import PhysicalLedger from "./components/PhysicalLedger";
import SkeuoCalculator from "./components/SkeuoCalculator";
import AiReporterApp from "./components/AiReporterApp";

// Seed data so the notebook isn't blank on launch, allowing immediate visual analysis
const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "seed-1",
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "income",
    amount: 5500000,
    category: "Gaji & Pendapatan",
    note: "Gaji Pokok Bulanan Saku"
  },
  {
    id: "seed-2",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "expense",
    amount: 35000,
    category: "Makanan & Minuman",
    note: "Makan Bakso Sapi & Es Teh Manis"
  },
  {
    id: "seed-3",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "expense",
    amount: 25000,
    category: "Transportasi",
    note: "Isi Bensin Motor Matic"
  },
  {
    id: "seed-4",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    type: "expense",
    amount: 120000,
    category: "Kebutuhan Rumah",
    note: "Belanja Sembako Bulanan"
  }
];

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [weeklyAnalysis, setWeeklyAnalysis] = useState<WeeklyAnalysis | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState<boolean>(false);
  
  // High-value communication pipeline: holds calculated value from the phone/calc to feed the book
  const [calculatorOutput, setCalculatorOutput] = useState<number | null>(null);

  // Initialize and load persisted financial logs from local storage
  useEffect(() => {
    const savedLogs = localStorage.getItem("BUKU_KAS_LOGS_V2");
    const savedAnalysis = localStorage.getItem("BUKU_KAS_ANALYSIS_V2");
    
    if (savedLogs) {
      setTransactions(JSON.parse(savedLogs));
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem("BUKU_KAS_LOGS_V2", JSON.stringify(INITIAL_TRANSACTIONS));
    }

    if (savedAnalysis) {
      setWeeklyAnalysis(JSON.parse(savedAnalysis));
    }
  }, []);

  // Save transactions to local storage upon edits
  const saveLogsToStorage = (updatedList: Transaction[]) => {
    setTransactions(updatedList);
    localStorage.setItem("BUKU_KAS_LOGS_V2", JSON.stringify(updatedList));
  };

  const handleAddTransaction = (newT: Omit<Transaction, "id">) => {
    const fresh: Transaction = {
      ...newT,
      id: "tx-" + Math.random().toString(36).substr(2, 9) + Date.now()
    };
    const updated = [fresh, ...transactions];
    saveLogsToStorage(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    saveLogsToStorage(updated);
  };

  const handleClearAll = () => {
    saveLogsToStorage([]);
    setWeeklyAnalysis(null);
    localStorage.removeItem("BUKU_KAS_ANALYSIS_V2");
  };

  // Callback for when AI assistant parser outputs a parsed cash receipt
  const handleAddParsedReceipt = (parsed: ParseResult) => {
    handleAddTransaction({
      date: new Date().toISOString().split("T")[0],
      type: parsed.type,
      amount: parsed.amount,
      category: parsed.category,
      note: parsed.note
    });
  };

  // Triggers the heavy AI summary generator on the server side
  const handleTriggerAnalysis = async () => {
    setLoadingAnalysis(true);
    try {
      const response = await fetch("/api/gemini/weekly-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions }),
      });
      const data = await response.json();
      if (data) {
        setWeeklyAnalysis({
          summary: data.summary,
          suggestions: data.suggestions || [],
          balanceMood: data.balanceMood || "sehat",
          offline: !!data.offline
        });
        localStorage.setItem("BUKU_KAS_ANALYSIS_V2", JSON.stringify(data));
      }
    } catch (e) {
      console.error(e);
      // Hardcoded dummy recovery advice
      setWeeklyAnalysis({
        summary: "### 💡 Ringkasan Saku Lokal\n\nGagal menghubungi asisten pintar Anda. Berkas pembukuan Anda aman disimpan dalam memori kertas lokal buku ini! Jaga rasio pengeluaran Anda agar tetap di dalam jangkauan.",
        suggestions: ["Siapkan tabungan darurat", "Gunakan kalkulator saku untuk mematok anggaran belanja"],
        balanceMood: "sehat",
        offline: true
      });
    } finally {
      setLoadingAnalysis(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 relative overflow-x-hidden">
      
      {/* Top Gold-Foil Embossed Office Header Plaque - Immersive UI Graphite Finish */}
      <header className="max-w-6xl mx-auto mb-8 text-center relative select-none">
        <div className="inline-block bg-gradient-to-b from-[#1c1c1c] to-[#121212] rounded-2xl px-8 py-5 border border-[#2d2d2d] shadow-[10px_10px_20px_#0a0a0a,-10px_-10px_20px_#262626] relative scale-95 sm:scale-100">
          {/* Accent LEDs at the plate mounting locations */}
          <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-700 shadow-inner"></div>
          <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-700 shadow-inner"></div>
          <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-700 shadow-inner"></div>
          <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-700 shadow-inner"></div>

          <div className="flex items-center justify-center gap-3">
            <BookMarked className="w-5.5 h-5.5 text-blue-400" />
            <h1 className="font-sans text-xl sm:text-2xl font-black uppercase tracking-widest text-[#E0E0E0]" style={{ textShadow: "0 0 10px rgba(59,130,246,0.3)" }}>
              BUKU KEUANGAN DIGITAL
            </h1>
          </div>
          <p className="text-[9.5px] font-mono tracking-widest text-zinc-500 mt-1.5 uppercase">
            Sistem Pembukuan Kas Harian & Analisis Mingguan AI Indonesia
          </p>
        </div>
      </header>

      {/* Main Study Desk Setup Grid */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT SIDEBAR: Physical Tactile Calculator & Pen Rest (Col 1-3) */}
        <div className="col-span-1 lg:col-span-3 flex flex-col items-center gap-6 lg:sticky lg:top-8">
          
          <SkeuoCalculator onInsertAmount={(val) => setCalculatorOutput(val)} />
          
          {/* Skeuomorphic High-quality Resin Ballpoint Pen resting on the wooden table */}
          <div className="w-48 h-5 rounded-full relative bg-gradient-to-r from-zinc-800 via-zinc-950 to-zinc-900 group flex items-center justify-start px-8 shadow-2xl cursor-grab active:cursor-grabbing transform hover:rotate-1 transition-transform border border-zinc-700/30" title="Pena Tinta Hitam Klasik">
            {/* Pen Clip decoration */}
            <div className="absolute left-6 top-[2px] w-12 h-1 bg-zinc-500 rounded-full"></div>
            {/* Ink logo imprint */}
            <span className="text-[7px] font-mono text-blue-400/40 font-bold uppercase tracking-widest pointer-events-none">CHROMIUM-X</span>
          </div>

          {/* Quick Desk Guide Plaque - Carbon Theme */}
          <div className="w-full max-w-[280px] bg-[#141414] text-zinc-400 p-4 rounded-2xl border border-[#242424] shadow-[8px_8px_16px_#0a0a0a,-8px_-8px_16px_#262626] text-left text-[10px] font-mono leading-relaxed select-none">
            <div className="flex items-center gap-1.5 text-blue-400 font-sans font-extrabold text-[11px] uppercase tracking-wider mb-2">
              <Info className="w-3.5 h-3.5 text-blue-400" />
              <span>Instruksi Meja Toko</span>
            </div>
            <p>1. Hasil hitung di <b className="text-zinc-200">Kalkulator</b> dapat otomatis dikirim ke pengisian buku kas via tombol <b className="text-emerald-400 font-bold">KIRIM</b>.</p>
            <p className="mt-1.5">2. Ketik draf bahasa santai Anda di <b className="text-zinc-200">Asisten Saku AI</b> untuk parsing kas instan.</p>
          </div>
        </div>

        {/* CENTER STAGE: Physical Open Leather Ledger Cash Book (Col 4-12) */}
        <div className="col-span-1 lg:col-span-9 flex flex-col gap-6">
          
          <PhysicalLedger 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onClearAll={handleClearAll}
            weeklyAnalysis={weeklyAnalysis}
            loadingAnalysis={loadingAnalysis}
            onTriggerAnalysis={handleTriggerAnalysis}
            calculatorAmount={calculatorOutput}
            onClearCalculatorAmount={() => setCalculatorOutput(null)}
          />

          {/* 
            Skeuomorphic Pocket AI Pager Device & Mock accessories aligned next to the book
          */}
          <div className="flex flex-col sm:flex-row gap-6 items-stretch justify-center max-w-4xl mx-auto w-full">
            
            {/* AI Assistant Device block */}
            <div className="flex-1">
              <AiReporterApp onAddParsedTransaction={handleAddParsedReceipt} />
            </div>

            {/* Simulated Paper Coffee Mug Coaster resting on the table - Immersive Carbon Coaster */}
            <div className="hidden sm:flex flex-col justify-between w-[240px] bg-gradient-to-tr from-[#1c1c1c] to-[#121212] rounded-full p-4 border border-[#2d2d2d] shadow-[8px_8px_16px_#0a0a0a] text-center items-center justify-center relative select-none self-center h-[240px]">
              {/* Coffee spill stain on obsidian */}
              <div className="absolute w-28 h-28 rounded-full border-[1.5px] border-blue-500/10 transform rotate-12 left-8 top-8 pointer-events-none"></div>
              <div className="absolute w-12 h-12 rounded-full bg-blue-500/5 filter blur-sm left-16 top-16 pointer-events-none"></div>
              
              <div className="my-auto">
                <span className="font-sans text-[10px] text-zinc-500 uppercase tracking-widest font-extrabold block">MEJA KERJA KAS</span>
                <span className="font-sans text-[20px] text-zinc-300 font-extrabold leading-tight block transform -rotate-2">Meja Utama</span>
                <span className="text-[7.5px] font-mono text-blue-400 block tracking-widest mt-2 uppercase">TITANIUM DESK PAD</span>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Desk Shadow Soft footer */}
      <footer className="text-center py-6 mt-16 text-[10px] font-mono text-zinc-600 uppercase tracking-widest select-none">
        SKEUOMORPHIC OFFICE SUITE V2 &bull; POWERED BY GEMINI 2.5 FLASH &bull; SECURE LOCAL STORAGE ENGINE
      </footer>
    </div>
  );
}
