# 🚑 VitalBridge - Medical Intelligence Dashboard

![VitalBridge Banner](https://placehold.co/800x200/0B0F19/22C55E?text=VITALBRIDGE+SECURE+EXTRACT)

**VitalBridge** is a "Mission Critical" full-stack Next.js application designed to act as a resilient bridge between chaotic, unstructured human medical history (e.g., patient interviews, messy documents) and highly structured, scannable emergency response data.

## 🎯 Chosen Vertical: Emergency Medical Handoffs

In high-stress environments such as EMT response, trauma centers, and field medic operations, getting accurate medical history quickly is life-saving. Medical data is often relayed via rushed verbal briefs or scattered documents. We built VitalBridge to instantly digest this messy input and produce a Critical Card—a high-contrast, distraction-free dashboard tailored for tablet viewing.

## 🚀 Approach and Logic

1. **Multimodal Ingest UI**: Two distinct modes—**Scan Records** and **Voice Brief**. The interface uses thick borders, distinct hover states, and clear Lucide icons indicating readiness.
2. **Gemini 3.1 Pro Extraction**: The unstructured payload goes directly to a tuned Gemini API prompt layer. The AI is specifically asked to format critical vectors: *Identity, Age, Allergies, Medications, and Medical History*.
3. **Critical Card Layout**: The exacted JSON is strictly typed to our `MedicalRecordInfo` interface and populates an immutable-style dashboard. Critical warnings (like Allergies) are rendered in high-visibility red (`#EF4444`) with accompanying warning icons.
4. **Verification & Handoff Export**: Once the medic or physician verifies the card, they click "Verify & Handoff". This converts the React DOM into a PDF using `html2canvas` and `jsPDF`, and triggers a raw JSON file download to inject directly into the hospital's EMR system.

## ⚙️ How the Solution Works

1. The application starts at the **Ingest View**.
2. Medical text is passed (or simulated via the big intake buttons) to the `processMedicalData` service in `src/lib/gemini.ts`.
3. The LLM processes the unstructured data and forces the output into a precise JSON structure.
4. The React context state switches the view from Ingest -> **Critical Card**, rendering the payload instantly.
5. The `Verify & Handoff` button enables the immediate download of the data (JSON + graphical PDF).

### Technology Stack
- **Framework**: Next.js (App Router) with React 19
- **Styling**: Tailwind CSS v4 (Mission Critical Dark Theme)
- **AI Backend**: `@google/generative-ai` (Gemini Pro)
- **Icons**: Lucide React
- **Export utilities**: `jsPDF` and `html2canvas`

## 🧩 Assumptions Made
- We assume the user configures a `.env.local` file with the `NEXT_PUBLIC_GEMINI_API_KEY` for real extraction. If omitted, the app will gracefully mock the data for demonstration.
- To maintain maximum speed, edge-functions and client-side fetches were prioritized. File parsing (audio/images) is conceptually abstracted by sending standard text to the LLM. Wait times (loading status) reflect actual extraction processes.

## 📦 Getting Started

```bash
# Clone the repository
git clone https://github.com/yourusername/vital-bridge.git

# Install packages
npm install

# Start the development server
npm run dev
```

Visit `http://localhost:3000` to interact with VitalBridge.
