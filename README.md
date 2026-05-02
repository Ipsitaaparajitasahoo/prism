# Prism

Ask your data anything. Upload a CSV, ask a question in plain English, get a beautiful interactive chart in under 200 ms.

Prism pairs a keyboard-first Next.js 16 frontend with streaming Gemini 2.5 Flash on the backend. It turns natural-language questions into a validated chart specification, renders it with Recharts, and lets you pin results to a drag-and-drop dashboard.

## What's inside

- **Next.js 16 + React 19 + TypeScript strict + Tailwind v4** with a dark-by-default design system and an 8-color chart palette.
- **Landing page** with an animated Framer Motion hero (respects `prefers-reduced-motion`), features, how-it-works, FAQ.
- **App shell** — collapsible sidebar (⌘B, state persisted), topbar with breadcrumbs, a ⌘K command palette (cmdk), mobile hamburger, keyboard shortcut dialog (⌘/).
- **CSV pipeline** — dropzone (react-dropzone), 3 bundled sample datasets, Papa Parse type-inference with a Web Worker fallback for files ≥ 5 MB, editable column-type badges.
- **Gemini integration** — two route handlers: `POST /api/generate-chart` (streams a typed `ChartConfig` via the Vercel AI SDK v6 `Output.object`), `POST /api/analyze-data` (returns natural-language suggestion chips). Both are Zod-validated. When `GOOGLE_GENERATIVE_AI_API_KEY` is missing, a deterministic mock mode kicks in so the UI is never blocked.
- **8 chart types** — bar, stacked bar, horizontal bar, line, area, pie, donut, scatter. A single transform pipeline handles aggregation (sum/avg/count/min/max/none), grouping, sorting, and top-N limits.
- **Dashboard** — react-grid-layout drag/resize, per-chart customizer side panel, PNG per chart (html-to-image), multi-page PDF export (jsPDF), localStorage persistence.
- **Tests** — Playwright E2E covering landing, app shell, the full question → chart flow, and API route validation.

## Getting started

```bash
pnpm install
pnpm dev
# http://localhost:3000
```

### Enable live Gemini (optional)

```bash
cp .env.example .env.local
echo "GOOGLE_GENERATIVE_AI_API_KEY=your-key" >> .env.local
```

Without a key, Prism runs in mock mode and still renders full charts — the mock heuristics pick realistic chart types based on the dataset and question keywords.

## Scripts

```bash
pnpm dev          # next dev
pnpm build        # production build
pnpm start        # production server
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint
pnpm format       # prettier --write
pnpm test         # playwright e2e
pnpm verify       # typecheck + lint + build
```

## Project layout

```
app/
  (marketing)/page.tsx   Landing page
  app/                   Authenticated-style shell
    page.tsx             Dashboard (grid of saved charts)
    upload/              CSV upload + preview
    query/               Question → streaming chart
  api/
    analyze-data/        Suggestion chips
    generate-chart/      Streamed chart config
components/
  layout/                Sidebar, topbar, command palette, help dialog, mobile nav
  marketing/             Hero, features, how-it-works, FAQ, animated demo
  data/                  CSV uploader, sample picker, data preview
  query/                 QueryInput, SuggestionChips, AIThinkingStates, QueryPanel
  charts/                ChartRenderer, ChartCard, ChartCustomizer, DashboardGrid, InsightCallout, ErrorBoundary
  ui/                    Shadcn primitives on base-ui
lib/
  ai/                    Zod schema, system prompt builder, mock generator, streaming hook
  charts/                Transform pipeline + palette
  csv/                   Parsing + type inference + Web Worker
  store/                 Zustand stores (ui, dataset, charts, history)
  export/                PNG + PDF export
tests/e2e/               Playwright specs
```

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| ⌘K | Command palette |
| ⌘B | Toggle sidebar |
| ⌘/ | Keyboard shortcut reference |
| ↵ | Submit question |
| ⇧ ↵ | New line in question |
| Esc | Close dialog / stop generating |

## How the chart pipeline works

1. User submits a question. Prism sends a compact dataset context (column names, inferred types, a few sample values per column) plus the question to `/api/generate-chart`.
2. The route composes a system prompt that pins the model to a Zod-validated `ChartConfigSchema` and streams the answer via `streamText` + `Output.object` (Vercel AI SDK v6, Gemini 2.5 Flash).
3. `useChartGenerator` on the client reads the text stream, opportunistically parses partial JSON, and renders the chart as soon as a valid minimal config is available.
4. `transformData` in `lib/charts/transform.ts` applies aggregation, grouping, sort, and limit on the client so the dataset never leaves the browser except for column metadata.
5. The user can save the chart; the `DashboardGrid` wraps each in a `react-grid-layout` tile with layout persisted to `localStorage`.

## License

MIT.
