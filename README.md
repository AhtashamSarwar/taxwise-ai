# TaxWise AI — AI-Powered Tax Software Product Recommendation

A full-stack **Next.js** web application that helps users choose the right fictional tax software product based on their tax situation. Built as an interview assignment for Quaid-e-Azam Solar Power (Pvt) Ltd — IT Officer Position.

## Live Links

| Resource | URL |
|----------|-----|
| **Live App** | [https://taxwise-po6574qo2-ahtasham-sarwars-projects.vercel.app/](https://taxwise-po6574qo2-ahtasham-sarwars-projects.vercel.app/) |
| **GitHub Repository** | [https://github.com/AhtashamSarwar/taxwise-ai](https://github.com/AhtashamSarwar/taxwise-ai) |

## Description

TaxWise AI is an AI-assisted product recommendation website where users can:

- View and compare tax software products
- Complete a multi-step recommendation wizard with progress saved in the browser
- Get rule-based product recommendations with reasons
- Ask an AI assistant product-selection questions (simulated or OpenAI)
- Edit and export product configuration from an admin page
- Switch between light and dark mode

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | **Next.js 15** (App Router) |
| Language | **TypeScript** |
| Styling | **Tailwind CSS v4** |
| Icons | Lucide React |
| Backend | **Next.js API Routes** (`/api/*`) |
| AI | Simulated assistant + optional OpenAI with streaming |
| Testing | Vitest |
| CI | GitHub Actions |
| Deployment | Vercel |

## Setup Instructions

### Prerequisites

- Node.js 18.17 or later
- npm

### Installation

```bash
git clone https://github.com/AhtashamSarwar/taxwise-ai.git
cd taxwise-ai
npm install
cp .env.example .env.local
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | No | Enables real OpenAI API for assistant |
| `OPENAI_API_URL` | No | Custom API endpoint (default: OpenAI) |
| `OPENAI_MODEL` | No | Model name (default: `gpt-4o-mini`) |

Without an API key, the app uses a **simulated AI assistant** grounded in product rules.

### Run the App

```bash
npm run dev      # Development
npm run build    # Production build
npm start        # Start production server
npm test         # Run tests
npm run lint     # Lint
```

Open [http://localhost:3000](http://localhost:3000)

## Routes / Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, product preview, how-it-works, FAQ |
| `/products` | All products with filter, sort, and search |
| `/compare` | Side-by-side feature comparison table |
| `/recommend` | Multi-step recommendation wizard (localStorage persistence) |
| `/assistant` | AI assistant chat with optional streaming |
| `/admin/products` | Editable admin with JSON import/export and validation |

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/products` | Returns all default products |
| POST | `/api/recommend` | Accepts questionnaire answers + optional custom products |
| POST | `/api/assistant` | Accepts question; supports `stream: true` for SSE streaming |

## Product Data Structure

Products are stored in `src/data/products.ts` — not hardcoded in UI components. Admin edits are saved in browser localStorage and passed to API routes when available.

```typescript
type Product = {
  id: string;
  name: string;
  price: number;
  currency: "CAD";
  description: string;
  bestFor: string;
  productType: "personal" | "expert" | "corporate";
  supports: ProductSupports;
};
```

## Recommendation Engine

Logic lives in `src/lib/recommendation-engine.ts`, separate from UI.

**Priority order:**
1. Incorporated company → Business Corporate / Nil Corporate Return
2. Expert Full Service
3. Expert Assist
4. Self-Employed
5. Premier
6. Deluxe
7. Free

Returns structured `RecommendationResult` with reasons, matched inputs, optional upgrade, warnings, and disclaimer.

## AI Assistant

Located in `src/lib/assistant.ts`.

- **Simulated mode (default):** Keyword parsing, rule mapping, safety checks
- **OpenAI mode:** When `OPENAI_API_KEY` is set, uses product data in system prompt
- **Streaming:** SSE streaming when `stream: true` is sent to `/api/assistant`

**Safety rules:** No tax/legal advice, no refund guarantees, always includes disclaimer.

## Admin / Config Page

`/admin/products` supports:
- Inline editing of product fields and feature flags
- Schema validation with error display
- Export config as JSON
- Import JSON with validation
- Reset to default products

## Improvement Features

| Feature | Status |
|---------|--------|
| Editable admin + JSON export/import | ✅ |
| localStorage wizard persistence | ✅ |
| Dark mode | ✅ |
| CI workflow (GitHub Actions) | ✅ |
| OpenAI integration with streaming | ✅ |
| Product filter / sort / search | ✅ |
| Automated recommendation tests | ✅ |

## Manual Verification

| Scenario | Expected Result | Verified |
|----------|-----------------|----------|
| Salary only | Free | ✅ |
| Salary + donations | Deluxe | ✅ |
| Investment income | Premier | ✅ |
| Rental income | Premier | ✅ |
| Freelance income | Self-Employed | ✅ |
| Home-office expenses | Self-Employed | ✅ |
| Wants expert help | Expert Assist | ✅ |
| Wants expert to file | Expert Full Service | ✅ |
| Incorporated with revenue | Business Corporate | ✅ |
| Incorporated with no revenue | Nil Corporate Return | ✅ |
| AI refund guarantee question | Safe disclaimer | ✅ |
| Admin JSON export/import | Valid config round-trip | ✅ |
| Wizard refresh | Progress restored | ✅ |
| Dark mode toggle | Theme persists | ✅ |

Run `npm test` to verify recommendation engine scenarios automatically.

## Known Limitations

- Admin and wizard state are stored in browser localStorage (not synced across devices)
- Simulated AI uses keyword matching, not full NLP
- No user authentication
- OpenAI streaming requires API key on server (Vercel env vars)

## Assumptions

- Fictional products and prices as specified in the assignment PDF
- CAD currency for all products
- Simulated AI is acceptable without API key
- Corporate filing overrides personal/expert products regardless of help preference

## Use of AI During Development


Project scaffolding, code generation, README, architecture |

**AI-assisted:** Initial structure, component templates, recommendation logic draft, README.

**Written/reviewed manually:** Product data accuracy, priority rules, validation, safety rules, tests.

**Verification:** `npm test`, manual review against PDF spec, production build on Vercel.

---

Built with Next.js — one stack for frontend and backend.

## Docker Setup

### Prerequisites

- Docker Engine or Docker Desktop with Compose
- At least 2 GB of available memory for the Next.js build

The image build needs network access to download npm packages and the Google font used by the app. The optional AI assistant also needs outbound HTTPS access at runtime.

### Production container

Build and run the production image:

```bash
docker build -t taxwise-ai .
docker run --rm -p 3000:3000 taxwise-ai
```

Open [http://localhost:3000](http://localhost:3000). The container listens on port `3000` and includes a Docker health check for the home page.

To pass the optional AI settings without putting secrets in the image:

```bash
docker run --rm -p 3000:3000 \
  -e OPENAI_API_KEY \
  -e OPENAI_API_URL \
  -e OPENAI_MODEL \
  taxwise-ai
```

`OPENAI_API_KEY` is optional. Without it, the app uses its simulated assistant. `OPENAI_API_URL` defaults to the OpenAI chat-completions endpoint, and `OPENAI_MODEL` defaults to `gpt-4o-mini` in the application code. Set either variable explicitly when using a compatible provider or another model.

### Docker Compose

Run the production service with Compose:

```bash
docker compose up --build app
```

For a development container with hot reload and the source tree mounted:

```bash
docker compose --profile dev up --build dev
```

Compose reads `OPENAI_API_KEY`, `OPENAI_API_URL`, and `OPENAI_MODEL` from the shell environment. A local `.env` file can also provide them; it is ignored by Git and must never be committed.

Useful commands:

```bash
docker compose ps
docker compose logs -f app
docker compose down
docker image ls taxwise-ai
docker inspect --format='{{json .State.Health}}' $(docker ps -q --filter ancestor=taxwise-ai)
```

Normal local development remains available outside Docker with `npm ci`, `npm run dev`, `npm test`, and `npm run build`.
