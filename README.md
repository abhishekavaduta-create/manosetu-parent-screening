# ManoSetu Developmental Screening — React & TypeScript Web Module

Welcome to the **ManoSetu Developmental Screening** repository. This repository contains the complete, production-ready React 19 + TypeScript screening interface designed to integrate seamlessly into the main ManoSetu website and parent portal.

---

## 🚀 Quick Start & Setup

### 1. Prerequisites
- **Node.js**: Version 18.x, 20.x, or newer
- **npm**: Version 9.x+ (or `pnpm` / `bun` / `yarn`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
The development server will start locally at `http://localhost:3000`.

### 4. Build for Production
```bash
# Type check without emitting
npm run lint

# Build optimized production bundle to /dist
npm run build
```

### 5. Preview Production Build
```bash
npm run preview
```

---

## 📁 Repository Structure

```
├── README.md                   # Quick start & integration guide
├── PRODUCTION_HANDOFF.md       # Comprehensive 14-section developer integration guide
├── package.json                # Dependencies and build scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite bundler & Tailwind integration
├── index.html                  # HTML entry shell with ManoSetu branding
├── .env.example                # Template for environment configuration
│
└── src/
    ├── main.tsx                # Application bootstrap
    ├── App.tsx                 # Screen state machine & navigation controller
    ├── types.ts                # TypeScript domain models, schemas, and state types
    ├── index.css               # Tailwind CSS rules, custom keyframes & reduced-motion
    │
    ├── config/
    │   └── constants.ts        # Centralized Play Store URLs, brand tokens & API settings
    │
    ├── services/               # Clean API service boundaries for backend integration
    │   ├── index.ts            # Service barrel exports
    │   ├── screeningService.ts # Observation submission & profile fetching
    │   ├── whatsappService.ts  # WhatsApp OTP, verification & delivery scheduling
    │   ├── parentService.ts    # Parent account linking
    │   └── reportService.ts    # Report preparation status & download
    │
    ├── data/
    │   └── domains.ts          # 10 developmental domains & branching question bank
    │
    ├── utils/
    │   └── formatters.ts       # Age calculator, phone formatting & display helpers
    │
    └── components/             # React components
        ├── Header.tsx                    # ManoSetu website header & navigation
        ├── WebsiteFooter.tsx             # ManoSetu website footer & safety disclaimer
        ├── BottomNav.tsx                 # Mobile navigation bar
        ├── WelcomeScreen.tsx             # Screening onboarding & benefits overview
        ├── ChampionDetailsScreen.tsx     # Child DOB, prematurity, languages & parent mode
        ├── DomainSelectionScreen.tsx     # 10 developmental domain selector
        ├── DomainQuestionScreen.tsx      # Observation questions with conditional branching
        ├── ImportantQuestionScreen.tsx   # Parent's open-ended primary observation
        ├── ReviewScreen.tsx              # Observation review & in-place edit summary
        ├── ChampionProfileScreen.tsx     # Pre-submission structured profile overview
        ├── FinalConfirmationScreen.tsx   # Neutral submission confirmation & CTAs
        ├── TherapistReviewProcessScreen.tsx # 5-step parent transparency review walkthrough
        ├── TherapistBriefScreen.tsx      # Specialist clinical workspace
        ├── WhatsAppDeliveryModal.tsx     # WhatsApp number entry & OTP verification modal
        ├── PlayStoreButton.tsx           # Google Play Store CTA link component
        ├── PuzzleBackground.tsx          # Gentle floating puzzle brand background
        └── HomeHeroIllustration.tsx      # SVG brand illustration for onboarding
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL for ManoSetu backend REST APIs | `/api/v1` |
| `VITE_ENABLE_DEMO_BUTTON` | Show/hide "Load Demo" button in header | `false` in prod |

---

## 📋 Comprehensive Developer Handoff

For complete details on:
- Data models & state schemas
- Prototype vs. Production logic breakdown
- Backend API integration endpoints
- WhatsApp OTP & delivery workflow
- Clinical safety guardrails

Please read **`PRODUCTION_HANDOFF.md`** included in this repository.

---

## 🔒 Clinical Safety & Governance
- This screening module collects **Parent-Reported Observations**.
- It **does not** perform automated diagnosis, algorithmic risk scoring, or clinical classification.
- All developmental reports are reviewed and prepared by qualified human professionals.
