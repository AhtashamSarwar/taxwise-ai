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
| Deployment | Docker on AWS EC2 |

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

## DevOps Architecture

TaxWise AI is deployed as a stateless Next.js container. The portfolio deployment path uses one AWS EC2 instance running Docker; no database, queue, or separate backend service is required for the current application.

```mermaid
flowchart LR
  GitHub[GitHub Repository] --> Actions[GitHub Actions]
  Actions --> Checks[Lint, Tests, Next Build]
  Checks --> Image[Docker Build and Smoke Test]
  Image --> Artifact[Tested Image Artifact]
  Artifact --> SSH[SSH Deployment]
  SSH --> EC2[AWS EC2 Linux Host]
  EC2 --> Container[Production Docker Container]
  Container --> App[Live TaxWise AI Application]
```

The workflow builds and tests the Docker image before it can deploy. The EC2 deployment is deliberately gated by the `ENABLE_EC2_DEPLOY` repository variable so adding the workflow cannot unexpectedly change a server.

## CI/CD Pipeline

The workflow in `.github/workflows/ci.yml` runs on pull requests and pushes to `main`:

1. Installs the locked npm dependencies with `npm ci`.
2. Runs ESLint, Vitest, and the Next.js production build.
3. Builds the Docker `runner` target and waits for its health check.
4. Tests the homepage, products API, and recommendation API.
5. Saves the tested image as a short-lived GitHub Actions artifact.
6. On an enabled `main` push, securely copies that exact artifact to EC2 over SSH and runs the deployment script.

The deployment job is inactive by default. Enable it only after configuring the EC2 host and GitHub secrets described below.

## AWS EC2 Deployment

### Recommended architecture

Use one Ubuntu EC2 instance for this stateless portfolio application:

- EC2 instance: Free Tier-eligible size for your account and region
- Docker Engine: runs the production `taxwise-ai-production` container
- Public security-group rule: TCP 80 from `0.0.0.0/0`
- SSH rule: TCP 22 only from your current public IP, never from the whole internet
- Optional AI: server-side OpenAI variables stored only in `/opt/taxwise-ai/.env`

AWS Free Tier eligibility depends on the account age, region, instance type, storage, public IPv4 usage, and current AWS terms. A public IPv4 address, EBS storage, data transfer, or an instance left running can create charges. Set a billing alarm and stop or terminate the instance when it is not needed. No AWS resources are created by this repository.

### Prepare an EC2 host

After creating an Ubuntu EC2 instance and restricting its security group, copy or run the tracked bootstrap script on the server:

```bash
scp scripts/ec2/bootstrap-ubuntu.sh ubuntu@YOUR_EC2_HOST:/tmp/
ssh ubuntu@YOUR_EC2_HOST 'bash /tmp/bootstrap-ubuntu.sh'
```

After logging in again, configure runtime variables on the server. Do not commit this file:

```bash
sudo install -d -m 750 -o "$USER" -g docker /opt/taxwise-ai
sudo touch /opt/taxwise-ai/.env
sudo chown "$USER":docker /opt/taxwise-ai/.env
sudo chmod 640 /opt/taxwise-ai/.env
sudo nano /opt/taxwise-ai/.env
```

The file may contain `OPENAI_API_KEY`, `OPENAI_API_URL`, and `OPENAI_MODEL`. The application works without them using its simulated assistant.

### Enable the GitHub Actions deployment

Add these GitHub Actions secrets:

- `EC2_HOST`: EC2 public DNS name or Elastic IP
- `EC2_USER`: usually `ubuntu` for the Ubuntu AMI
- `EC2_SSH_KEY`: the private SSH key for the EC2 user, stored only as a GitHub Secret
- `EC2_KNOWN_HOSTS`: the verified `known_hosts` line for the EC2 host, stored only as a GitHub Secret

Add this repository variable:

```text
ENABLE_EC2_DEPLOY=true
```

Generate the host key line from a trusted network before adding it as `EC2_KNOWN_HOSTS`:

```bash
ssh-keyscan -t ed25519 YOUR_EC2_HOST
```

Review the fingerprint against the EC2 host before storing the output. The workflow uses strict host-key checking and will fail rather than trust an unexpected host.

Store the complete output line as `EC2_KNOWN_HOSTS`, including the hostname, `ssh-ed25519`, and base64 public key. Do not store the `256 SHA256:...` fingerprint produced by piping the output to `ssh-keygen -lf -`. Copied Windows line endings are normalized. The deployment job also requires a readable unencrypted private key in `EC2_SSH_KEY`; passphrase-protected keys cannot be used by this non-interactive workflow.

The deploy job then runs only for pushes to `main`. It transfers the image produced by the CI job, loads it with Docker, replaces the old container, maps host port 80 to container port 3000, and waits for the container health check.

The reusable server script is `scripts/ec2/deploy.sh`. It requires the server environment file and refuses to deploy when that file is missing.

The workflow performs an SSH preflight before deployment. If the preflight fails, check the `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`, and `EC2_KNOWN_HOSTS` secrets first. The private key must match the public key in the EC2 user account, and `EC2_KNOWN_HOSTS` must contain the complete `ssh-keyscan` host line rather than only a SHA256 fingerprint. The preflight also accepts Docker installed through either `apt` or Snap.

### Manual deployment

For a controlled manual deployment, build and package the production image locally, then copy the bundle and script to the prepared server:

```bash
docker build --target runner -t taxwise-ai:ci .
docker save taxwise-ai:ci | gzip > taxwise-ai.tar.gz
scp taxwise-ai.tar.gz scripts/ec2/deploy.sh ubuntu@YOUR_EC2_HOST:/tmp/
ssh ubuntu@YOUR_EC2_HOST 'sudo install -d -m 750 -o "$USER" -g docker /opt/taxwise-ai && mv /tmp/taxwise-ai.tar.gz /opt/taxwise-ai/taxwise-ai.tar.gz && sudo install -m 750 -o "$USER" -g docker /tmp/deploy.sh /opt/taxwise-ai/deploy.sh && /opt/taxwise-ai/deploy.sh'
```

The application is then available at `http://YOUR_EC2_HOST/`. A domain, HTTPS termination, reverse proxy, and automated rollback can be added later if the project grows beyond a Free Tier portfolio deployment.

## Security Considerations

- AWS credentials are not required by the workflow and are not stored in the repository.
- The EC2 private key is supplied only through the `EC2_SSH_KEY` GitHub Secret.
- OpenAI keys stay on the EC2 host in `/opt/taxwise-ai/.env` and are injected at runtime.
- `.env` files, Docker build secrets, dependencies, and source control metadata are excluded from the Docker context where appropriate.
- SSH should be restricted to your IP in the EC2 security group; HTTP may be public for the portfolio demo.
- The container runs as the non-root `nextjs` user and includes a health check.
- The current public admin page is intentionally unauthenticated and should not be treated as an administrative control plane.

## Deployment Workflow

```text
Code push -> GitHub Actions -> npm checks -> Docker build -> container smoke test
      -> tested image artifact -> SSH -> EC2 Docker host -> health check -> live app
```

Vercel remains an additional existing deployment option, but it is not part of the primary AWS portfolio path and does not use the Dockerfile.
