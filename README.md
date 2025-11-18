# Automatic FIR Generator (Vite + React + TS + Tailwind)

A ready-to-run frontend that fills an FIR (FORM IF1) layout from text/voice input and exports JPG or PDF.

## Quick Start
```bash
npm i
npm run dev
```
Open http://localhost:5173.

## Optional: Real AI Extraction
Create `.env`:
```
VITE_ANTHROPIC_API_KEY=your_key_here
```
With a key, the app calls Anthropic; without it, a local mock generates JSON.

## Build
```bash
npm run build
npm run preview
```
