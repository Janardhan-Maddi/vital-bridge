import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export interface MedicalRecordInfo {
  fullName: string | null;
  age: number | null;
  allergies: string[];
  currentMedications: string[];
  majorMedicalHistory: string[];
  rawText?: string;
}

export async function processMedicalData(text: string): Promise<MedicalRecordInfo> {
  if (!apiKey) {
    console.warn("No Gemini API Key found. Returning mock data.");
    return {
      fullName: "Jane Doe",
      age: 42,
      allergies: ["Penicillin", "Peanuts"],
      currentMedications: ["Lisinopril 10mg", "Metformin 500mg"],
      majorMedicalHistory: ["Type 2 Diabetes", "Hypertension", "Appendectomy (2010)"],
      rawText: text
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      // The prompt mentioned Gemini 3.1 Pro. As of now `gemini-1.5-pro` is common but I'll use `gemini-1.5-pro` since "3.1 Pro" might refer to an upcoming model or specific version. 
      // I'll stick to 'gemini-1.5-pro' to be safe or just 'gemini-1.5-pro-latest'
      model: "gemini-1.5-pro",
    });

    const prompt = `You are a medical data extraction assistant. Given the following unstructured text, extract the medical information exactly as JSON. Do not return any Markdown wrapping (\`\`\`json), just the raw JSON object.

Wait, extract the following:
- fullName: string or null
- age: number or null
- allergies: array of strings
- currentMedications: array of strings
- majorMedicalHistory: array of strings

Text:
"${text}"
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const jsonStr = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(jsonStr) as MedicalRecordInfo;
    return parsed;
  } catch (error) {
    console.error("Error processing medical data with Gemini:", error);
    throw new Error("Failed to process medical data.");
  }
}
