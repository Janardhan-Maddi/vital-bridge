"use client";

import { useState } from "react";
import Ingest from "@/components/Ingest";
import dynamic from "next/dynamic";
import { MedicalRecordInfo, processMedicalData, ProcessPayload } from '@/lib/gemini';
import { Activity } from "lucide-react";

const CriticalCard = dynamic(() => import("@/components/CriticalCard"), { ssr: false });

export default function Home() {
  const [medicalData, setMedicalData] = useState<MedicalRecordInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = async (payload: ProcessPayload) => {
    setLoading(true);
    setError(null);
    try {
      const data = await processMedicalData(payload);
      setMedicalData(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to process medical data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMedicalData(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-[#0B0F19] text-white selection:bg-critical-success/30">
      
      {/* Global Header */}
      <header className="border-b border-[#1E293B] bg-[#0B0F19]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-critical-success/20 rounded-xl flex items-center justify-center border border-critical-success/50">
              <Activity className="text-critical-success w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-widest text-white">VITALBRIDGE</span>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-critical-success animate-pulse"></span>
              Secure Connection
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center min-h-[calc(100vh-80px)] justify-center">
        {error && (
          <div className="mb-8 p-4 bg-critical-danger/10 border border-critical-danger rounded-xl text-critical-danger w-full max-w-2xl text-center font-medium">
            {error}
          </div>
        )}

        {!medicalData ? (
          <div className="w-full flex items-center justify-center">
            <Ingest onProcess={handleProcess} />
          </div>
        ) : (
          <div className="w-full">
            <CriticalCard data={medicalData} onReset={handleReset} />
          </div>
        )}
      </div>

    </main>
  );
}
