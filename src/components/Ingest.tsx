"use client";

import { Mic, FileScan, Loader2 } from "lucide-react";
import { useState } from "react";

interface IngestProps {
  onProcess: (text: string) => Promise<void>;
}

export default function Ingest({ onProcess }: IngestProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleScan = async () => {
    setIsProcessing(true);
    // Simulate a scanned document
    const mockText = "Patient John Doe, 45 years old. Found with a medical ID bracelet. Known allergies: Penicillin, Peanuts. Current medications: Lisinopril 10mg daily, Metformin 500mg. Medical history includes Type 2 Diabetes, Hypertension, and an Appendectomy in 2010.";
    await onProcess(mockText);
    setIsProcessing(false);
  };

  const handleVoice = async () => {
    setIsProcessing(true);
    // Simulate an audio brief
    const mockText = "This is a voice brief. Jane Smith, age 32. She has a severe allergy to sulfa drugs. She's currently taking Synthroid 50mcg. History of hypothyroidism and she had a c-section 3 years ago.";
    await onProcess(mockText);
    setIsProcessing(false);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">VitalBridge Intake</h1>
        <p className="text-gray-400 text-lg">Secure, instant medical data extraction for emergency response.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        <button
          onClick={handleScan}
          disabled={isProcessing}
          className="group relative flex flex-col items-center justify-center p-10 bg-[#1E293B] hover:bg-[#2A374E] border border-[#334155] hover:border-critical-success rounded-2xl transition-all duration-300 disabled:opacity-50"
        >
          {isProcessing ? (
             <Loader2 className="w-16 h-16 text-critical-success mb-6 animate-spin" />
          ) : (
            <FileScan className="w-16 h-16 text-critical-success mb-6 group-hover:scale-110 transition-transform duration-300" />
          )}
          <h2 className="text-2xl font-bold text-white mb-2">Scan Records</h2>
          <p className="text-sm text-gray-400 text-center">Upload or scan medical documents</p>
        </button>

        <button
          onClick={handleVoice}
          disabled={isProcessing}
          className="group relative flex flex-col items-center justify-center p-10 bg-[#1E293B] hover:bg-[#2A374E] border border-[#334155] hover:border-critical-warning rounded-2xl transition-all duration-300 disabled:opacity-50"
        >
          {isProcessing ? (
             <Loader2 className="w-16 h-16 text-critical-warning mb-6 animate-spin" />
          ) : (
            <Mic className="w-16 h-16 text-critical-warning mb-6 group-hover:scale-110 transition-transform duration-300" />
          )}
          <h2 className="text-2xl font-bold text-white mb-2">Voice Brief</h2>
          <p className="text-sm text-gray-400 text-center">Record an audio field brief</p>
        </button>
      </div>
    </div>
  );
}
