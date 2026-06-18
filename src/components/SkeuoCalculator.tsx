import React, { useState } from "react";
import { Play } from "lucide-react";

interface SkeuoCalculatorProps {
  onInsertAmount: (amount: number) => void;
}

export default function SkeuoCalculator({ onInsertAmount }: SkeuoCalculatorProps) {
  const [display, setDisplay] = useState<string>("0");
  const [history, setHistory] = useState<string>("");
  const [resetOnNext, setResetOnNext] = useState<boolean>(false);

  // Play a natural physical mechanical button click sound using Web Audio API synthesis
  const playClickSound = (tone: "low" | "mid" | "high" = "mid") => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      let startFreq = 160;
      let duration = 0.03;
      
      if (tone === "high") {
        startFreq = 220;
        duration = 0.04;
      } else if (tone === "low") {
        startFreq = 100;
        duration = 0.05;
      }
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(startFreq / 2, audioCtx.currentTime + duration);
      
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.005, audioCtx.currentTime + duration);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Ignore audio failure
    }
  };

  const handleNum = (num: string) => {
    playClickSound("mid");
    if (display === "0" || resetOnNext) {
      setDisplay(num);
      setResetOnNext(false);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOp = (operator: string) => {
    playClickSound("high");
    setHistory(display + " " + operator + " ");
    setResetOnNext(true);
  };

  const handleClear = () => {
    playClickSound("low");
    setDisplay("0");
    setHistory("");
    setResetOnNext(false);
  };

  const handleBack = () => {
    playClickSound("low");
    if (display.length <= 1) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handleEqual = () => {
    playClickSound("high");
    if (!history) return;
    const fullExpr = history + display;
    try {
      // Safe dynamic math evaluation for numbers and basic operators +, -, *, /
      const cleanExpr = fullExpr.replace(/[^0-9+\-*/.]/g, "");
      // eslint-disable-next-line no-eval
      const result = eval(cleanExpr);
      const roundedResult = Math.round(result * 100) / 100;
      setDisplay(String(roundedResult));
      setHistory("");
      setResetOnNext(true);
    } catch (err) {
      setDisplay("Error");
      setHistory("");
      setResetOnNext(true);
    }
  };

  const handleInsert = () => {
    playClickSound("high");
    const numVal = parseFloat(display);
    if (!isNaN(numVal) && numVal > 0) {
      onInsertAmount(numVal);
    }
  };

  return (
    <div id="skeuo_calculator" className="w-full max-w-[280px] rounded-3xl bg-gradient-to-b from-[#1c1c1c] via-[#161616] to-[#111111] p-4 shadow-[10px_10px_20px_#0a0a0a,-10px_-10px_20px_#262626] border border-[#2d2d2d] relative select-none">
      {/* Glossy Solar Cell & Retro Brand Plate */}
      <div className="flex justify-between items-center mb-3">
        <span className="font-mono text-[9px] uppercase font-bold tracking-widest text-zinc-500 drop-shadow-sm">FINANCE-CORE // v24</span>
        {/* Mock solar panel - Dark tech styling */}
        <div className="w-16 h-3.5 bg-gradient-to-r from-[#21120a] to-[#3a1d10] rounded border border-[#120803] flex gap-1 p-[1px]">
          <div className="flex-1 bg-[#1a0c05]/80 border-r border-[#120500]"></div>
          <div className="flex-1 bg-[#1a0c05]/80 border-r border-[#120500]"></div>
          <div className="flex-1 bg-[#1a0c05]/80 border-r border-[#120500]"></div>
          <div className="flex-1 bg-[#1a0c05]/80"></div>
        </div>
      </div>

      {/* Retro LCD Glass display - Glowing Blue/Cyan theme matching Immersive UI */}
      <div className="w-full bg-gradient-to-b from-[#0a0f1d] to-[#040814] rounded-xl p-3 border-2 border-[#1e293b] mb-4 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.9)] relative overflow-hidden">
        {/* Reflection shimmer */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-500/5 to-blue-400/5 pointer-events-none"></div>
        
        {/* Memory/Status details */}
        <div className="h-3 text-[8.5px] font-mono text-blue-500/60 text-left truncate tracking-widest uppercase">
          {history || "SYS STATUS: READY"}
        </div>
        
        {/* Main calculation log */}
        <div className="font-mono text-2.5xl text-right text-blue-400 font-extrabold tracking-widest truncate py-0.5" style={{ textShadow: "0 0 8px rgba(59,130,246,0.5)" }}>
          {display}
        </div>
      </div>

      {/* Button Grid layout */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {/* Row 1 */}
        <button
          onClick={handleClear}
          id="btn_calc_c"
          className="h-10 text-xs font-mono font-bold rounded-xl text-white bg-gradient-to-b from-red-600 to-red-800 active:from-red-800 active:to-red-950 border-b-2 border-red-950 active:border-b-0 active:translate-y-[2px] button-tactile-action flex items-center justify-center cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
        >
          C
        </button>
        <button
          onClick={handleBack}
          id="btn_calc_back"
          className="h-10 text-xs font-mono font-bold rounded-xl text-gray-300 bg-gradient-to-b from-[#2e2e30] to-[#1e1e20] border-b-2 border-[#121214] active:border-b-0 active:translate-y-[2px] button-tactile-action flex items-center justify-center cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          ←
        </button>
        <button
          onClick={() => handleOp("/")}
          id="btn_calc_div"
          className="h-10 text-sm font-mono font-bold rounded-xl text-blue-400 bg-gradient-to-b from-[#2e2e30] to-[#1e1e20] border-b-2 border-[#121214] active:border-b-0 active:translate-y-[2px] button-tactile-action flex items-center justify-center cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-blue-300"
        >
          ÷
        </button>
        <button
          onClick={() => handleOp("*")}
          id="btn_calc_mul"
          className="h-10 text-sm font-mono font-bold rounded-xl text-blue-400 bg-gradient-to-b from-[#2e2e30] to-[#1e1e20] border-b-2 border-[#121214] active:border-b-0 active:translate-y-[2px] button-tactile-action flex items-center justify-center cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-blue-300"
        >
          ×
        </button>

        {/* Row 2 */}
        <button
          onClick={() => handleNum("7")}
          id="btn_calc_7"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          7
        </button>
        <button
          onClick={() => handleNum("8")}
          id="btn_calc_8"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          8
        </button>
        <button
          onClick={() => handleNum("9")}
          id="btn_calc_9"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          9
        </button>
        <button
          onClick={() => handleOp("-")}
          id="btn_calc_sub"
          className="h-10 text-sm font-mono font-bold rounded-xl text-blue-400 bg-gradient-to-b from-[#2e2e30] to-[#1e1e20] border-b-2 border-[#121214] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer flex items-center justify-center shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-blue-300"
        >
          -
        </button>

        {/* Row 3 */}
        <button
          onClick={() => handleNum("4")}
          id="btn_calc_4"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          4
        </button>
        <button
          onClick={() => handleNum("5")}
          id="btn_calc_5"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          5
        </button>
        <button
          onClick={() => handleNum("6")}
          id="btn_calc_6"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          6
        </button>
        <button
          onClick={() => handleOp("+")}
          id="btn_calc_add"
          className="h-10 text-sm font-mono font-bold rounded-xl text-blue-400 bg-gradient-to-b from-[#2e2e30] to-[#1e1e20] border-b-2 border-[#121214] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer flex items-center justify-center shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-blue-300"
        >
          +
        </button>

        {/* Row 4 */}
        <button
          onClick={() => handleNum("1")}
          id="btn_calc_1"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          1
        </button>
        <button
          onClick={() => handleNum("2")}
          id="btn_calc_2"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          2
        </button>
        <button
          onClick={() => handleNum("3")}
          id="btn_calc_3"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:text-white"
        >
          3
        </button>
        <button
          onClick={handleEqual}
          id="btn_calc_equal"
          className="row-span-1 h-10 text-sm font-mono font-bold rounded-xl text-white bg-gradient-to-b from-blue-600 to-blue-800 border-b-2 border-blue-950 active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer flex items-center justify-center shadow-[0_4px_8px_rgba(59,130,246,0.3)]"
        >
          =
        </button>
      </div>

      {/* Row 5 (Big 0, dot, insert) */}
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={() => handleNum("0")}
          id="btn_calc_0"
          className="col-span-2 h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
        >
          0
        </button>
        <button
          onClick={() => handleNum(".")}
          id="btn_calc_dot"
          className="h-10 text-sm font-sans font-bold rounded-xl text-gray-200 bg-gradient-to-b from-[#222] to-[#121212] border-b-2 border-[#090909] active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
        >
          .
        </button>

        {/* Input Kas Button */}
        <button
          onClick={handleInsert}
          id="btn_calc_insert"
          title="Salin hasil hitung ke formulir pembukuan"
          className="h-10 text-[9px] font-sans font-bold rounded-xl bg-gradient-to-b from-emerald-600 to-emerald-800 text-white border-b-2 border-emerald-950 active:border-b-0 active:translate-y-[2px] button-tactile-action cursor-pointer flex flex-col items-center justify-center gap-0.5 leading-none px-1 shadow-[0_4px_8px_rgba(16,185,129,0.3)]"
        >
          <Play className="w-2.5 h-2.5 rotate-90 text-emerald-250 animate-pulse" />
          <span>KIRIM</span>
        </button>
      </div>

      {/* Soft footer */}
      <div className="text-center mt-3 text-[7.5px] font-mono text-zinc-600 tracking-widest uppercase">
        INTEGRATED SOLID STATE ACCESORY
      </div>
    </div>
  );
}
