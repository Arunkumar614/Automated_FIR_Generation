# Automatic FIR Generator – Project Document

## 1. Executive Summary
- `auto-fir-app` is a Vite + React + TypeScript single-page application that streamlines creation of FORM IF1 FIRs from natural-language incident descriptions (text or voice) and exports them as print-ready JPG/PDF artifacts.
- The system mimics the Telangana/Karnataka state police portal experience on the landing page and exposes an `Automatic FIR` workspace that can function offline through deterministic regex extraction or online through Anthropic Claude models.

## 2. Goals & Success Criteria
- **Rapid drafting:** Reduce manual FIR drafting time by auto-filling all mandatory IF1 fields.
- **Accuracy:** Extract dates, times, complainant identities, IPC sections, accused descriptions, and properties with minimal human edits; provide in-app editing for final tweaks.
- **Accessibility:** Support Hindi, Telugu, Tamil, Kannada, and English dictation using browser speech APIs.
- **Portability:** Deliver a static frontend that runs via `npm run dev` or any static hosting of the Vite build output.

## 3. Technology Stack
- **Framework:** React 18 with React Router 7 for routing between `HomePage` and `AutoFIRGenerator`.
- **Tooling:** Vite 5 build pipeline, TypeScript 5, Tailwind CSS 3 for styling, Lucide icons for UI elements.
- **Document Export:** `html2canvas` + `jsPDF` convert the rendered IF1 form into JPG/PDF.
- **Optional AI:** Anthropic Messages API (`claude-3-5-sonnet-20241022`). If `VITE_ANTHROPIC_API_KEY` is absent, a deterministic regex/NLP extractor (`extractInformation`) creates the FIR JSON.
- **Voice Input:** Browser `SpeechRecognition` (or `webkitSpeechRecognition`) handles live dictation based on selected language locale.

## 4. High-Level Architecture
1. **UI Layer:** Tailwind-styled React components render the government portal façade (`HomePage.tsx`) and the FIR workspace (`AutoFIRGenerator.tsx`).
2. **Input Capture:** Users paste/type incidents or toggle Voice mode. Speech recognition streams transcripts into shared state.
3. **Processing Layer:** `generateFIR()` decides between AI mode (Anthropic) and offline fallback `extractInformation()`, which parses metadata (dates, times, locations, IPC sections, accused, properties, etc.).
4. **Presentation Layer:** Parsed FIR JSON hydrates an IF1 layout (sections 1–10) with live edit toggles.
5. **Export Services:** `downloadAsImage()` → JPG via canvas; `downloadAsPDF()` → multipage-safe PDF.

## 5. Key Modules
- `src/App.tsx`: Router connecting `/` → `HomePage`, `/auto-fir` → `AutoFIRGenerator`.
- `src/components/HomePage.tsx`: Rich informational landing page emulating state police UX, with citizen desk links and promotional sections.
- `src/components/AutoFIRGenerator.tsx`: Core logic for input capture, AI calls, fallback extraction, edit mode, and export actions.
- `SAMPLE_TEST_CASE.md`: Canonical incident narratives to validate extraction quality.

## 6. FIR Generation Flow
1. User supplies narrative text or speaks while in Voice mode.
2. `generateFIR()` validates input and sets loading state.
3. **With API Key:** Sends structured instructions to Anthropic, expects JSON for all IF1 fields, ensures `narrative` is preserved.
4. **Without API Key / on failure:** Invokes `extractInformation(text)` which:
   - Normalizes strings and applies regex patterns for dates (`dd/mm/yyyy`, “07 November 2025”), times (“around 6:50 AM”), and locations (“SR Nagar, Hyderabad”).
   - Identifies vehicle registration numbers, colors, and types.
   - Detects complainant names via multiple heuristics (`“I, Ramesh Kumar,”`, “My name is …”).
   - Guesses IPC sections based on keywords (theft → 379, fraud → 420, assault → 323, etc.).
   - Builds accused descriptions and property summaries, defaulting to placeholders where data is absent.
5. Parsed data populates the rendered IF1 form. Users may click `Edit`, adjust any field/section, and `Save`.

## 7. Speech & Multilingual Support
- Language dropdown maps to locale codes (`en-IN`, `hi-IN`, `te-IN`, `ta-IN`, `kn-IN`).
- Continuous recognition streams interim transcripts, enabling iterative dictation prior to FIR generation.
- If speech APIs are unavailable, the UI displays an actionable error.

## 8. Export & Sharing
- **JPG:** High-resolution canvas snapshot (scale 2) to preserve readability for printouts or messaging.
- **PDF:** Fits the rendered IF1 layout within A4 dimensions while maintaining aspect ratio; filenames follow `FIR_<firNumber>`.

## 9. Configuration & Environment
```
cp .env.example .env
VITE_ANTHROPIC_API_KEY=<your Claude key>
```
- Leaving the key unset keeps all processing offline.
- Tailwind styles are declared in `src/index.css` (base layers) with utility classes embedded in components.

## 10. Build & Run
```
npm install          # first-time setup
npm run dev          # http://localhost:5173
npm run build        # type-check + production bundle
npm run preview      # serve dist/ for smoke tests
```

## 11. Testing & Validation
- Use scenarios in `SAMPLE_TEST_CASE.md`:
  - **Vehicle Theft:** Confirms vehicle metadata + `IPC 379`.
  - **Assault/Robbery:** Ensures accused descriptions and multiple IPC sections.
  - **Fraud/Missing Person:** Validates occupation, accused name presence, and fallback IPC selection.
- Manual QA: Verify generated FIR fields, edit workflow, JPG/PDF exports, multilingual speech capture, and AI-vs-fallback parity.

## 12. Deployment Considerations
- Static hosting (Netlify, Vercel, GitHub Pages) works out-of-the-box; ensure environment variable is configured via build-time injection if AI mode is needed.
- Ensure served domain uses HTTPS for speech recognition APIs (required by most browsers).
- Large image assets reside in `public/images`; follow `HOW_TO_ADD_PHOTOS.md` for asset updates.

## 13. Future Enhancements
- Plug real backend for FIR submission / tracking numbers.
- Expand IPC inference with a rule engine or fine-tuned LLM.
- Persist recent FIR drafts locally (IndexedDB) for offline recovery.
- Add automated Jest/RTL tests for `extractInformation()` edge cases.
- Integrate OCR uploads to convert handwritten complaints.

## 14. File Tree (abridged)
```
auto-fir-app/
├─ src/
│  ├─ App.tsx
│  ├─ main.tsx
│  ├─ index.css
│  └─ components/
│     ├─ HomePage.tsx
│     └─ AutoFIRGenerator.tsx
├─ public/images/… (logos & dignitary photos)
├─ SAMPLE_TEST_CASE.md
├─ HOW_TO_ADD_PHOTOS.md
├─ README.md (quick start)
└─ PROJECT_DOCUMENT.md (this file)
```

