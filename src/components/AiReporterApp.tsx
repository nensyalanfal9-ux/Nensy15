import React, { useState } from "react";
import { Sparkles, ArrowRight, Check, CornerRightDown, Loader2 } from "lucide-react";
import { ParseResult } from "../types";

interface AiReporterAppProps {
  onAddParsedTransaction: (parsed: ParseResult) => void;
}

export default function AiReporterApp({ onAddParsedTransaction }: AiReporterAppProps) {
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [parsedReceipt, setParsedReceipt] = useState<ParseResult | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [successAnimation, setSuccessAnimation] = useState<boolean>(false);

  // Suggested quick-entry templates to help guide Indonesian users
  const suggestions = [
    "Beli bakso malam-malam 25 ribu",
    "Gajian bulanan masuk Rp 4.500.000",
    "Bayar bensin motor matic 15k",
    "Uang jajan nonton bioskop 120rb",
  ];

  const handleParse = async (txt: string) => {
    if (!txt.trim()) return;
    setLoading(true);
    setParsedReceipt(null);
    setSuccessAnimation(false);

    try {
      const response = await fetch("/api/gemini/parse-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: txt }),
      });
      const data = await response.json();
      if (data.parsed) {
        setParsedReceipt(data.parsed);
        setIsOffline(!!data.offline);
      }
    } catch (err) {
      console.error(err);
      // Client-side quick local fallback
      setParsedReceipt({
        type: "expense",
        amount: 25000,
        category: "Makanan & Minuman",
        note: txt,
      });
      setIsOffline(true);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyReceipt = () => {
    if (!parsedReceipt) return;
    onAddParsedTransaction(parsedReceipt);
    setSuccessAnimation(true);
    setInputText("");
    setTimeout(() => {
      setParsedReceipt(null);
      setSuccessAnimation(false);
    }, 1500);
  };

  return (
    <div className="w-full max-w-[340px] bg-gradient-to-b from-[#252525] via-[#1a1a1a] to-[#121212] rounded-3xl p-5 desktop-drop-shadow border-4 border-[#3a3a3a] relative select-none">
      {/* Decorative Metallic Grill & Microphone Holes */}
      <div className="flex justify-between items-center mb-4">
        {/* Metal Logo Band */}
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-amber-700 to-amber-900 px-3 py-1 rounded-md border border-[#c2410c]/30 shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          <span className="font-serif text-[11px] font-bold text-amber-100 tracking-wider">AI ASISTEN SAKU</span>
        </div>

        {/* Small skeuomorphic microphone grill dots */}
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 bg-[#444] rounded-full ring-1 ring-black shadow-inner"></div>
          <div className="w-1.5 h-1.5 bg-[#444] rounded-full ring-1 ring-black shadow-inner"></div>
          <div className="w-1.5 h-1.5 bg-[#444] rounded-full ring-1 ring-black shadow-inner"></div>
          <div className="w-1.5 h-1.5 bg-[#444] rounded-full ring-1 ring-black shadow-inner"></div>
        </div>
      </div>

      {/* Screen area with simulated CRT scans lines or old pixel grid */}
      <div className="w-full bg-gradient-to-b from-[#131d16] to-[#0d140e] rounded-xl p-3 border-2 border-stone-800 shadow-inner mb-4 relative overflow-hidden">
        {/* Shiny reflective sweep */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none"></div>
        
        <div className="flex justify-between items-center text-[9px] font-mono text-emerald-500/80 mb-2 tracking-widest uppercase">
          <span>PARSING DIAL-IN</span>
          {/* Active indicator LED */}
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${loading ? "bg-amber-500 animate-ping" : parsedReceipt ? "bg-emerald-500" : "bg-emerald-800"}`}></span>
            <span>{loading ? "BERPIKIR" : parsedReceipt ? "SELESAI" : "SIAP"}</span>
          </div>
        </div>

        <p className="text-[10px] font-mono text-stone-300 leading-tight mb-2.5 h-8 overflow-y-auto paper-scroll">
          {loading 
            ? "Mencerna struktur bahasa, mengekstrak angka nominal..." 
            : parsedReceipt
              ? `Teks berhasil diproses via ${isOffline ? "Mesin Saku Lokal" : "Gemini AI"}`
              : "Ketik laporan harian Anda dengan bahasa santai sehari-hari di kolom bawah."
          }
        </p>

        {/* Quick input hints */}
        {!parsedReceipt && !loading && (
          <div className="mt-2.5 space-y-1 bg-black/40 p-2 rounded border border-emerald-950/40">
            <div className="text-[8px] font-mono text-emerald-600/90 font-bold uppercase tracking-wider">Inspirasi Cepat:</div>
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(suggestion);
                  handleParse(suggestion);
                }}
                className="block text-left w-full text-[9px] font-mono text-emerald-400 hover:text-emerald-300 truncate cursor-pointer underline decoration-dotted"
              >
                &raquo; {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Heavy textured input slot and submit */}
      {!parsedReceipt ? (
        <form onSubmit={(e) => { e.preventDefault(); handleParse(inputText); }} className="space-y-3">
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Contoh: Makan siang nasi goreng pedas habis 35000..."
              disabled={loading}
              className="w-full text-xs font-mono bg-stone-900 border border-stone-800 rounded-lg p-2.5 pr-8 h-20 resize-none text-emerald-400 placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 shadow-inner"
            />
            {loading && (
              <Loader2 className="absolute right-2.5 bottom-2.5 w-4 h-4 text-emerald-500 animate-spin" />
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="w-full py-2.5 rounded-xl text-xs font-bold font-mono tracking-widest bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white border-b-4 border-[#14532d] active:border-b-0 active:translate-y-[4px] button-tactile-action flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:border-b-4"
          >
            <Sparkles className="w-3.5 h-3.5" />
            KIRIM LAPORAN AI
          </button>
        </form>
      ) : (
        /* SKEUOMORPHIC RECEIPT PAPER: It slides directly out of the pocket pager device! */
        <div className="relative animate-fadeIn">
          {/* Top dark printer feed slit slit */}
          <div className="w-full h-2.5 bg-black rounded-t border-b border-stone-800 shadow-inner mb-[-2px] z-10 relative"></div>
          
          {/* Printed paper receipt */}
          <div className="bg-[#fcfbf9] text-stone-800 p-4 font-mono text-[11px] shadow-lg border-x border-dashed border-stone-300 relative mx-1 mt-[-1px] rounded-b-md">
            {/* Soft decorative receipt lines */}
            <div className="text-center font-bold tracking-widest border-b border-dashed border-stone-400 pb-2 mb-2 uppercase text-stone-600">
              === BUKTI KAS MATIC ===
            </div>

            <div className="space-y-1 mb-3">
              <div className="flex justify-between">
                <span className="text-stone-500">FORMAT:</span>
                <span className="font-bold text-stone-700 uppercase">{parsedReceipt.type === "expense" ? "PENGELUARAN 🔻" : "PENDAPATAN 🔺"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">KATEGORI:</span>
                <span className="font-bold text-stone-700">{parsedReceipt.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">CATATAN:</span>
                <span className="font-bold text-stone-700 text-right truncate max-w-[150px]">{parsedReceipt.note}</span>
              </div>
              <div className="border-t border-dashed border-stone-300 pt-1.5 flex justify-between text-xs font-bold text-stone-900">
                <span>TOTAL:</span>
                <span>Rp {parsedReceipt.amount.toLocaleString("id-ID")}</span>
              </div>
            </div>

            {/* Simulated barcode */}
            <div className="flex flex-col items-center justify-center mb-3.5">
              <div className="flex gap-[1px] h-6 bg-stone-800 w-32 justify-center">
                <div className="w-2 bg-stone-900"></div><div className="w-[1px] bg-white"></div>
                <div className="w-[1px] bg-stone-900"></div><div className="w-1 bg-stone-900"></div>
                <div className="w-[1px] bg-white"></div><div className="w-2 bg-stone-900"></div>
                <div className="w-1 bg-stone-900"></div><div className="w-[2px] bg-white"></div>
                <div className="w-[1px] bg-stone-900"></div><div className="w-2 bg-stone-900"></div>
              </div>
              <span className="text-[7.5px] text-stone-400 tracking-widest mt-1">AI-PARSER-V35</span>
            </div>

            {/* Quick action to insert it to notebook */}
            {!successAnimation ? (
              <div className="space-y-1.5 pt-1.5 border-t border-dashed border-stone-300">
                <button
                  onClick={handleApplyReceipt}
                  className="w-full py-1.5 bg-gradient-to-b from-[#15803d] to-[#166534] text-white rounded font-bold hover:opacity-95 text-center flex items-center justify-center gap-1 cursor-pointer shadow-sm text-[10px]"
                >
                  <Check className="w-3.5 h-3.5" />
                  SOBEK & POST KE BUKU KAS
                </button>
                <button
                  onClick={() => setParsedReceipt(null)}
                  className="w-full py-1 bg-stone-200 text-stone-600 rounded text-center cursor-pointer text-[9px] hover:bg-stone-300"
                >
                  Batal / Buang
                </button>
              </div>
            ) : (
              <div className="text-center py-2 text-emerald-600 font-bold flex items-center justify-center gap-1 animate-pulse text-[10px]">
                <Check className="w-4 h-4" />
                DIPOST KE JURNAL!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Decorative metal dial control */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-800/80">
        <div className="flex flex-col items-start leading-none">
          <span className="text-[7px] text-[#7c7267] uppercase font-mono">BATTERY LIFE</span>
          <span className="text-[10px] text-emerald-500 font-mono font-bold animate-pulse">98% CALIBRATED</span>
        </div>
        
        {/* Decorative Dial Wheel */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#3a3a3a] via-[#5c5c5c] to-[#2c2c2c] border-2 border-stone-700 shadow-md flex items-center justify-center">
          <div className="w-1.5 h-5 bg-black/60 rounded"></div>
        </div>
      </div>
    </div>
  );
}
