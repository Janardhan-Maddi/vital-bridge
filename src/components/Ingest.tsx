"use client";

import { Mic, FileScan, Loader2, UploadCloud, FileText } from "lucide-react";
import { useState } from "react";

import { ProcessPayload } from "@/lib/gemini";

interface IngestProps {
  onProcess: (payload: ProcessPayload) => Promise<void>;
}

export default function Ingest({ onProcess }: IngestProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<"scan" | "voice">("scan");
  
  // States for actual inputs
  const [scanText, setScanText] = useState("");
  const [scanImageBase64, setScanImageBase64] = useState<string | null>(null);
  const [scanImageMime, setScanImageMime] = useState<string | null>(null);
  const [scanImageName, setScanImageName] = useState<string | null>(null);
  const [voiceText, setVoiceText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Simulate OCR or read text
    const reader = new FileReader();
    if (file.type.startsWith('image/')) {
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            setScanImageBase64(base64);
            setScanImageMime(file.type);
            setScanImageName(file.name);
            setScanText(""); // Clear text if an image is uploaded
        };
        reader.readAsDataURL(file);
    } else {
        reader.onload = (event) => {
            setScanText(event.target?.result as string);
            setScanImageBase64(null);
            setScanImageName(null);
            setScanImageMime(null);
        };
        reader.readAsText(file);
    }
  };


  const handleSubmit = async (type: "scan" | "voice") => {
    setIsProcessing(true);
    let payload: ProcessPayload = {};
    
    if (type === "scan") {
        if (scanImageBase64) {
            payload = { imageBase64: scanImageBase64, mimeType: scanImageMime || undefined };
        } else {
            payload = { text: scanText };
            if (!scanText) payload = { text: "Patient John Doe, 45 years old. Found with a medical ID bracelet. Known allergies: Penicillin, Peanuts. Current medications: Lisinopril 10mg daily, Metformin 500mg. Medical history includes Type 2 Diabetes, Hypertension, and an Appendectomy in 2010." };
        }
    } else {
        payload = { text: voiceText };
        if (!voiceText) payload = { text: "This is a voice brief. Jane Smith, age 32. She has a severe allergy to sulfa drugs. She's currently taking Synthroid 50mcg. History of hypothyroidism and she had a c-section 3 years ago." };
    }

    try {
      await onProcess(payload);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Simulate real-time transcription appearance
      setVoiceText("");
      let transcript = "Dictation: Patient is a 55 year old male...";
      let i = 0;
      const interval = setInterval(() => {
        setVoiceText((prev) => prev + transcript[i]);
        i++;
        if (i >= transcript.length - 1) clearInterval(interval);
      }, 50);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-10 animate-in fade-in zoom-in duration-500">
      
      {/* Header aligned with "Clinical Obsidian" spec */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight text-[#dfe2f1] mb-2 font-sans" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Clinical Intake
        </h1>
        <p className="text-[#bccbb9] text-lg font-medium">Ready for high-speed clinical processing</p>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-[#0f131d] border border-[#3d4a3d] rounded-2xl shadow-2xl overflow-hidden w-full max-w-md mx-auto">
        <button
          onClick={() => setActiveTab("scan")}
          className={`flex-1 py-3 px-6 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === "scan" ? 'bg-[#262a35] text-[#4be277] shadow-lg' : 'text-[#869585] hover:text-[#dfe2f1]'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <FileScan className="w-5 h-5" />
            Scan Records
          </div>
        </button>
        <button
          onClick={() => setActiveTab("voice")}
          className={`flex-1 py-3 px-6 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === "voice" ? 'bg-[#262a35] text-[#ffb95f] shadow-lg' : 'text-[#869585] hover:text-[#dfe2f1]'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Mic className="w-5 h-5" />
            Voice Brief
          </div>
        </button>
      </div>

      <div className="w-full relative">
        {/* SCAN TAB */}
        {activeTab === "scan" && (
          <div className="w-full bg-[#171b26] border border-[#313540] rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] animate-in slide-in-from-left-4 fade-in duration-300">
            <div className="flex items-start gap-8 flex-col lg:flex-row">
              {/* Drag and Drop Zone */}
              <label className="flex-1 w-full border-2 border-dashed border-[#3d4a3d] hover:border-[#4be277] rounded-2xl bg-[#0f131d]/50 p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group">
                <input type="file" className="hidden" accept=".txt,.pdf,image/*" onChange={handleFileUpload} />
                <UploadCloud className="w-12 h-12 text-[#869585] group-hover:text-[#4be277] mb-4 transition-colors" />
                <p className="text-[#dfe2f1] font-bold mb-1">Click or drag clinical file to upload</p>
                <p className="text-[#bccbb9] text-xs">PDF, DICOM, High-Res Image, or TXT</p>
              </label>

              {/* Text Area or Image Preview */}
              <div className="flex-1 w-full flex flex-col h-full">
                {scanImageBase64 ? (
                    <div className="flex-1 w-full bg-[#0a0e18] border-b-2 border-transparent hover:border-[#3d4a3d] focus:border-[#4be277] rounded-xl flex flex-col items-center justify-center text-[#dfe2f1] shadow-inner p-4 overflow-hidden relative group">
                        <img src={scanImageBase64} alt="Preview" className="max-h-40 object-contain mb-2 rounded" />
                        <span className="text-sm font-medium text-[#bccbb9] truncate max-w-[200px]">{scanImageName}</span>
                        <button 
                            onClick={(e) => { e.preventDefault(); setScanImageBase64(null); setScanImageName(null); setScanImageMime(null); }} 
                            className="mt-2 px-3 py-1 bg-[#262a35] text-xs text-[#ef4444] rounded-md hover:bg-[#ef4444] hover:text-white transition-colors"
                        >
                            Remove Image
                        </button>
                    </div>
                ) : (
                  <div className="relative flex-1">
                    <div className="absolute top-4 left-4">
                      <FileText className="w-5 h-5 text-[#869585]" />
                    </div>
                    <textarea 
                      value={scanText}
                      onChange={(e) => setScanText(e.target.value)}
                      placeholder="Or paste medical records here..."
                      className="w-full h-48 bg-[#0a0e18] border-b-2 border-transparent hover:border-[#3d4a3d] focus:border-[#4be277] outline-none rounded-xl pl-12 pr-4 py-4 text-[#dfe2f1] placeholder:text-[#3d4a3d] resize-none transition-all shadow-inner"
                    />
                  </div>
                )}
                
                <button
                  onClick={() => handleSubmit("scan")}
                  disabled={isProcessing}
                  style={{ background: 'linear-gradient(135deg, #4be277 0%, #22c55e 100%)' }}
                  className="mt-6 w-full flex items-center justify-center px-6 py-4 rounded-xl text-[#003915] font-extrabold shadow-[0_4px_15px_rgba(34,197,94,0.3)] hover:shadow-[0_4px_25px_rgba(34,197,94,0.5)] transition-all disabled:opacity-50"
                >
                  {isProcessing ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <FileScan className="w-6 h-6 mr-2" />}
                  {isProcessing ? "PROCESSING SECURE PAYLOAD" : "PROCESS SCAN"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VOICE TAB */}
        {activeTab === "voice" && (
          <div className="w-full bg-[#171b26] border border-[#313540] rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.4)] animate-in slide-in-from-right-4 fade-in duration-300">
             <div className="flex flex-col items-center justify-center w-full">
                
                {/* Big Record Button */}
                <button 
                  onClick={toggleRecording}
                  className={`relative flex items-center justify-center w-32 h-32 rounded-full mb-8 transition-all duration-300 ${isRecording ? 'bg-[#93000a] shadow-[0_0_40px_rgba(255,180,171,0.3)]' : 'bg-[#262a35] border border-[#313540] hover:border-[#ffb95f]'}`}
                >
                  {isRecording && (
                    <span className="absolute w-full h-full rounded-full border-2 border-[#ffb4ab] animate-ping opacity-75"></span>
                  )}
                  <Mic className={`w-12 h-12 ${isRecording ? 'text-[#ffb4ab]' : 'text-[#869585]'}`} />
                </button>

                {isRecording && <p className="text-[#ffb95f] font-bold mb-4 animate-pulse">RECORDING ACTIVE...</p>}

                {/* Transcript Area */}
                <div className="w-full max-w-2xl relative">
                  <textarea 
                    value={voiceText}
                    onChange={(e) => setVoiceText(e.target.value)}
                    placeholder="Live transcript or manual entry will appear here..."
                    className="w-full h-40 bg-[#0a0e18] border-b-2 border-transparent hover:border-[#3d4a3d] focus:border-[#ffb95f] outline-none rounded-xl p-6 text-[#dfe2f1] placeholder:text-[#3d4a3d] resize-none transition-all shadow-inner font-mono text-sm leading-relaxed"
                  />
                </div>

                <button
                  onClick={() => handleSubmit("voice")}
                  disabled={isProcessing || isRecording}
                  style={{ background: 'linear-gradient(135deg, #ffb95f 0%, #ee9800 100%)' }}
                  className="mt-8 w-full max-w-2xl flex items-center justify-center px-6 py-4 rounded-xl text-[#5b3800] font-extrabold shadow-[0_4px_15px_rgba(245,158,11,0.3)] hover:shadow-[0_4px_25px_rgba(245,158,11,0.5)] transition-all disabled:opacity-50"
                >
                  {isProcessing ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <Mic className="w-6 h-6 mr-2" />}
                  {isProcessing ? "PROCESSING SECURE PAYLOAD" : "PROCESS BRIEF"}
                </button>

             </div>
          </div>
        )}
      </div>

    </div>
  );
}
