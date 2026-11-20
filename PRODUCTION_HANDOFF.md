# ManoSetu Developmental Screening — Production Handoff Documentation

**Target Audience:** ManoSetu Engineering Team (Khushi & Frontend / Backend Developers)  
**Package Version:** 1.0.0 (Screening Experience Integration Bundle)  
**Architecture:** React 19 + TypeScript + Vite + Tailwind CSS  
**Clinical Scope:** Parent-Reported Observational Screening & Specialist Review Preparation  

---

## 1. Project Overview

The **ManoSetu Developmental Screening Module** is a compassionate, observational screening interface designed to integrate into the existing ManoSetu parent web portal and mobile app ecosystem.

### Core Product Principles:
- **Observation-First:** Replaces intimidating diagnostic labels with observational child-development patterns across 10 functional domains.
- **Strict Clinical Safety Boundaries:** The tool **never** performs automated diagnoses, risk scoring, clinical classification, or algorithmic treatment recommendations. It collects structured observations and organizes them for qualified child-development specialists to review.
- **Anonymous Identity by Default:** Respects parent privacy by generating a unique `Developmental Profile ID` (`MS-CH-XXXXX`). The child's name is not required.
- **Dual Delivery Strategy:** Supports authenticated ManoSetu parent accounts and anonymous delivery via verified WhatsApp numbers.

---

## 2. Folder & Project Structure

```
├── PRODUCTION_HANDOFF.md       # Complete developer & architectural integration guide
├── package.json                # Dependencies & build scripts
├── metadata.json               # Platform metadata & permissions
├── index.html                  # HTML shell with ManoSetu typography & icon fonts
├── src/
│   ├── main.tsx                # App entry point
│   ├── App.tsx                 # Root coordinator, screen navigation & state manager
│   ├── types.ts                # TypeScript interfaces, domain schemas, question definitions
│   ├── index.css               # Global Tailwind CSS, custom keyframes & reduced-motion rules
│   │
│   ├── config/
│   │   └── constants.ts        # Centralized Play Store URLs, brand colors, API configs
│   │
│   ├── services/               # Clean API service boundaries for backend integration
│   │   ├── index.ts            # Service barrel exports
│   │   ├── screeningService.ts # Observation submission & profile fetching contracts
│   │   ├── whatsappService.ts  # WhatsApp OTP, verification & delivery scheduling contracts
│   │   ├── parentService.ts    # Parent account linking contracts
│   │   └── reportService.ts    # Report preparation status & download contracts
│   │
│   ├── data/
│   │   └── domains.ts          # 10 developmental domains & branching question bank
│   │
│   ├── utils/
│   │   └── formatters.ts       # Age calculator, phone formatting & display helpers
│   │
│   └── components/             # Modular UI components
│       ├── Header.tsx                    # ManoSetu website top bar with branding & navigation
│       ├── WebsiteFooter.tsx             # ManoSetu website bottom footer & safety disclaimer
│       ├── BottomNav.tsx                 # Mobile bottom navigation bar
│       ├── WelcomeScreen.tsx             # Screening onboarding & benefits overview
│       ├── ChampionDetailsScreen.tsx     # Child DOB, premature birth, language & parent mode
│       ├── DomainSelectionScreen.tsx     # 10 developmental domain selector
│       ├── DomainQuestionScreen.tsx      # Observation questions with conditional branching
│       ├── ImportantQuestionScreen.tsx   # Parent's open-ended primary concern/observation
│       ├── ReviewScreen.tsx              # Observation review & in-place edit summary
│       ├── ChampionProfileScreen.tsx     # Pre-submission structured profile overview
│       ├── FinalConfirmationScreen.tsx   # Neutral submission confirmation & CTAs
│       ├── TherapistReviewProcessScreen.tsx # 5-step parent transparency review walkthrough
│       ├── TherapistBriefScreen.tsx      # Specialist workspace (isolated from parent UI)
│       ├── WhatsAppDeliveryModal.tsx     # WhatsApp number entry & OTP verification modal
│       ├── PlayStoreButton.tsx           # Standard Google Play Store CTA link component
│       ├── PuzzleBackground.tsx          # Gentle floating puzzle brand background (5–12% opacity)
│       └── HomeHeroIllustration.tsx      # SVG brand illustration for onboarding
```

---

## 3. End-to-End Screening Flow

```
[1. Welcome / Landing]
         ↓ (Start Observation)
[2. Champion Details] (DOB, Prematurity, Languages, Parent/Anonymous Mode)
         ↓
[3. Domain Selection] (Choose 1 to 10 Developmental Areas)
         ↓
[4. Domain Questions] (Single-choice with conditional follow-up branching)
         ↓
[5. One Important Question] (Parent's primary focus in their own words)
         ↓
[6. Review & Edit Screen] (Parent confirms and can modify any previous answer)
         ↓
[7. Champion Profile Overview] (Structured preview of observations)
         ↓
[8. Submission Action]
         ↓
[9. Final Confirmation Screen] (Neutral confirmation + Developmental Profile ID)
   ├── Embedded CTA: "What Will Your Therapist Do?" → [10. 5-Step Transparency Flow]
   ├── Anonymous Parent CTA: "Get Your Report via WhatsApp" → [11. OTP Modal]
   ├── Play Store App Download Card → [Google Play Store]
   └── Return to Home
```

---

## 4. Data Model & Types

Defined in `src/types.ts`:

### 4.1 Champion & Session Details (`ChampionDetails`)
| Field | Type | Description |
|---|---|---|
| `dob` | `string` (YYYY-MM-DD) | Child's date of birth |
| `calculatedAgeMonths` | `number` | Derived age in months |
| `prematurity` | `'yes' \| 'no' \| 'notsure'` | Premature birth status |
| `languages` | `string[]` | Primary language(s) spoken at home |
| `otherLanguage` | `string` | Custom language if specified |
| `completedBy` | `'parent' \| 'grandparent' \| 'other'` | Relationship to child |
| `anonymousId` | `string` | Profile ID (e.g. `MS-CH-78429`) |
| `parentMode` | `'anonymous' \| 'verified'` | User authentication choice |
| `whatsAppNumber` | `string?` | 10-digit delivery mobile number |
| `whatsAppVerified` | `boolean?` | Phone OTP validation state |

### 4.2 Observation State (`ObservationState`)
| Field | Type | Description |
|---|---|---|
| `championDetails` | `ChampionDetails` | Child & session metadata |
| `selectedDomainIds` | `DomainId[]` | Array of selected domains (e.g. `['communication', 'play']`) |
| `domainAnswers` | `Record<string, string \| string[]>` | Map of `questionId` to selected value(s) |
| `conditionalAnswers` | `Record<string, string \| string[]>` | Map of triggered follow-up question IDs to values |
| `oneImportantQuestion` | `string` | Free-text narrative provided by parent |
| `isSubmitted` | `boolean` | Flag set on submission |
| `submittedAt` | `string?` | ISO timestamp of submission |
| `therapistNotes` | `string?` | Internal notes reserved for specialist workspace |

---

## 5. State Management & Navigation

- **Global Coordinator:** Handled in `src/App.tsx` via React state (`observationState`, `currentScreen`, `historyStack`).
- **Transactional History Stack:** Supports browser-like forward/backward navigation during multi-step screening questions.
- **In-Memory Caching:** Preserves parent answers when navigating back and forth between domains and review screens.

---

## 6. Prototype-Only Logic vs. Production Requirements

| Item | Current Prototype Behaviour | What Production Needs | Expected Backend Dependency |
|---|---|---|---|
| **WhatsApp OTP** | Simulates 400ms delay and accepts any 4-digit code (demo code: `4829`) | Real SMS / WhatsApp OTP gateway with rate-limiting, cooldown timer, and hashing | `POST /api/v1/auth/whatsapp/request-otp`<br>`POST /api/v1/auth/whatsapp/verify-otp` |
| **Observation Submission** | Stores observation in React memory state and marks `isSubmitted: true` | Persists observation record to PostgreSQL / Firestore database under therapist review queue | `POST /api/v1/screenings/submit` |
| **Developmental Profile ID** | Generated client-side via `MS-CH-` + 5 random digits | Generated server-side with guaranteed uniqueness and check-digits | Server-side UUID / sequence generator |
| **Demo Data Pre-population** | "Load Demo" button in top bar populates mock answers | Can be restricted to staging/testing environments via feature flags | Feature Flag: `VITE_ENABLE_DEMO_BUTTON=false` |
| **Therapist Workspace** | Prototype UI (`TherapistBriefScreen.tsx`) accessible via dev route | Separate authenticated internal therapist portal / EMR system | Protected Route with RBAC (Role-Based Access Control) |
| **WhatsApp Message Delivery** | Mock confirmation UI indicating report will be sent | Real worker/queue that sends the generated PDF report via WhatsApp Business API once approved by therapist | Gupshup / Twilio / Meta Cloud WhatsApp Webhook |

---

## 7. Service Integration Boundaries

Pre-built typed service wrappers are ready in `src/services/`:

1. **`screeningService.ts`**:
   - `submitObservation(state: ObservationState): Promise<SubmitObservationResponse>`
   - `getObservationById(anonymousId: string): Promise<ObservationState | null>`
2. **`whatsappService.ts`**:
   - `requestOtp(phoneNumber: string, anonymousId: string): Promise<RequestOtpResponse>`
   - `verifyOtp(phoneNumber: string, otp: string, anonymousId: string): Promise<VerifyOtpResponse>`
   - `scheduleDelivery(anonymousId: string, whatsAppNumber: string): Promise<ScheduleWhatsAppDeliveryResponse>`
3. **`parentService.ts`**:
   - `linkObservationToAccount(anonymousId: string, parentPhone: string): Promise<Response>`
4. **`reportService.ts`**:
   - `getReportStatus(anonymousId: string): Promise<ReportStatusResponse>`

*To connect real APIs, replace the mock `Promise` responses in these service files with `fetch()` or `axios` calls using `API_CONFIG.baseUrl`.*

---

## 8. WhatsApp Report Delivery Architecture

```
[Anonymous Parent Submits Observation]
              ↓
[Clicks: "Get Your Report via WhatsApp"]
              ↓
[Enters 10-Digit Mobile Number] (Champion name is NEVER requested)
              ↓
[Backend sends OTP via WhatsApp API]
              ↓
[Parent enters 4-Digit OTP]
              ↓
[Number Verified & Linked to Profile ID in DB]
              ↓
[Therapist Conducts Human Review]
              ↓
[Report Generated] → [Automated WhatsApp Bot dispatches PDF Report to Parent]
```

---

## 9. Google Play Store Configuration

The official application URL is centralized in `src/config/constants.ts`:

```typescript
export const MANOSETU_PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=org.manosetu.parent';
```

All buttons in the application import and use this constant. To update the link in the future, change it in this single file.

---

## 10. Therapist Workspace Separation

- The parent-facing navigation bar (`Header.tsx` and `BottomNav.tsx`) includes **only**: `Home`, `Observe`, and `Review`.
- The parent transparency screen (`TherapistReviewProcessScreen.tsx`) explains *how* specialists review observations, but **never exposes private therapist clinical notes, internal reasoning, or editing tools**.
- The therapist workspace component (`TherapistBriefScreen.tsx`) is isolated and ready to be connected to ManoSetu's clinical staff portal.

---

## 11. Environment & Configuration Variables

Create a `.env` file in the project root:

```env
# ManoSetu Backend API Gateway
VITE_API_BASE_URL=https://api.manosetu.org/v1

# Feature Flags
VITE_ENABLE_DEMO_BUTTON=false
VITE_ENVIRONMENT=production
```

---

## 12. Clinical Safety Guardrails (Non-Negotiable)

When extending the screening codebase, the development team must ensure:
1. **No Automated Diagnoses:** Never render algorithmic scorecards like "Child is at High Risk for Autism" or "80% Delayed".
2. **Standard Terminology:** Always refer to the output as a *"Professional Developmental Report"* prepared by qualified human professionals.
3. **Neutral Language:** Submission confirmations must remain neutral (*"Your observations have been submitted"*) without positive or negative valences.

---

## 13. Build & Run Instructions

### Prerequisites
- Node.js 18+ or 20+
- npm 9+ or yarn 1.22+

### Development Server
```bash
npm install
npm run dev
# Starts server at http://localhost:3000
```

### Production Build & Typecheck
```bash
# Validate TypeScript types without emitting
npm run lint

# Build optimized production bundle to /dist
npm run build
```

---

## 14. Action Items for ManoSetu Backend & Web Team

1. **Implement Backend Endpoints:**
   - [ ] Implement `POST /api/v1/screenings/submit` to store raw domain observations and parent comments.
   - [ ] Implement WhatsApp OTP sending & verification via SMS/WhatsApp gateway.
   - [ ] Store delivery phone mapping for anonymous `Developmental Profile ID`s.
2. **Therapist Dashboard Integration:**
   - [ ] Connect `TherapistBriefScreen` data schema to the clinical backend queue.
   - [ ] Build PDF report generation pipeline with therapist sign-off.
3. **ManoSetu Website Embedding:**
   - [ ] Mount the screening React bundle onto the ManoSetu website routing tree (e.g. `https://manosetu.org/screening`).
   - [ ] Switch `VITE_ENABLE_DEMO_BUTTON` to `false` for production deployment.
