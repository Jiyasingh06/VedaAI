# VedaAI
<<<<<<< HEAD

AI-powered exam review app that extracts questions from question papers, transcribes handwritten answers, maps them to the right questions, and highlights answer regions on the scanned sheet.

Built for the **VedaAI hiring assessment** — upload a question paper and answer sheet, review mappings with bounding-box highlights, and optionally get AI grading feedback.

## Features

- **Question extraction** — Reads printed/typed question papers via Gemini Vision; preserves numbering, sub-parts (`11(a)`, `11(b)`), and full question text
- **Handwriting OCR** — Transcribes handwritten answer sheets with per-region confidence scores
- **Answer mapping** — Matches answers to questions using detected refs, fuzzy number matching, and text overlap
- **Visual review** — Answer sheet viewer with normalized bbox overlays; click a question to jump to its highlight
- **Optional grading** — AI-generated marks and feedback for high-confidence mappings
- **Live progress** — Server-Sent Events stream real pipeline stages to the UI
- **Mobile-friendly** — Tabbed Questions | Answer Sheet layout on small screens

## Tech Stack

- **Framework** — Next.js 16 (App Router), TypeScript, Tailwind CSS v4
- **AI** — Google Gemini (`gemini-3.5-flash` default) via `@google/genai` — server-side only
- **PDF** — pdfjs-dist, react-pdf
- **Validation** — Zod schemas for all AI JSON responses
- **Testing** — Vitest (mapping, bbox, schemas)

## Quick Start

### Prerequisites

- Node.js 20+
- A [Google AI Studio](https://aistudio.google.com/apikey) API key

### Setup

```bash
git clone https://github.com/Jiyasingh06/VedaAI.git
cd VedaAI
npm install
cp .env.example .env.local
```

Add your key to `.env.local`:

```env
GEMINI_API_KEY=your_key_here
```

Optional — override the model:

```env
GEMINI_MODEL=gemini-3.5-flash
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test` | Vitest unit tests |

## How It Works

1. **Upload** — Question paper + answer sheet (PDF, PNG, JPG, WebP — max 10 MB each)
2. **Extract questions** — Gemini reads the question paper → structured JSON
3. **Extract answers** — Gemini transcribes handwriting → text + page + normalized bbox (0–1)
4. **Map** — Server-side logic links answer regions to questions (`matched` / `needs_review` / `unmatched`)
5. **Grade** (optional) — Gemini provides feedback; skipped for low-confidence mappings
6. **Review** — Side-by-side question list and highlighted answer sheet

```
app/
├── api/process/route.ts     # SSE processing endpoint
├── exams/upload/            # Upload screen
├── exams/processing/        # Processing state
└── exams/review/            # Review & highlights

lib/
├── gemini/                  # Client, extraction, grading
├── mapping/                 # Answer-to-question mapping
├── processing/pipeline.ts   # Pipeline orchestration
├── schemas/                 # Zod AI response schemas
└── context/                 # Session state
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Server-side Gemini API key (never expose to client) |
| `GEMINI_MODEL` | No | Model ID (default: `gemini-3.5-flash`) |

## Deployment (Vercel)

1. Push this repo to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add `GEMINI_API_KEY` under Project → Settings → Environment Variables
4. Deploy

For other Node hosts: `npm run build && npm run start`

## Limitations

- No auth or database — session data lives in browser sessionStorage
- Handwriting quality depends on scan clarity and pen legibility
- Large PDFs may take 2–3 minutes per stage (API `maxDuration`: 300s)
- Highlight alignment depends on accurate bbox from Gemini
- Grading skipped when mapping confidence is low
- One question paper + one answer sheet per run

## Author

**Jiya Singh** — [Jiyasingh06](https://github.com/Jiyasingh06)

## License

Private — VedaAI hiring assignment submission.
=======
AI-powered exam review: extract questions, transcribe handwritten answers with Gemini Vision, map to questions, and highlight regions on the answer sheet. Next.js + TypeScript.
>>>>>>> 259f420efee626de7dbfa2f55f218bf0c4cb6bd1
