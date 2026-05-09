'use client';

import React, { useState, useRef } from 'react';
import { 
  BookOpen, 
  Settings, 
  FileText, 
  CheckCircle2, 
  Loader2, 
  Download, 
  Copy, 
  RefreshCcw,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { ai } from '@/lib/gemini';
import ReactMarkdown from 'react-markdown';

export default function GuruSatsetPage() {
  const [mapel, setMapel] = useState('');
  const [kelas, setKelas] = useState('X (Sepuluh)');
  const [tahunPelajaran, setTahunPelajaran] = useState('2024/2025');
  const [jumlahSoalPG, setJumlahSoalPG] = useState('10');
  const [jumlahSoalPGK, setJumlahSoalPGK] = useState('0');
  const [tpList, setTpList] = useState(['']);
  const [referensiMateri, setReferensiMateri] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addTP = () => setTpList([...tpList, '']);
  const updateTP = (index: number, value: string) => {
    const newList = [...tpList];
    newList[index] = value;
    setTpList(newList);
  };
  const removeTP = (index: number) => {
    if (tpList.length > 1) {
      setTpList(tpList.filter((_, i) => i !== index));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReferensiMateri(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const generateSoal = async () => {
    if (!mapel || !kelas || tpList.every(tp => !tp)) {
      setError('Mohon isi Mata Pelajaran, Kelas, dan minimal satu Tujuan Pembelajaran.');
      return;
    }

    if (parseInt(jumlahSoalPG) === 0 && parseInt(jumlahSoalPGK) === 0) {
      setError('Mohon tentukan jumlah soal (PG atau PGK) yang ingin di-generate.');
      return;
    }

    setLoading(true);
    setError('');
    setOutput('');

    try {
      const tpFormatted = tpList.filter(tp => tp).map((tp, i) => `${i+1}. ${tp}`).join('\n');

      const systemPrompt = `Anda adalah Guru mata pelajaran ${mapel}. Tugas: buatkan soal sumatif / Ujian Akhir Semester dengan bahasa sesuai dengan EYD, isi soal hanya mengacu pada TP dan referensi materi, dengan opsi pilihan A-E. Soal harus kontekstual dan mempunyai stimulus. 
      Format Penulisan: 
      1. Tidak ada kata "manakah", "apakah" dan sejenisnya di awal soal.
      2. Di akhir kalimat pertanyaan harus diakhiri oleh kata "adalah ...." (titik 4x) atau "yaitu ....".
      3. STRUKTUR PILIHAN JAWABAN: Opsi A-E WAJIB ditulis berurutan ke bawah (vertikal), satu baris untuk setiap poin pilihan. Jangan menulis pilihan jawaban dalam satu baris menyamping.
      4. Tone: Formal, Pendagogis, Bahasa yang digunakan harus presisi, objektif, dan mengikuti kaidah evaluasi pendidikan (HOTS). Hindari bahasa yang terlalu berbunga-bunga; fokus pada kejelasan stimulus dan akurasi materi. 
      5. Gunakan suhu (temperature) 0.3 untuk menjaga konsistensi format.`;

      const userPrompt = `
Generate soal berdasarkan data berikut:
- Mata Pelajaran: ${mapel}
- Kelas/Jenjang: ${kelas}
- Tahun Pelajaran: ${tahunPelajaran}
- Tujuan Pembelajaran (TP):
${tpFormatted}
- Konfigurasi Jumlah Soal:
  * Pilihan Ganda (PG): ${jumlahSoalPG} soal
  * Pilihan Ganda Kompleks (PGK): ${jumlahSoalPGK} soal
- Referensi Materi: ${referensiMateri || 'Gunakan pengetahuan umum kurikulum SMA'}

Berikan output dengan format Markdown berikut:
# SUMATIF AKHIR SEMESTER
# TAHUN PELAJARAN ${tahunPelajaran}
## DESKRIPSI LEMBARAN SOAL
**Mata Pelajaran:** ${mapel}
**Kelas:** ${kelas}

---

## PETUNJUK UMUM
1. Berdoalah sebelum mengerjakan soal.
2. Tuliskan nama dan nomor absen pada lembar jawab yang tersedia.
3. Bacalah setiap soal dengan teliti sebelum menjawab.
4. Periksa kembali jawaban Anda sebelum dikumpulkan.

## PETUNJUK KHUSUS
${parseInt(jumlahSoalPG) > 0 ? '- Untuk soal Pilihan Ganda: Pilihlah satu jawaban yang paling tepat dengan memberi tanda silang (X) pada huruf A, B, C, D, atau E.' : ''}
${parseInt(jumlahSoalPGK) > 0 ? '- Untuk soal Pilihan Ganda Kompleks: Pilihlah lebih dari satu jawaban yang benar sesuai dengan pertanyaan.' : ''}

---

## DAFTAR SOAL
(Tuliskan daftar soal di sini. Pastikan setiap soal memiliki stimulus yang jelas, nomor soal, dan pilihan A-E yang tersusun rapi ke bawah.)`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
        }
      });
      
      const text = response.text;
      if (text) {
        setOutput(text);
      } else {
        throw new Error("Model returned empty response.");
      }
    } catch (err: any) {
      console.error(err);
      setError('Terjadi kesalahan saat membuat soal. Mohon coba lagi. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    alert('Berhasil disalin ke clipboard!');
  };

  return (
    <div className="min-h-screen bg-[#f0f7ff] text-gray-900 font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-[#3d2b1f] text-white px-6 py-4 flex justify-between items-center shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded flex items-center justify-center">
            <div className="w-7 h-7 border-2 border-[#3d2b1f] flex items-center justify-center font-bold text-[#3d2b1f]">S</div>
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none tracking-tight uppercase">GURU SATSET TOOL</h1>
            <p className="text-[10px] opacity-80 uppercase tracking-widest">SMA LABORATORIUM UPGRIS</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="opacity-70 hidden sm:inline">GENERATOR SOAL</span>
          <div className="h-6 w-px bg-white/20 hidden sm:block"></div>
          <span className="bg-white/10 px-3 py-1 rounded-full uppercase tracking-tighter">TA: {tahunPelajaran}</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
        {/* Left Form: Input */}
        <section className="w-full lg:w-[400px] bg-white rounded-xl shadow-lg border border-blue-100 flex flex-col shrink-0 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-sm font-bold text-[#3d2b1f] flex items-center gap-2">
              <Settings className="w-4 h-4" />
              KONTROL GENERATOR
            </h2>
          </div>

          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Mata Pelajaran</label>
              <input 
                type="text" 
                value={mapel}
                onChange={(e) => setMapel(e.target.value)}
                placeholder="Informatika, Ekonomi, dll"
                className="w-full border-2 border-gray-200 rounded-md p-2 text-sm focus:border-[#3d2b1f] focus:outline-none bg-gray-50 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Kelas / Jenjang</label>
                <select 
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-md p-2 text-sm focus:border-[#3d2b1f] focus:outline-none bg-gray-50"
                >
                  <option value="X (Sepuluh)">X (Sepuluh)</option>
                  <option value="XI (Sebelas)">XI (Sebelas)</option>
                  <option value="XII (Duabelas)">XII (Duabelas)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Tahun Pelajaran</label>
                <input 
                  type="text" 
                  value={tahunPelajaran}
                  onChange={(e) => setTahunPelajaran(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-md p-2 text-sm focus:border-[#3d2b1f] focus:outline-none bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Tujuan Pembelajaran (TP)</label>
              <div className="space-y-2">
                {tpList.map((tp, index) => (
                  <div key={index} className="flex gap-2">
                    <input 
                      type="text"
                      value={tp}
                      onChange={(e) => updateTP(index, e.target.value)}
                      placeholder={`TP ke-${index + 1}`}
                      className="flex-1 border-2 border-gray-200 rounded-md p-2 text-xs focus:border-[#3d2b1f] focus:outline-none bg-gray-50"
                    />
                    <button 
                      onClick={() => removeTP(index)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button 
                  onClick={addTP}
                  className="w-full py-2 border-2 border-dashed border-gray-200 rounded-md text-gray-400 hover:border-[#3d2b1f] hover:text-[#3d2b1f] flex items-center justify-center gap-1 transition-all text-[10px] font-bold uppercase"
                >
                  <Plus className="w-3 h-3" /> Tambah TP
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Jumlah Soal PG</label>
                <input 
                  type="number" 
                  value={jumlahSoalPG}
                  min="0"
                  onChange={(e) => setJumlahSoalPG(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-md p-2 text-sm focus:border-[#3d2b1f] focus:outline-none bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Jumlah Soal PGK</label>
                <input 
                  type="number" 
                  value={jumlahSoalPGK}
                  min="0"
                  onChange={(e) => setJumlahSoalPGK(e.target.value)}
                  className="w-full border-2 border-gray-200 rounded-md p-2 text-sm focus:border-[#3d2b1f] focus:outline-none bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Referensi Materi (.txt/.md)</label>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".txt,.md"
                className="hidden"
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-md p-3 text-center cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <p className="text-[10px] text-gray-400 uppercase font-bold">Klik untuk unggah</p>
                {referensiMateri && (
                  <p className="text-[9px] text-green-600 mt-1 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Berhasil dimuat
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-100">
            {error && (
              <div className="mb-4 text-[10px] text-red-500 font-bold bg-red-50 p-2 border border-red-100 rounded">
                * {error}
              </div>
            )}
            <button 
              onClick={generateSoal}
              disabled={loading}
              className={`w-full bg-[#3d2b1f] hover:bg-[#523c2d] text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98] ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  ANALYZING...
                </>
              ) : (
                <>
                  <span>GENERATE SOAL SEKARANG</span>
                  <RefreshCcw className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right Output: Preview */}
        <section className="flex-1 bg-white rounded-xl shadow-lg border border-gray-300 flex flex-col overflow-hidden">
          <div className="bg-gray-100 p-2 border-b flex justify-between items-center">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-tighter">PREVIEW_LEMBAR_SOAL_V1.0</div>
            {output ? (
              <div className="flex gap-2">
                <button onClick={copyToClipboard} className="text-[10px] bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-50 flex items-center gap-1">
                  <Copy className="w-3 h-3" /> COPY
                </button>
                <button onClick={() => window.print()} className="text-[10px] bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-50 flex items-center gap-1">
                  <Download className="w-3 h-3" /> PRINT
                </button>
              </div>
            ) : (
              <div className="w-20"></div>
            )}
          </div>

          <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-gray-50 flex justify-center">
            {!output && !loading && (
              <div className="flex flex-col items-center justify-center text-gray-400 opacity-50 py-20 translate-y-20">
                <FileText className="w-16 h-16 mb-4" />
                <p className="text-xs uppercase font-bold tracking-widest leading-loose">Sistem Siap</p>
                <p className="text-[10px]">Masukkan data di panel kiri</p>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 translate-y-20 space-y-4">
                <div className="relative">
                  <div className="w-12 h-12 border-4 border-gray-200 border-t-[#3d2b1f] rounded-full animate-spin"></div>
                </div>
                <p className="text-[10px] font-bold text-[#3d2b1f] animate-pulse uppercase tracking-widest">AI SEDANG BEKERJA...</p>
              </div>
            )}

            {output && (
              <div className="bg-white w-full max-w-[800px] shadow-2xl p-8 md:p-12 border border-gray-200 paper-container animate-in fade-in zoom-in-95 duration-500">
                <div className="prose prose-slate max-w-none prose-p:my-2 prose-headings:text-black">
                   <div className="custom-serif text-black">
                    <ReactMarkdown>{output}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200 px-6 py-2 flex justify-between items-center shrink-0">
        <div className="flex gap-4">
          <span className="text-[10px] text-gray-400">STATUS: <span className={loading ? "text-yellow-600 font-bold" : "text-green-600 font-bold"}>{loading ? "PROCESSING" : "READY"}</span></span>
          <span className="text-[10px] text-gray-400 hidden sm:inline">ENGINE: <span className="text-blue-600 font-bold uppercase">GEMINI-3 PROMPT</span></span>
        </div>
        <p className="text-[10px] text-gray-400 italic">© 2024 SMA Laboratorium UPGRIS - Empowering Smart Educators</p>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
        }

        .custom-serif {
          font-family: 'Crimson Pro', 'Times New Roman', serif;
          line-height: 1.5;
        }

        .custom-serif h1, .custom-serif h2, .custom-serif h3 {
          text-align: center;
          margin-bottom: 0.25rem;
          font-weight: 700;
          color: black;
          text-transform: uppercase;
        }

        .custom-serif h1 { font-size: 1.25rem; }
        .custom-serif h2 { font-size: 1.1rem; border: none; }
        .custom-serif h3 { font-size: 1rem; }

        .custom-serif hr {
          border: none;
          border-top: 2px solid black;
          margin: 1rem 0;
        }

        .custom-serif p, .custom-serif li {
          font-size: 11pt;
          text-align: justify;
        }

        .paper-container {
          min-height: 1000px;
        }

        @media print {
          @page {
            margin: 1cm;
          }
          header, section:first-of-type, footer, .no-print, button, .bg-gray-100 {
            display: none !important;
          }
          body, .min-h-screen, main, section:last-of-type, .bg-gray-50 {
            background-color: white !important;
            display: block !important;
            overflow: visible !important;
            height: auto !important;
          }
          main {
            padding: 0 !important;
          }
          .paper-container {
            width: 100% !important;
            max-width: none !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
