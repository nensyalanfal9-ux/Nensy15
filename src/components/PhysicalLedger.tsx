import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  BookOpen, 
  Sparkles, 
  Download, 
  RefreshCw, 
  ArrowLeftRight, 
  CheckCircle,
  FileText,
  AlertTriangle,
  HelpCircle,
  FolderOpen
} from "lucide-react";
import { Transaction, ParseResult, WeeklyAnalysis, CATEGORIES } from "../types";

interface PhysicalLedgerProps {
  transactions: Transaction[];
  onAddTransaction: (t: Omit<Transaction, "id">) => void;
  onDeleteTransaction: (id: string) => void;
  onClearAll: () => void;
  weeklyAnalysis: WeeklyAnalysis | null;
  loadingAnalysis: boolean;
  onTriggerAnalysis: () => void;
  calculatorAmount: number | null;
  onClearCalculatorAmount: () => void;
}

export default function PhysicalLedger({
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onClearAll,
  weeklyAnalysis,
  loadingAnalysis,
  onTriggerAnalysis,
  calculatorAmount,
  onClearCalculatorAmount
}: PhysicalLedgerProps) {
  // Manual Form States
  const [amountInput, setAmountInput] = useState<string>("");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState<string>("Makanan & Minuman");
  const [note, setNote] = useState<string>("");
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);

  // Sync calculator output to raw amount input state if updated
  React.useEffect(() => {
    if (calculatorAmount !== null) {
      setAmountInput(String(calculatorAmount));
      onClearCalculatorAmount();
    }
  }, [calculatorAmount, onClearCalculatorAmount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseFloat(amountInput);
    if (isNaN(parsedAmt) || parsedAmt <= 0) {
      alert("Masukkan nominal rupiah yang valid!");
      return;
    }
    onAddTransaction({
      date,
      type,
      amount: parsedAmt,
      category,
      note: note.trim() || (type === "expense" ? `Belanja ${category}` : `Pendapatan ${category}`)
    });
    setAmountInput("");
    setNote("");
  };

  // Calculations for dashboard
  const incomeTotal = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenseTotal = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = incomeTotal - expenseTotal;

  // Category distributions for interactive progress bars
  const categoryExpenses: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
    });

  // Calculate percentages
  const categoryBreakdown = Object.keys(CATEGORIES).map((catKey) => {
    const totalSpent = categoryExpenses[catKey] || 0;
    const percentage = expenseTotal > 0 ? (totalSpent / expenseTotal) * 100 : 0;
    return {
      name: catKey,
      amount: totalSpent,
      percentage,
      color: CATEGORIES[catKey].color,
      icon: CATEGORIES[catKey].icon
    };
  }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

  // Play flip sound (using mock Synthesizer for high-quality tactical UX)
  const playPageFlipSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch (e) {
      // safe bypass
    }
  };

  // Convert objects to CSV for realistic download
  const handleExportCSV = () => {
    playPageFlipSound();
    if (transactions.length === 0) {
      alert("Log pembukuan kosong!");
      return;
    }
    const headers = "Tanggal,Tipe,Kategori,Nominal,Catatan\n";
    const csvContent = transactions.map(t => 
      `"${t.date}","${t.type === 'expense' ? 'Pengeluaran' : 'Pendapatan'}","${t.category}",${t.amount},"${t.note.replace(/"/g, '""')}"`
    ).join("\n");
    
    const blob = new Blob([headers + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Buku_Keuangan_Mingguan_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full flex flex-col xl:flex-row gap-6 max-w-6xl mx-auto items-stretch">
      {/* 
        SKEUOMORPHIC LEATHER BINDER CASING
        We form a double-page physical book with an executive titanium graphite binder design
      */}
      <div className="flex-1 rounded-[36px] bg-[#1a1a1a] p-4 sm:p-6 shadow-[10px_10px_20px_#0a0a0a,-10px_-10px_20px_#262626] border border-[#222222] relative flex flex-col md:flex-row gap-0 overflow-hidden min-h-[640px]">
        {/* Fine double-sewing design line */}
        <div className="absolute inset-1.5 rounded-[30px] border border-dashed border-[#2d2d2d] pointer-events-none opacity-50"></div>

        {/* =========================================================================
            LEFT PAGE: Intake Form & Lined Kas list
           ========================================================================= */}
        <div className="flex-1 bg-[#151515] rounded-t-2xl md:rounded-l-3xl md:rounded-r-none p-5 sm:p-6 page-stack-left relative z-10 flex flex-col justify-between border border-[#222] notebook-grid-paper">
          <div>
            {/* Lined Paper Red Margin on Left - styled dark crimson */}
            <div className="absolute left-4 top-0 bottom-0 w-[1.5px] bg-red-950 opacity-40 pointer-events-none"></div>

            {/* Header Title with futuristic technical alignment */}
            <div className="flex items-center justify-between border-b border-[#2d2d2d] pb-3 mb-5 ml-4 pl-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-6 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                <h2 className="font-sans font-bold text-base text-[#E0E0E0] uppercase tracking-wider">Jurnal Kas Saku</h2>
              </div>
              <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20 font-bold uppercase tracking-wider">
                {transactions.length} Entri
              </span>
            </div>

            {/* Manual Form Log Intake */}
            <form onSubmit={handleSubmit} className="space-y-4 mb-6 ml-4 pl-2">
              <div className="grid grid-cols-2 gap-3">
                {/* Tipe Toggle Taktil */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Tipe Kas</label>
                  <div className="bg-[#121212] rounded-xl p-0.5 flex border border-[#2d2d2d] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)]">
                    <button
                      type="button"
                      onClick={() => { setType("expense"); playPageFlipSound(); }}
                      className={`flex-1 py-1.5 text-[10px] font-bold font-sans rounded-lg transition-all cursor-pointer ${
                        type === "expense"
                          ? "bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.2)]"
                          : "text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      KELUAR 🔻
                    </button>
                    <button
                      type="button"
                      onClick={() => { setType("income"); playPageFlipSound(); }}
                      className={`flex-1 py-1.5 text-[10px] font-bold font-sans rounded-lg transition-all cursor-pointer ${
                        type === "income"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                          : "text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      MASUK 🔺
                    </button>
                  </div>
                </div>

                {/* Nominal Input with beautiful retro paper clip */}
                <div className="relative">
                  <label className="block text-[10px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Nominal Rupiah</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-gray-500">Rp</span>
                    <input
                      required
                      type="number"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="e.g. 50000"
                      className="w-full pl-8 pr-2.5 py-1.5 bg-[#121212] text-xs font-mono border border-[#2d2d2d] rounded-xl text-[#E0E0E0] focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.8)]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Kategori Select */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs bg-[#121212] border border-[#2d2d2d] rounded-xl px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.8)] font-sans text-gray-300 cursor-pointer"
                  >
                    {Object.keys(CATEGORIES).map((key) => (
                      <option key={key} value={key} className="bg-[#121212] text-gray-300">
                        {key}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Input */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Tanggal</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-xs font-mono bg-[#121212] border border-[#2d2d2d] rounded-xl px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.8)] text-gray-300 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Note / Deskripsi */}
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Keterangan / Memo Pembayaran</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Pembayaran tagihan listrik"
                  className="w-full px-2.5 py-1.5 bg-[#121212] text-xs border border-[#2d2d2d] rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.8)] text-gray-350"
                />
              </div>

              {/* Submit Taktil Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-2xl text-[10.5px] font-bold font-sans tracking-widest bg-blue-600 hover:bg-blue-500 text-white border-t border-blue-400 active:translate-y-1 active:shadow-none transition-all button-tactile-action cursor-pointer uppercase shadow-[0_10px_20px_rgba(37,99,235,0.3)] flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-blue-100" />
                Catat ke Buku Kas
              </button>
            </form>

            <div className="border-t border-[#222222] my-4 ml-4"></div>

            {/* Scrollable physical journal lines entries */}
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2 pl-2 ml-4">Lembar Buku Kas:</div>
            
            <div className="max-h-[196px] overflow-y-auto paper-scroll ml-4 pr-1 pl-2 relative">
              {transactions.length === 0 ? (
                <div className="py-8 text-center bg-[#121212] border border-dashed border-[#2d2d2d] rounded-2xl flex flex-col items-center justify-center text-gray-500 ml-2">
                  <FolderOpen className="w-6 h-6 text-gray-600 mb-1.5 opacity-70" />
                  <p className="font-hand text-lg font-bold text-gray-400">Buku kas harian masih kosong...</p>
                  <p className="text-[8px] text-gray-500 mt-1 uppercase tracking-widest leading-none">KETIK DI ASISTEN SAKU ATAU MASUKKAN MANUAL</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {transactions
                    .map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-center justify-between border-b border-[#222] py-1.5 pl-2 pr-1.5 rounded-xl hover:bg-[#1a1a1a] transition-colors relative"
                      >
                        <div className="flex-1 min-w-0 pr-3">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full shadow-sm ${item.type === "expense" ? "bg-red-400" : "bg-emerald-400"}`}></span>
                            <span className="font-mono text-[9px] text-gray-500 leading-none">{item.date}</span>
                            <span className="text-[8.5px] px-1.5 py-0.2 bg-[#202020] rounded border border-[#333] text-gray-400 font-semibold">{item.category}</span>
                          </div>
                          <p className="font-hand font-extrabold text-gray-200 text-[16px] truncate mt-0.5 leading-tight select-none">
                            {item.note}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-mono text-[11px] font-bold ${item.type === "expense" ? "text-red-400" : "text-emerald-400"}`}>
                            {item.type === "expense" ? "-" : "+"}Rp {item.amount.toLocaleString("id-ID")}
                          </span>
                          <button
                            onClick={() => { playPageFlipSound(); onDeleteTransaction(item.id); }}
                            className="text-gray-500 hover:text-red-400 p-1 rounded cursor-pointer opacity-40 group-hover:opacity-100 transition-opacity"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Ledger Utility Controls */}
          <div className="flex items-center justify-between border-t border-[#222] pt-3 mt-4 ml-4 pl-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 text-[9px] font-mono font-bold bg-[#1e1e1e] hover:bg-[#252525] text-gray-300 rounded-lg border border-[#333] shadow-[4px_4px_8px_rgba(0,0,0,0.3)] active:shadow-inner cursor-pointer flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              EKSPOR KAS (.csv)
            </button>
            <button
              onClick={() => {
                if(confirm("Apakah Anda yakin ingin menghapus bersih seluruh pembukuan lokal ini?")) {
                  onClearAll();
                }
              }}
              className="px-1.5 py-1 text-[9px] font-mono text-red-400 hover:text-red-500 cursor-pointer uppercase tracking-wider"
            >
              Hapus Semua Berkas
            </button>
          </div>
        </div>

        {/* =========================================================================
            MIDDLE SPINE: Titanium spinal binder rings
           ========================================================================= */}
        <div className="hidden md:flex flex-col justify-around w-10 bg-[#121212] relative z-20 shadow-lg border-x border-[#222]">
          {/* Internal shadow spine back */}
          <div className="absolute inset-y-0 left-0 w-3 bg-black/60"></div>
          <div className="absolute inset-y-0 right-0 w-3 bg-black/60"></div>
          
          {/* Real looking steel spine plate */}
          <div className="w-3 h-full mx-auto metal-binder-spine relative rounded-sm flex flex-col justify-evenly items-center py-2">
            {/* 3D Binder Rings clips */}
            {[...Array(6)].map((_, i) => (
              <div key={i} className="relative w-12 h-6 -my-2 flex justify-center">
                {/* Horizontal metal clamp that wraps over paper edges */}
                <div className="absolute top-1/2 left-[-16px] right-[-16px] h-3 rounded-full bg-gradient-to-b from-[#737373] via-[#333333] to-[#18181b] border border-black/80 shadow-md ring-1 ring-white/5 opacity-90 z-20 pointer-events-none ring-hole-shadow"></div>
                {/* Dark rivets hole on paper background */}
                <div className="absolute left-[-22px] top-1.5 w-2 h-4 bg-black rounded-full ring-hole-shadow z-0"></div>
                <div className="absolute right-[-22px] top-1.5 w-2 h-4 bg-black rounded-full ring-hole-shadow z-0"></div>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            RIGHT PAGE: Weekly Dash Reports and sticky-notes AI
           ========================================================================= */}
        <div className="flex-1 bg-[#151515] rounded-b-2xl md:rounded-r-3xl md:rounded-l-none p-5 sm:p-6 page-stack-right relative z-10 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#222222] notebook-grid-paper">
          <div>
            {/* Lined paper margin on right page */}
            <div className="absolute right-4 top-0 bottom-0 w-[1.5px] bg-red-950 opacity-40 pointer-events-none"></div>

            <div className="flex items-center justify-between border-b border-[#2d2d2d] pb-3 mb-5 mr-4 pr-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
                <h2 className="font-sans font-bold text-base text-[#E0E0E0] uppercase tracking-wider">Statistik & Analisis</h2>
              </div>
              <span className="text-[9.5px] font-mono text-gray-500 uppercase tracking-widest">
                RINGKASAN AKTIF
              </span>
            </div>

            {/* Cash Tallies */}
            <div className="grid grid-cols-3 gap-3 mb-5 mr-4">
              <div className="bg-[#121212] rounded-2xl p-4 border border-[#2d2d2d] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)] relative overflow-hidden">
                <div className="text-[8.5px] font-bold text-gray-500 uppercase tracking-wider">MASUK 🔺</div>
                <div className="font-mono text-xs sm:text-[13px] font-bold text-emerald-400 mt-1 truncate">
                  Rp {incomeTotal.toLocaleString("id-ID")}
                </div>
              </div>

              <div className="bg-[#121212] rounded-2xl p-4 border border-[#2d2d2d] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)] relative overflow-hidden">
                <div className="text-[8.5px] font-bold text-gray-500 uppercase tracking-wider">KELUAR 🔻</div>
                <div className="font-mono text-xs sm:text-[13px] font-bold text-red-400 mt-1 truncate">
                  Rp {expenseTotal.toLocaleString("id-ID")}
                </div>
              </div>

              <div className="bg-[#121212] rounded-2xl p-4 border border-[#2d2d2d] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.8)] relative overflow-hidden">
                <div className="text-[8.5px] font-bold text-gray-500 uppercase tracking-wider">NETTO</div>
                <div className={`font-mono text-xs sm:text-[13px] font-bold mt-1 truncate ${netBalance >= 0 ? "text-blue-400" : "text-amber-500"}`}>
                  Rp {netBalance.toLocaleString("id-ID")}
                </div>
              </div>
            </div>

            {/* Quick Chart or Categories leaking */}
            <div className="mb-5 mr-4 bg-[#121212] p-4 rounded-3xl border border-[#2d2d2d] shadow-md">
              <div className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-2.5 flex justify-between items-center">
                <span>Distribusi Belanja Mingguan</span>
                <span className="text-[8px] font-normal text-blue-400 font-mono capitalize">{categoryBreakdown.length} POS</span>
              </div>

              {categoryBreakdown.length === 0 ? (
                <div className="py-6 text-center text-[11px] text-gray-500 font-semibold italic">
                  Belum ada pengeluaran dicatat minggu ini.
                </div>
              ) : (
                <div className="space-y-2 h-[96px] overflow-y-auto paper-scroll">
                  {categoryBreakdown.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className="font-bold flex items-center gap-1 font-sans">
                          {cat.name}
                        </span>
                        <span className="font-mono text-[9.5px] text-gray-300">{cat.percentage.toFixed(0)}% (Rp {cat.amount.toLocaleString("id-ID")})</span>
                      </div>
                      {/* Tactile neon indicator bar */}
                      <div className="w-full h-1.5 bg-[#1e1e1e] rounded-full overflow-hidden shadow-inner flex">
                        <div 
                          className="h-full rounded-full transition-all duration-500" 
                          style={{ 
                            width: `${cat.percentage}%`, 
                            backgroundColor: cat.color,
                            boxShadow: `0 0 8px ${cat.color}aa`
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* =========================================================================
              AI ADVISORY BANNER STICKY NOTE - Immersive UI Style Carbon Plate
             ========================================================================= */}
          <div className="mr-4 relative">
            <div className="w-full p-5 rounded-[24px] bg-[#1a1a1a] shadow-[8px_8px_16px_#0a0a0a,-8px_-8px_16px_#262626] border border-[#222222] hover:border-blue-500/30 transition-all">
              {/* Sleek metallic connection clip */}
              <div className="absolute top-[-5px] left-[38%] w-16 h-2.5 bg-[#333333] border border-[#444] rounded-t transform z-10 pointer-events-none"></div>

              <div className="flex justify-between items-start mb-3">
                <span className="font-sans font-extrabold text-[11px] text-[#E0E0E0] tracking-wider uppercase flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                  Analisis Rekomendasi AI
                </span>

                {/* Clear / refresh action triggers Express gemini summary analysis */}
                <button
                  type="button"
                  onClick={() => { playPageFlipSound(); onTriggerAnalysis(); }}
                  disabled={loadingAnalysis}
                  className="p-1 rounded-full text-blue-400 hover:text-blue-300 cursor-pointer disabled:opacity-45"
                  title="Analisis ulang keuangan Anda"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalysis ? "animate-spin" : ""}`} />
                </button>
              </div>

              {/* Weekly text advisory display */}
              <div className="h-[128px] overflow-y-auto font-sans text-xs leading-relaxed text-gray-300 paper-scroll pr-1">
                {loadingAnalysis ? (
                  <div className="flex flex-col items-center justify-center h-full py-2 text-center">
                    <RefreshCw className="w-6 h-6 animate-spin text-blue-400 mb-2" />
                    <p className="font-bold text-[#E0E0E0]">Menganalisis perputaran kas harian...</p>
                    <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">Menjalankan asisten saku</p>
                  </div>
                ) : weeklyAnalysis ? (
                  <div className="space-y-3">
                    {/* Render analysis text */}
                    <div className="whitespace-pre-line text-blue-100 opacity-90 italic">
                      "{weeklyAnalysis.summary}"
                    </div>

                    {weeklyAnalysis.suggestions && weeklyAnalysis.suggestions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#262626]">
                        <div className="text-[10px] font-bold tracking-widest uppercase text-blue-400 mb-1.5 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-blue-400" />
                          <span>Smart Action Plan:</span>
                        </div>
                        <ul className="list-decimal pl-4.5 space-y-1 text-gray-300 text-[11.5px]">
                          {weeklyAnalysis.suggestions.map((s, idx) => (
                            <li key={idx} className="marker:text-blue-400">{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-2 text-center">
                    <p className="text-gray-400 text-center text-[11.5px] leading-relaxed mb-3">
                      Sistem siap memberikan tip hemat mingguan otomatis berdasarkan data riil uang keluar Anda!
                    </p>
                    <button
                      onClick={() => { playPageFlipSound(); onTriggerAnalysis(); }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-full text-[10px] font-mono tracking-widest font-bold border-t border-blue-400 active:translate-y-1 cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                      MINTA ANALISIS GEMINI
                    </button>
                  </div>
                )}
              </div>

              {/* Cash Balance stamps status overlay printed right on the carbon note */}
              {weeklyAnalysis && !loadingAnalysis && (
                <div className="absolute right-4 bottom-2.5 transform rotate-[-4deg] pointer-events-none select-none opacity-85">
                  <span className={`px-2.5 py-1 border rounded-lg text-[9px] font-mono font-extrabold uppercase tracking-widest shadow-md ${
                    weeklyAnalysis.balanceMood === "sehat" ? "border-emerald-500/50 text-emerald-400 bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]" :
                    weeklyAnalysis.balanceMood === "waspada" ? "border-amber-500/50 text-amber-400 bg-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.2)]" :
                    weeklyAnalysis.balanceMood === "kritis" ? "border-red-500/50 text-red-400 bg-red-500/10 shadow-[0_0_10px_rgba(239,68,68,0.2)]" :
                    "border-zinc-500/50 text-zinc-400 bg-zinc-500/10"
                  }`}>
                    {weeklyAnalysis.balanceMood || "KAS OK"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
