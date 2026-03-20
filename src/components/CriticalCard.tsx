"use client";

import { Activity, ShieldAlert, HeartPulse, User, Pill, ArrowLeft, Download, CheckCircle2 } from "lucide-react";
import type { MedicalRecordInfo } from "@/lib/gemini";
import { useRef, useState } from "react";

interface CriticalCardProps {
  data: MedicalRecordInfo;
  onReset: () => void;
}

export default function CriticalCard({ data, onReset }: CriticalCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleVerifyAndHandoff = async () => {
    setIsExporting(true);
    
    // 1. Generate JSON Handoff
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `patient_${data.fullName?.replace(/\s/g, '_') || 'handoff'}.json`);
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();

    // 2. Generate PDF Summary natively to avoid CSS `lab` color parsing errors in html2canvas
    if (cardRef.current) {
      try {
        const { jsPDF } = await import("jspdf");
        const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" });
        
        pdf.setFontSize(22);
        pdf.setTextColor(220, 38, 38); // Red
        pdf.text("CRITICAL MEDICAL HANDOFF", 40, 50);

        pdf.setFontSize(14);
        pdf.setTextColor(0, 0, 0);
        pdf.text(`Patient Name: ${data.fullName || "UNKNOWN"}`, 40, 90);
        pdf.text(`Age: ${data.age || "N/A"}`, 40, 110);

        pdf.setFontSize(16);
        pdf.setTextColor(220, 38, 38);
        pdf.text("Known Allergies:", 40, 150);
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        if (data.allergies && data.allergies.length > 0) {
          data.allergies.forEach((alg, i) => pdf.text(`- ${alg}`, 50, 170 + (i * 15)));
        } else {
          pdf.text("No known allergies extracted.", 50, 170);
        }

        pdf.setFontSize(16);
        pdf.setTextColor(37, 99, 235); // Blue
        const medY = 220 + (data.allergies?.length || 1) * 15;
        pdf.text("Current Medications:", 40, medY);
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        if (data.currentMedications && data.currentMedications.length > 0) {
          data.currentMedications.forEach((med, i) => pdf.text(`- ${med}`, 50, medY + 20 + (i * 15)));
        } else {
          pdf.text("No current medications listed.", 50, medY + 20);
        }

        pdf.setFontSize(16);
        pdf.setTextColor(217, 119, 6); // Amber
        const histY = medY + 60 + (data.currentMedications?.length || 1) * 15;
        pdf.text("Major Medical History:", 40, histY);
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        if (data.majorMedicalHistory && data.majorMedicalHistory.length > 0) {
          data.majorMedicalHistory.forEach((hist, i) => {
            const lines = pdf.splitTextToSize(`- ${hist}`, 500);
            pdf.text(lines, 50, histY + 20 + (i * 25));
          });
        }

        pdf.save(`patient_${data.fullName?.replace(/\s/g, '_') || 'handoff'}.pdf`);
      } catch (e) {
        console.error("Failed to generate PDF", e);
      }
    }

    setIsExporting(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in zoom-in duration-500">
      
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onReset}
          className="flex items-center text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Intake
        </button>
        
        <button 
          onClick={handleVerifyAndHandoff}
          disabled={isExporting}
          className="flex items-center px-6 py-3 bg-critical-success text-[#0B0F19] font-bold rounded-lg hover:bg-green-400 transition-colors shadow-[0_0_15px_rgba(34,197,94,0.3)] disabled:opacity-70"
        >
          {isExporting ? <CheckCircle2 className="w-5 h-5 mr-2 animate-pulse" /> : <Download className="w-5 h-5 mr-2" />}
          {isExporting ? "Exporting..." : "Verify & Handoff"}
        </button>
      </div>

      {/* The Critical Card to be exported */}
      <div 
        ref={cardRef} 
        className="bg-critical-card border border-[#334155] rounded-2xl overflow-hidden shadow-2xl"
      >
        {/* Header Ribbon */}
        <div className="bg-[#0f172a] px-8 py-6 border-b border-[#334155] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-sm tracking-widest text-gray-400 uppercase font-bold mb-1">Patient Identity</span>
            <div className="flex items-center gap-3">
              <User className="w-8 h-8 text-white" />
              <h2 className="text-4xl font-extrabold text-white">{data.fullName || "UNKNOWN"}</h2>
            </div>
          </div>
          <div className="flex flex-col md:text-right">
            <span className="text-sm tracking-widest text-gray-400 uppercase font-bold mb-1">Age</span>
            <span className="text-3xl font-bold text-white">{data.age || "N/A"}</span>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Allergies - Critical Warning Zone */}
          <div className="col-span-1 md:col-span-2 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="w-6 h-6 text-critical-danger" />
              <h3 className="text-2xl font-bold text-critical-danger uppercase tracking-wide">Known Allergies</h3>
            </div>
            {data.allergies && data.allergies.length > 0 ? (
              <ul className="flex flex-wrap gap-3">
                {data.allergies.map((allergy, idx) => (
                  <li key={idx} className="bg-[#EF4444] text-white px-4 py-2 rounded-lg font-bold text-lg shadow-sm">
                    {allergy}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#EF4444]/70 font-semibold text-lg italic mt-2">No known allergies extracted.</p>
            )}
          </div>

          {/* Current Medications */}
          <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Pill className="w-6 h-6 text-blue-400" />
              <h3 className="text-xl font-bold text-white uppercase tracking-wide">Current Medications</h3>
            </div>
            {data.currentMedications && data.currentMedications.length > 0 ? (
              <ul className="space-y-3">
                {data.currentMedications.map((med, idx) => (
                  <li key={idx} className="flex items-start text-lg text-gray-300">
                    <span className="w-2 h-2 rounded-full bg-blue-400 mt-2 mr-3 shrink-0"></span>
                    {med}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No current medications listed.</p>
            )}
          </div>

          {/* Major Medical History */}
          <div className="bg-[#1e293b] border border-[#334155] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-6 h-6 text-critical-warning" />
              <h3 className="text-xl font-bold text-white uppercase tracking-wide">Major Medical History</h3>
            </div>
            {data.majorMedicalHistory && data.majorMedicalHistory.length > 0 ? (
              <ul className="space-y-3">
                {data.majorMedicalHistory.map((history, idx) => (
                  <li key={idx} className="flex items-start text-lg text-gray-300">
                    <span className="w-2 h-2 rounded-full bg-critical-warning mt-2 mr-3 shrink-0"></span>
                    {history}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No major medical history listed.</p>
            )}
          </div>

        </div>

        {/* Footer info */}
        <div className="bg-[#0f172a] p-4 border-t border-[#334155] text-center flex items-center justify-center gap-2">
           <HeartPulse className="w-5 h-5 text-gray-500" />
           <p className="text-sm text-gray-500 font-medium tracking-wider">VITALBRIDGE SECURE EXTRACT</p>
        </div>

      </div>
    </div>
  );
}
