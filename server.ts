import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to lazily initialize the Google Gen AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI features will fallback to dummy responses.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: Parse natural language input into a financial transaction object (Indonesian)
app.post("/api/gemini/parse-entry", async (req, res) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    res.status(400).json({ error: "Teks input wajib disertakan" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Elegant offline fallback that uses simple regex parser so the application is still fully functional without an API key!
    console.log("No Gemini API key found, running offline regex matcher.");
    const parsed = mockParseText(text);
    res.json({ parsed, offline: true });
    return;
  }

  try {
    const ai = getGeminiClient();
    const systemPrompt = `Anda adalah asisten keuangan pintar Indonesia. Tugas Anda adalah mengekstrak data dari kalimat pencatatan keuangan harian pengguna ke dalam format JSON terstruktur.
Pengguna menulis kalimat mencatat pengeluaran atau pemasukan. Ekstrak data berikut:
1. "type": "expense" (pengeluaran) atau "income" (pemasukan/pendapatan)
2. "amount": Angka nominal rupiah dalam bentuk integer (misal "25 ribu" -> 25000, "1 setengah juta" -> 1500000, "500.000" -> 500000)
3. "category": Kategori standar bahasa Indonesia (pilih salah satu: "Makanan & Minuman", "Pendidikan", "Pekerjaan", "Kebutuhan Rumah", "Transportasi", "Gaji & Pendapatan", "Hiburan", "Investasi & Tabungan", "Kesehatan", "Lain-lain")
4. "note": Catatan ringkas tentang pembayaran tersebut (misal "Beli nasi goreng campur", "Kirim uang bulanan")
5. "confidence": Tingkat kepercayaan parsing Anda antara 0-1.

Format keluaran harus berupa JSON valid sesuai skema. Kalimat input: "${text}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: "Must be 'expense' or 'income'",
            },
            amount: {
              type: Type.INTEGER,
              description: "The parsed amount in Rupiah",
            },
            category: {
              type: Type.STRING,
              description: "Must be one of the specified Indonesian financial categories",
            },
            note: {
              type: Type.STRING,
              description: "A short human readable note of the transaction",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Score from 0.0 to 1.0 of parsing success",
            }
          },
          required: ["type", "amount", "category", "note"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    res.json({ parsed: parsedData, offline: false });
  } catch (err: any) {
    console.error("Gemini Parse API Error:", err);
    // Fallback on error
    const parsed = mockParseText(text);
    res.json({ parsed, offline: true, error: err.message });
  }
});

// 2. API: Weekly financial summary and motivation based on full logs
app.post("/api/gemini/weekly-summary", async (req, res) => {
  const { transactions } = req.body;  // Array of transactions

  if (!transactions || !Array.isArray(transactions)) {
    res.status(400).json({ error: "Daftar transaksi wajib dikirim" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.json({
      summary: "### 💡 Ringkasan Kas Mingguan (Tanpa Kunci API)\n\nAnda belum menyetel **kunci API Gemini** di menu Secrets. Meskipun demikian, aplikasi kas ini tetap menyimpan berkas pembukuan Anda secara lokal di buku skeuomorfik ini!\n\n**Analisis Kas Sederhana:**\n- Jumlah Catatan: " + transactions.length + " transaksi.\n- Total Pengeluaran: Rp " + formatRupiah(transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)) + "\n- Total Pendapatan: Rp " + formatRupiah(transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)) + "\n\n*Silakan tambahkan `GEMINI_API_KEY` di AI Studio untuk mendapatkan saran cerdas dan bimbingan hemat dari asisten saku Anda.*",
      suggestions: ["Daftarkan kunci API di panel Rahasia", "Atur batas belanja harian Anda"],
      mood: "neutral",
      offline: true
    });
    return;
  }

  try {
    const ai = getGeminiClient();
    const systemPrompt = `Anda adalah asisten perencana keuangan senior Indonesia yang humoris namun bijaksana.
Analisis riwayat pembukuan kas pengguna untuk menghasilkan analisis rangkuman mingguan yang ramah, menghibur dan penuh gizi finansial.
Gunakan gaya sapaan yang akrab dan menyentuh hati.

Berikut daftar transaksi pengguna terbaru:
${JSON.stringify(transactions, null, 2)}

Silakan hasilkan file JSON dengan skema berikut:
1. "summary": Teks markdown lengkap yang menjelaskan tren belanja pengguna minggu ini, kategori apa yang paling bocor (paling boros), apresiasi jika keuangan sehat, dan saran hangat (pencatatan dalam bahasa Indonesia yang ramah, hangat, penuh gaya skeuomorfik, seolah-olah ditulis di kertas tempel).
2. "suggestions": 3 buah tips praktis bahasa Indonesia khusus untuk daftar belanja tersebut.
3. "balanceMood": Satu kata mewakili suasana hati laporan keuangan saat ini ("sehat" / "waspada" / "kritis" / "kosong").

Catatan: Tolong keluarkan teks dalam Bahasa Indonesia berkualitas tinggi.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Rich markdown text summarizing weekly cash health, highlights, and categories leakages",
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of exactly 3 actionable saving/budgeting financial tips",
            },
            balanceMood: {
              type: Type.STRING,
              description: "Financial mood status: 'sehat' (good balance), 'waspada' (high expenses), 'kritis' (deficit), or 'kosong' (no data)",
            }
          },
          required: ["summary", "suggestions", "balanceMood"]
        }
      }
    });

    const parsedResponse = JSON.parse(response.text?.trim() || "{}");
    res.json({ ...parsedResponse, offline: false });
  } catch (err: any) {
    console.error("Gemini Summary API Error:", err);
    res.status(500).json({ error: "Gagal memproses laporan keuangan mingguan dengan AI", details: err.message });
  }
});

// Simple regex fallback parser in case API key is missing
function mockParseText(text: string) {
  const cleanInput = text.toLowerCase().trim();
  let type: 'expense' | 'income' = 'expense';
  let amount = 10000; // default
  let category = 'Lain-lain';
  let note = text;

  // Extract amount
  const numberMatches = cleanInput.match(/(\d+([\.,]\d+)?)/g);
  if (numberMatches) {
    let parsedVal = parseFloat(numberMatches[0].replace(/[\.,]/g, ''));
    if (cleanInput.includes('ribu') || cleanInput.includes(' rb') || cleanInput.includes('k')) {
      amount = parsedVal * 1000;
    } else if (cleanInput.includes('juta')) {
      amount = parsedVal * 1000000;
    } else {
      amount = parsedVal;
    }
  } else {
    // Word numbers
    if (cleanInput.includes('sepuluh ribu')) amount = 10000;
    else if (cleanInput.includes('dua puluh ribu')) amount = 20000;
    else if (cleanInput.includes('tiga puluh ribu')) amount = 30000;
    else if (cleanInput.includes('lima puluh ribu')) amount = 50000;
    else if (cleanInput.includes('seratus ribu')) amount = 100000;
    else if (cleanInput.includes('dua ratus ribu')) amount = 200000;
    else if (cleanInput.includes('lima ratus ribu')) amount = 500000;
    else if (cleanInput.includes('satu juta')) amount = 1000000;
  }

  // Type & category logic
  if (cleanInput.includes('gaji') || cleanInput.includes('gajian') || cleanInput.includes('bonus') || cleanInput.includes('dapat uang') || cleanInput.includes('pendapatan') || cleanInput.includes('transfer masuk')) {
    type = 'income';
    category = 'Gaji & Pendapatan';
    note = text.replace(/(gaji|gajian|bonus|dapat uang|pendapatan|transfer masuk)/gi, '').trim();
  } else if (cleanInput.includes('makan') || cleanInput.includes('bakso') || cleanInput.includes('kopi') || cleanInput.includes('sate') || cleanInput.includes('es teh') || cleanInput.includes('sarapan') || cleanInput.includes('jajan')) {
    type = 'expense';
    category = 'Makanan & Minuman';
    note = text;
  } else if (cleanInput.includes('bensin') || cleanInput.includes('gojek') || cleanInput.includes('grab') || cleanInput.includes('angkot') || cleanInput.includes('parkir') || cleanInput.includes('kendaraan')) {
    type = 'expense';
    category = 'Transportasi';
    note = text;
  } else if (cleanInput.includes('listrik') || cleanInput.includes('air') || cleanInput.includes('wifi') || cleanInput.includes('kos') || cleanInput.includes('belanja bulanan')) {
    type = 'expense';
    category = 'Kebutuhan Rumah';
    note = text;
  } else if (cleanInput.includes('nonton') || cleanInput.includes('bioskop') || cleanInput.includes('game') || cleanInput.includes('jalan-jalan') || cleanInput.includes('liburan')) {
    type = 'expense';
    category = 'Hiburan';
    note = text;
  } else if (cleanInput.includes('sakit') || cleanInput.includes('dokter') || cleanInput.includes('obat') || cleanInput.includes('apotek')) {
    type = 'expense';
    category = 'Kesehatan';
    note = text;
  } else {
    type = 'expense';
    category = 'Lain-lain';
    note = text;
  }

  // Crop excess wording from note
  note = note.replace(/\s*(?:ribu|rb|juta|[\d\.,]+|rupiah|rp)\s*/gi, ' ').replace(/\s+/g, ' ').trim();
  if (note.length === 0) {
    note = type === 'expense' ? `Belanja ${category}` : `Pendapatan ${category}`;
  }

  return {
    type,
    amount,
    category,
    note: note.charAt(0).toUpperCase() + note.slice(1),
    confidence: 0.70
  };
}

function formatRupiah(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
