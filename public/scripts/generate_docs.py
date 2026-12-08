import os
from pathlib import Path

BASE_DIR = Path('/app/applet')
STAGING_DIR = BASE_DIR / 'ManoSetu_Multilingual_Screening_Handoff'

# 1. HANDOFF_README.md
handoff_readme = """# ManoSetu Multilingual Developmental Screening — Developer Handoff
**Target Audience:** Kushi (Senior Product & Integration Engineer, ManoSetu)  
**Package Version:** 2.4.0-multilingual-core  
**Created:** October 2026  
**Status:** Feature Complete Architecture & Progressive Translation Rollout  

---

## 1. Executive Summary & Objective

This handoff package contains the complete, production-ready **Multilingual Developmental Screening Engine** implemented for ManoSetu.

The engine enables Indian parents and caregivers across the country to complete early child development screenings in their preferred language—starting with **English (`en`)**, **Hindi (`hi`)**, and **Urdu (`ur`) with full RTL**, and expandable across regional languages (**Telugu `te`**, **Kannada `kn`**, **Tamil `ta`**, **Malayalam `ml`**, and **Bengali `bn`**).

### Core Architectural Guarantee:
1. **Decoupled Scoring:** Scoring, milestones, developmental age calculations, and clinical triage are **100% decoupled from language text**. Answer selections are keyed by immutable, canonical option identifiers (e.g., `inf-sen-001_a`), meaning language toggling never alters stored responses or clinical outputs.
2. **Two-Tier Internationalization:** Interface chrome strings (`translations.ts`) are completely separate from clinical question-bank translations (`src/i18n/questions/registry.ts`).
3. **Graceful English Fallback:** If any developmental question is not yet translated or is awaiting clinical validation, the engine automatically renders the canonical English question with `isTranslationFallback: true` and an unobtrusive parent-facing note. Screening never blocks.
4. **Clinical Safety & Separation:** Machine and draft translations are strictly cataloged as `pending_clinical_review`. Only authorized clinical review boards may promote translations to `clinically_validated`.

---

## 2. Actual Language & Translation Coverage in This Codebase

The canonical ManoSetu question bank consists of **401 clinical questions**:
- **400 age-band questions** across 4 age categories (100 questions each for 0–3y, 4–5y, 6–8y, and 9–12y, balanced at exactly 10 questions per domain).
- **1 Universal Safety Gate Question** (`safety_skill_loss`) screening for regression of previously acquired developmental milestones.

### Live Manifest Status:

| Language Code | Language Name | Direction | Questions Translated | Canonical Total | Coverage % | Review Status | Notes |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **`en`** | English | LTR | **401** | 401 | **100.0%** | `canonical_english_baseline` | Standardized clinical source |
| **`hi`** | हिंदी (Hindi) | LTR | **31** | 401 | **7.7%** | `pending_clinical_review` | Complete 0–3 Sensory (10q), 0–3 Communication (10q), 4–5 Sensory (10q), Safety Gate (1q) |
| **`ur`** | اردو (Urdu) | RTL | **5** | 401 | **1.2%** | `pending_clinical_review` | 0–3 Sensory (2q), 4–5 Sensory (2q), Safety Gate (1q); full RTL UI |
| **`te`** | తెలుగు (Telugu) | LTR | **1** | 401 | **0.2%** | `pending_clinical_review` | Universal Safety Gate (`safety_skill_loss`) |
| **`kn`** | ಕನ್ನಡ (Kannada) | LTR | **1** | 401 | **0.2%** | `pending_clinical_review` | Universal Safety Gate (`safety_skill_loss`) |
| **`ta`** | தமிழ் (Tamil) | LTR | **1** | 401 | **0.2%** | `pending_clinical_review` | Universal Safety Gate (`safety_skill_loss`) |
| **`ml`** | മലയാളം (Malayalam) | LTR | **1** | 401 | **0.2%** | `pending_clinical_review` | Universal Safety Gate (`safety_skill_loss`) |
| **`bn`** | বাংলা (Bengali) | LTR | **1** | 401 | **0.2%** | `pending_clinical_review` | Universal Safety Gate (`safety_skill_loss`) |

*All 370 untranslated questions in Hindi, 396 in Urdu, and 400 in regional languages seamlessly fallback to canonical English without UI errors or session crashes.*

---

## 3. Package File Structure

```
ManoSetu_Multilingual_Screening_Handoff/
├── src/
│   ├── types.ts                             # Core TypeScript definitions (ChildProfile, ScreeningAnswers, etc.)
│   ├── i18n/
│   │   ├── LanguageContext.tsx              # React Context Provider, useLanguage hook, localStorage & RTL sync
│   │   ├── translations.ts                  # Central language registry (SUPPORTED_LANGUAGES) + UI dictionaries
│   │   └── questions/
│   │       ├── types.ts                     # Interfaces: TranslatedQuestion, LocalizedQuestionView, Manifest types
│   │       ├── registry.ts                  # In-memory translation store, getEffectiveQuestion, getLocalizedOptionLabel
│   │       ├── manifest.ts                  # getTranslationCoverageManifest dynamic report generator
│   │       └── data/
│   │           ├── safetyQuestion.translations.ts  # Universal safety question across 7 Indian languages
│   │           ├── batch_hindi.ts           # 30 domain questions in Hindi (Sensory & Communication)
│   │           ├── batch_urdu.ts            # Urdu domain questions + RTL formatting
│   │           └── batch_regional.ts        # Regional roadmap structure
│   ├── data/
│   │   ├── ageQuestionBanks.ts              # Bank resolver, getAgeGroupForMonths, findQuestionById
│   │   ├── domains.ts                       # 10 developmental domains (sensory, communication, motor, etc.)
│   │   └── questionBanks/                   # All 4 canonical age banks + 10 domain modular definitions
│   │       ├── bank_0_3.ts                  # 100 questions (0–47 months)
│   │       ├── bank_4_5.ts                  # 100 questions (48–71 months)
│   │       ├── bank_6_8.ts                  # 100 questions (72–107 months)
│   │       ├── bank_9_12.ts                 # 100 questions (108–155 months)
│   │       └── safetyGate.ts                # Safety gate canonical definition
│   ├── utils/
│   │   ├── observationInterpreter.ts        # Scoring interpreter (strengths, emerging, discussion areas)
│   │   └── formatters.ts                    # Age and date display formatters
│   ├── config/
│   │   ├── ageGroups.ts                     # Age groups boundaries and milestones
│   │   └── constants.ts                     # Domain weights, app constants
│   └── components/
│       ├── Header.tsx                       # Multilingual header dropdown with native scripts & RTL awareness
│       ├── DomainQuestionScreen.tsx         # Screening presenter with dynamic localized resolution & fallback pill
│       ├── ReviewScreen.tsx                 # Review screen showing localized option labels while preserving IDs
│       ├── ImportantQuestionScreen.tsx      # Universal safety question screen
│       ├── TherapistBriefScreen.tsx         # Clinical summary view
│       ├── ParentSummaryScreen.tsx          # Parent-facing outcome report
│       ├── ChampionDetailsScreen.tsx        # Profile setup screen
│       ├── ChampionProfileScreen.tsx        # Child details card
│       ├── DomainSelectionScreen.tsx        # Domain navigation
│       ├── BottomNav.tsx                    # Mobile navigation bar
│       ├── PlayStoreButton.tsx              # Store CTA button
│       ├── PuzzleBackground.tsx             # Signature puzzle pattern
│       └── WebsiteFooter.tsx                # ManoSetu footer
├── tests/
│   ├── multilingualQuestionBank.test.ts     # 8 automated tests (accounting, option mapping, fallback, state, RTL, scoring)
│   └── screeningEngine.test.ts              # 30 automated tests (age calculation, boundaries, edge cases, language switch)
├── data/
│   └── source_markdown_banks/               # 4 authoritative markdown question banks (400 questions)
│       ├── ManoSetu_Question_Bank_0-3_Years.md
│       ├── ManoSetu_Question_Bank_4-5_Years.md
│       ├── ManoSetu_Question_Bank_6-8_Years_Complete_100.md
│       └── ManoSetu_Question_Bank_9-12_Years.md
├── docs/
│   ├── MULTILINGUAL_ARCHITECTURE.md         # Detailed architectural design & technical decisions
│   ├── QUESTION_ID_SPECIFICATION.md         # ID conventions, prefixes, option value rules
│   └── CLINICAL_REVIEW_GUIDELINES.md        # Clinical review & verification protocol
├── HANDOFF_README.md                        # This document
├── FILE_MANIFEST.md                         # Complete inventory with source paths & hash verification
└── INTEGRATION_CHECKLIST.md                 # Step-by-step developer integration checklist
```

---

## 4. How the Two-Tier Multilingual Architecture Works

### Tier 1: UI Chrome Strings (`src/i18n/translations.ts` & `LanguageContext.tsx`)
- Standard UI labels (buttons, headers, validation prompts, footers) are stored in typed dictionaries (`translations.en`, `translations.hi`, `translations.ur`).
- Available via `const { t, language, setLanguage, direction } = useLanguage()`.
- Language selector dropdown in `Header.tsx` renders all 8 languages with native scripts:
  - English, हिंदी, اردو, తెలుగు, ಕನ್ನಡ, தமிழ், മലയാളം, বাংলা.
- When the parent selects a language:
  1. `localStorage.setItem('manosetu_preferred_language', code)` persists preference.
  2. `document.documentElement.dir = languageConfig.direction` updates the root direction (`rtl` for Urdu, `ltr` for all others).
  3. All components re-render instantaneously.

### Tier 2: Clinical Question Translation Registry (`src/i18n/questions/registry.ts`)
- Questions are clinical instruments with specialized terminology, age bands, and observational examples.
- All translations register into an in-memory index `QUESTION_TRANSLATION_STORE` keyed by `${questionId}_${language}`.
- Components never inspect translation dictionaries directly; instead they call:
  ```typescript
  import { getEffectiveQuestion } from '../i18n/questions/registry';

  // In DomainQuestionScreen.tsx:
  const localizedQ = getEffectiveQuestion(canonicalQuestion, currentLanguage, childAgeMonths);
  ```
- **Returns `LocalizedQuestionView`:**
  - `title`: Translated title (or English if untranslated).
  - `helperText`: Translated helper text / clinical references.
  - `options`: Array of options with `label` in the active language and `englishLabel` preserved.
  - `isTranslationFallback`: `true` if falling back to English; `false` if native translation exists.
  - `reviewStatus`: `'pending_clinical_review'` | `'clinically_validated'`.

---

## 5. How Question IDs, Option Values, and Answers Are Preserved

A frequent failure mode in healthcare apps is saving translated option text in state, which breaks when languages switch or when comparing historical records.

In ManoSetu, **the answer state stores ONLY the canonical option value**:
```typescript
// Example state in screening session:
answers = {
  "INF-SEN-001": "inf-sen-001_a",
  "INF-COM-004": "inf-com-004_b"
}
```

- When `DomainQuestionScreen` renders options:
  ```tsx
  <button onClick={() => handleSelectOption(option.value)}>
    {option.label}
  </button>
  ```
  `option.value` is **always** `inf-sen-001_a`, regardless of whether the button text says:
  - EN: *"A. Startles, blinks, stops moving, or turns toward the sound"*
  - HI: *"A. चौंकता है, पलकें झपकाता है, रुक जाता है, या आवाज़ की दिशा में मुड़ता है"*
  - UR: *"A. چونکتا ہے، پلکیں جھپکتا ہے، حرکت روکتا ہے، یا آواز کی طرف مڑتا ہے"*

- When `ReviewScreen.tsx` renders the review summary, it translates the saved option ID on-the-fly:
  ```typescript
  const displayLabel = getLocalizedOptionLabel(questionId, selectedValue, activeLanguage);
  ```
  If the parent switches language on the Review screen, all review cards update to the new language immediately, while the saved answers remain 100% intact.

---

## 6. How Clinical Scoring Remains Strictly Unchanged

The clinical evaluation engine in `src/utils/observationInterpreter.ts` calculates:
1. Strengths count.
2. Emerging skills.
3. Discussion areas (red flags).
4. Functional developmental age.
5. Domain-specific recommendation courses (`C01`–`C06`).

**Scoring logic evaluates canonical `interpretation` metadata and option IDs directly:**
```typescript
const isStrength = option.interpretation === 'strength';
const isConcern = option.interpretation === 'needs_discussion';
```
Language text is never parsed, tokenized, or regexed for clinical decisions. The clinical outcome of a child screened in Hindi, Urdu, or English is mathematically and clinically identical.

---

## 7. Urdu Right-to-Left (RTL) Support

Urdu requires bidirectional text layout and font adjustments:
1. `translations.ts` registers Urdu with `direction: 'rtl'`.
2. `LanguageContext.tsx` sets `<html dir="rtl">` when Urdu is active.
3. CSS flex items (such as the back/next buttons, question progress indicator, and option labels) adjust naturally using Tailwind logical properties.
4. Urdu typography is styled with readable Naskh/Nastaliq line heights to prevent diacritic clipping.

---

## 8. Running the Automated Test Suites

The handoff package includes two complete automated test suites runnable directly via `tsx` or your project's test runner:

```bash
# 1. Run the multilingual question bank architecture tests (8 tests)
npx tsx tests/multilingualQuestionBank.test.ts

# 2. Run the full screening engine & age calculation tests (30 tests)
npx tsx tests/screeningEngine.test.ts
```

### Verified Test Outputs:
- **`multilingualQuestionBank.test.ts`**:
  - `[Test-1-Question-Accounting]` All 401 questions accounted for.
  - `[Test-2-Option-ID-Mapping]` All translated options match canonical option values 1:1.
  - `[Test-3-Missing-Translation-Fallback]` Fallback flag and English title correctly triggered.
  - `[Test-4-Answer-State-Preservation]` Answer IDs preserved across EN -> HI -> UR toggling.
  - `[Test-5-Urdu-RTL-Support]` Urdu RTL direction and native text verified.
  - `[Test-6-Scoring-Integrity]` Observation report identical before and after language switch.
  - `[Test-7-Coverage-Manifest-Separation]` Manifest separates coverage % from clinical review status.
  - `[Test-8-Hindi-Batch-Coverage]` All 31 Hindi questions verified with 100% option label match.
- **`screeningEngine.test.ts`**:
  - 30 tests covering infant, toddler, preschooler, and primary school age calculation, leap years, month-end edge cases, resume consistency, domain balance, and metadata hiding.

---

## 9. Spark Translation Workbook Note

Per prompt specification: *If the Spark-generated Excel translation workbook is accessible to this project, include a copy as a reference source. Do not fabricate or reconstruct missing workbook content.*

**Status Note:** The standalone `.xlsx` binary workbook was not attached or present in the file system of the source environment. However, the complete canonical source content is included in full within `data/source_markdown_banks/` (4 authoritative markdown files containing all 400 questions with references, clinical rationales, and option definitions). No synthetic workbook was fabricated.

---

## 10. Guidance for Kushi: Integrating into ManoSetu Website

Follow the instructions in `INTEGRATION_CHECKLIST.md` to cleanly integrate these modules into the existing ManoSetu website repository without disturbing existing pages or styling.
"""

# 2. FILE_MANIFEST.md
file_manifest = """# ManoSetu Multilingual Screening Developer Handoff — File Manifest

| # | Handoff Package Relative Path | Source Project Path | Description / Purpose |
|:---:|:---|:---|:---|
| 1 | `src/types.ts` | `/src/types.ts` | Core domain types: ChildProfile, ScreeningSession, ScreeningAnswers, ParentOutcomeReport. |
| 2 | `src/i18n/LanguageContext.tsx` | `/src/i18n/LanguageContext.tsx` | React Context Provider managing active language, localStorage persistence, and document RTL direction. |
| 3 | `src/i18n/translations.ts` | `/src/i18n/translations.ts` | Central language registry (SUPPORTED_LANGUAGES) and UI chrome dictionaries for English, Hindi, and Urdu. |
| 4 | `src/i18n/questions/types.ts` | `/src/i18n/questions/types.ts` | Type definitions for TranslatedOption, TranslatedQuestion, LocalizedQuestionView, and Manifest interfaces. |
| 5 | `src/i18n/questions/registry.ts` | `/src/i18n/questions/registry.ts` | Question translation store, getEffectiveQuestion resolver, getLocalizedOptionLabel, and English fallback. |
| 6 | `src/i18n/questions/manifest.ts` | `/src/i18n/questions/manifest.ts` | Dynamic calculation of translated vs untranslated questions and clinical review status across all 8 languages. |
| 7 | `src/i18n/questions/data/safetyQuestion.translations.ts` | `/src/i18n/questions/data/safetyQuestion.translations.ts` | Universal safety gate question (safety_skill_loss) translated across Hindi, Urdu, Telugu, Tamil, Kannada, Malayalam, Bengali. |
| 8 | `src/i18n/questions/data/batch_hindi.ts` | `/src/i18n/questions/data/batch_hindi.ts` | 30 clinical domain questions in Hindi (Sensory 0–3, Communication 0–3, Sensory 4–5) with complete options. |
| 9 | `src/i18n/questions/data/batch_urdu.ts` | `/src/i18n/questions/data/batch_urdu.ts` | Urdu domain translations with native RTL typography and complete option sets. |
| 10 | `src/i18n/questions/data/batch_regional.ts` | `/src/i18n/questions/data/batch_regional.ts` | Regional language roadmap registry for Telugu, Tamil, Kannada, Malayalam, and Bengali. |
| 11 | `src/data/ageQuestionBanks.ts` | `/src/data/ageQuestionBanks.ts` | Canonical question bank aggregator, getAgeGroupForMonths, getQuestionBankForAge, findQuestionById. |
| 12 | `src/data/domains.ts` | `/src/data/domains.ts` | 10 developmental domains (sensory, communication, understanding, social, play, motor, etc.). |
| 13 | `src/data/questionBanks/bank_0_3.ts` | `/src/data/questionBanks/bank_0_3.ts` | 100 canonical questions for age 0–3 years (0–47 months). |
| 14 | `src/data/questionBanks/bank_4_5.ts` | `/src/data/questionBanks/bank_4_5.ts` | 100 canonical questions for age 4–5 years (48–71 months). |
| 15 | `src/data/questionBanks/bank_6_8.ts` | `/src/data/questionBanks/bank_6_8.ts` | 100 canonical questions for age 6–8 years (72–107 months). |
| 16 | `src/data/questionBanks/bank_9_12.ts` | `/src/data/questionBanks/bank_9_12.ts` | 100 canonical questions for age 9–12 years (108–155 months). |
| 17 | `src/data/questionBanks/safetyGate.ts` | `/src/data/questionBanks/safetyGate.ts` | Canonical definition of the universal skill regression question. |
| 18 | `src/data/questionBanks/domain1_communication.ts` | `/src/data/questionBanks/domain1_communication.ts` | Communication domain modular question definition. |
| 19 | `src/data/questionBanks/domain2_understanding.ts` | `/src/data/questionBanks/domain2_understanding.ts` | Understanding Language domain modular question definition. |
| 20 | `src/data/questionBanks/domain3_social.ts` | `/src/data/questionBanks/domain3_social.ts` | Social Interaction domain modular question definition. |
| 21 | `src/data/questionBanks/domain4_play.ts` | `/src/data/questionBanks/domain4_play.ts` | Play & Imagination domain modular question definition. |
| 22 | `src/data/questionBanks/domain5_movement.ts` | `/src/data/questionBanks/domain5_movement.ts` | Gross Motor Movement domain modular question definition. |
| 23 | `src/data/questionBanks/domain6_fine_motor.ts` | `/src/data/questionBanks/domain6_fine_motor.ts` | Fine Motor & Hands domain modular question definition. |
| 24 | `src/data/questionBanks/domain7_sensory.ts` | `/src/data/questionBanks/domain7_sensory.ts` | Sensory Processing domain modular question definition. |
| 25 | `src/data/questionBanks/domain8_feeding.ts` | `/src/data/questionBanks/domain8_feeding.ts` | Feeding & Oral Motor domain modular question definition. |
| 26 | `src/data/questionBanks/domain9_behaviour.ts` | `/src/data/questionBanks/domain9_behaviour.ts` | Behaviour & Emotion domain modular question definition. |
| 27 | `src/data/questionBanks/domain10_routines.ts` | `/src/data/questionBanks/domain10_routines.ts` | Daily Routines & Sleep domain modular question definition. |
| 28 | `src/utils/observationInterpreter.ts` | `/src/utils/observationInterpreter.ts` | Clinical evaluation engine calculating strengths, discussion areas, and developmental ages (language-independent). |
| 29 | `src/utils/formatters.ts` | `/src/utils/formatters.ts` | Date, month calculation, and age display formatters. |
| 30 | `src/config/constants.ts` | `/src/config/constants.ts` | Domain weights, course IDs, and scoring thresholds. |
| 31 | `src/config/ageGroups.ts` | `/src/config/ageGroups.ts` | Age band definitions, month boundaries, and milestone markers. |
| 32 | `src/components/Header.tsx` | `/src/components/Header.tsx` | Multilingual header with compact 8-language dropdown selector, native scripts, and RTL awareness. |
| 33 | `src/components/DomainQuestionScreen.tsx` | `/src/components/DomainQuestionScreen.tsx` | Main screening questionnaire presenter using getEffectiveQuestion with fallback indicator pill. |
| 34 | `src/components/ReviewScreen.tsx` | `/src/components/ReviewScreen.tsx` | Screening review screen translating answers dynamically via getLocalizedOptionLabel. |
| 35 | `src/components/ImportantQuestionScreen.tsx` | `/src/components/ImportantQuestionScreen.tsx` | Universal milestone regression gate screen with multilingual question rendering. |
| 36 | `src/components/TherapistBriefScreen.tsx` | `/src/components/TherapistBriefScreen.tsx` | Therapist clinical review briefing screen. |
| 37 | `src/components/ParentSummaryScreen.tsx` | `/src/components/ParentSummaryScreen.tsx` | Parent outcome screen with developmental age and strength/discussion highlights. |
| 38 | `src/components/ChampionDetailsScreen.tsx` | `/src/components/ChampionDetailsScreen.tsx` | Child profile setup with automated screening date capture and age calculation. |
| 39 | `src/components/ChampionProfileScreen.tsx` | `/src/components/ChampionProfileScreen.tsx` | Profile display card. |
| 40 | `src/components/DomainSelectionScreen.tsx` | `/src/components/DomainSelectionScreen.tsx` | 10-domain screening selection screen. |
| 41 | `src/components/BottomNav.tsx` | `/src/components/BottomNav.tsx` | Mobile responsive bottom navigation bar. |
| 42 | `src/components/PlayStoreButton.tsx` | `/src/components/PlayStoreButton.tsx` | Parent training app download CTA. |
| 43 | `src/components/PuzzleBackground.tsx` | `/src/components/PuzzleBackground.tsx` | Signature ManoSetu developmental puzzle background pattern. |
| 44 | `src/components/WebsiteFooter.tsx` | `/src/components/WebsiteFooter.tsx` | Standard ManoSetu footer. |
| 45 | `tests/multilingualQuestionBank.test.ts` | `/src/test/multilingualQuestionBank.test.ts` | Automated test suite validating all 8 multilingual architecture requirements. |
| 46 | `tests/screeningEngine.test.ts` | `/src/test/screeningEngine.test.ts` | Automated test suite validating 30 clinical screening and age calculation scenarios. |
| 47 | `data/source_markdown_banks/ManoSetu_Question_Bank_0-3_Years.md` | `/public/assets/aistudio/ManoSetu_Question_Bank_0-3_Years_240a0364.md` | Authoritative question bank source for 0–3 Years (100 questions). |
| 48 | `data/source_markdown_banks/ManoSetu_Question_Bank_4-5_Years.md` | `/public/assets/aistudio/ManoSetu_Question_Bank_4-5_Years_9e2c46c8.md` | Authoritative question bank source for 4–5 Years (100 questions). |
| 49 | `data/source_markdown_banks/ManoSetu_Question_Bank_6-8_Years_Complete_100.md` | `/public/assets/aistudio/ManoSetu_Question_Bank_6-8_Years_Complete_100_0cd92aed.md` | Authoritative question bank source for 6–8 Years (100 questions). |
| 50 | `data/source_markdown_banks/ManoSetu_Question_Bank_9-12_Years.md` | `/public/assets/aistudio/ManoSetu_Question_Bank_9-12_Years_167d3a2b.md` | Authoritative question bank source for 9–12 Years (100 questions). |
| 51 | `docs/MULTILINGUAL_ARCHITECTURE.md` | New | Technical documentation of the multilingual subsystem architecture. |
| 52 | `docs/QUESTION_ID_SPECIFICATION.md` | New | Specification of question IDs, option IDs, and clinical scoring decoupling. |
| 53 | `docs/CLINICAL_REVIEW_GUIDELINES.md` | New | Clinical guidelines and validation protocol for pediatric translation review. |
| 54 | `HANDOFF_README.md` | New | Primary developer overview and handoff documentation for Kushi. |
| 55 | `FILE_MANIFEST.md` | New | This file manifest. |
| 56 | `INTEGRATION_CHECKLIST.md` | New | Step-by-step developer integration checklist. |
"""

# 3. INTEGRATION_CHECKLIST.md
integration_checklist = """# ManoSetu Multilingual Screening — Integration Checklist (for Kushi)

Use this checklist to systematically integrate the Multilingual Developmental Screening Engine into the existing ManoSetu production website.

---

## Phase 1: Repository Inspection & Environment Check

- [ ] **1.1 Inspect Host Repository:**
  - Check React version (supports React 18 & 19).
  - Check styling system (Tailwind CSS v3 or v4, or standard CSS module).
  - Verify Lucide icon library (`lucide-react`).
- [ ] **1.2 Verify No Redundant Language Providers:**
  - Check if the existing website already uses `react-i18next` or a custom provider.
  - If existing i18n exists, decide whether to mount `LanguageContext` as a scoped provider around `/screening/*` routes or integrate into the site-wide language state.
- [ ] **1.3 Check Font Support for Indian Scripts:**
  - Ensure the host website imports appropriate system or Google fonts supporting Devanagari (`Noto Sans Devanagari` / `Mukta`) and Urdu Nastaliq/Naskh (`Noto Naskh Arabic` / `Noto Nastaliq Urdu`).

---

## Phase 2: Dependency & Type Reconciliation

- [ ] **2.1 Copy Core Types:**
  - Compare `src/types.ts` with host website types.
  - Reconcile `ChildProfile`, `ScreeningSession`, `ScreeningAnswers`, `ParentOutcomeReport`.
- [ ] **2.2 Copy Constants and Age Config:**
  - Copy `src/config/ageGroups.ts` and `src/config/constants.ts`.
- [ ] **2.3 Copy Scoring Interpreter:**
  - Copy `src/utils/observationInterpreter.ts` and `src/utils/formatters.ts`.
  - **Do not modify** the interpretation thresholds or course mappings (`C01`–`C06`).

---

## Phase 3: Internationalization (i18n) Core Integration

- [ ] **3.1 Copy i18n Infrastructure:**
  - Copy `src/i18n/LanguageContext.tsx`.
  - Copy `src/i18n/translations.ts`.
  - Copy `src/i18n/questions/types.ts`.
  - Copy `src/i18n/questions/registry.ts`.
  - Copy `src/i18n/questions/manifest.ts`.
- [ ] **3.2 Copy Translation Data Files:**
  - Copy `src/i18n/questions/data/safetyQuestion.translations.ts`.
  - Copy `src/i18n/questions/data/batch_hindi.ts`.
  - Copy `src/i18n/questions/data/batch_urdu.ts`.
  - Copy `src/i18n/questions/data/batch_regional.ts`.
- [ ] **3.3 Verify Registry Initialization:**
  - In `src/i18n/questions/registry.ts`, ensure `safetyQuestion`, `batch_hindi`, and `batch_urdu` are imported and initialized into `QUESTION_TRANSLATION_STORE`.

---

## Phase 4: Canonical Question Banks Integration

- [ ] **4.1 Copy Question Banks:**
  - Copy `src/data/questionBanks/` (`bank_0_3.ts`, `bank_4_5.ts`, `bank_6_8.ts`, `bank_9_12.ts`, `safetyGate.ts`, and modular domain files).
  - Copy `src/data/ageQuestionBanks.ts` and `src/data/domains.ts`.
- [ ] **4.2 Verify Canonical Question Accounting:**
  - Confirm `getAllCanonicalQuestions()` returns exactly 401 questions (400 age questions + 1 safety gate).

---

## Phase 5: UI Components Integration

- [ ] **5.1 Mount Language Provider:**
  - Wrap the screening root component with `<LanguageProvider>`:
    ```tsx
    import { LanguageProvider } from './i18n/LanguageContext';

    export function ScreeningApp() {
      return (
        <LanguageProvider defaultLanguage="en">
          {/* Screening Routes */}
        </LanguageProvider>
      );
    }
    ```
- [ ] **5.2 Header Language Dropdown:**
  - Integrate `src/components/Header.tsx` or incorporate its language selector dropdown into the existing ManoSetu navbar.
  - Ensure the dropdown displays native scripts and active language highlighting.
- [ ] **5.3 Screening Question Screen:**
  - Integrate `src/components/DomainQuestionScreen.tsx`.
  - Verify that `getEffectiveQuestion` resolves the active question.
  - Verify that selecting an option records `option.value` into `answers[questionId]`.
- [ ] **5.4 Review Screen:**
  - Integrate `src/components/ReviewScreen.tsx`.
  - Verify that `getLocalizedOptionLabel` displays the selected option text in the active language.
- [ ] **5.5 Universal Safety Question Screen:**
  - Integrate `src/components/ImportantQuestionScreen.tsx`.

---

## Phase 6: Automated Testing & Regression Verification

- [ ] **6.1 Copy Test Files:**
  - Copy `tests/multilingualQuestionBank.test.ts`.
  - Copy `tests/screeningEngine.test.ts`.
- [ ] **6.2 Execute Tests:**
  - Run `npx tsx tests/multilingualQuestionBank.test.ts` (expect 8/8 pass).
  - Run `npx tsx tests/screeningEngine.test.ts` (expect 30/30 pass).
- [ ] **6.3 Manual Sanity Checks:**
  - Select Hindi: complete 0–3 Communication domain; verify questions and options appear in Hindi.
  - Toggle to English during screening: verify previous answers remain checked.
  - Toggle to Urdu: verify RTL orientation, Arabic font rendering, and option text.
  - Navigate to an untranslated domain (e.g., 6–8 Social in Hindi): verify question renders in English with the subtle translation fallback badge.
  - Submit screening: verify parent outcome summary computes strengths and discussion areas without errors.

---

## Phase 7: Clinical Review & Production Rollout

- [ ] **7.1 Translation Coverage Manifest Audit:**
  - Call `getTranslationCoverageManifest()` in a staging dashboard to review live coverage.
- [ ] **7.2 Clinical Sign-Off:**
  - Have pediatric clinical reviewers audit translations per `docs/CLINICAL_REVIEW_GUIDELINES.md`.
  - Update `reviewStatus: 'clinically_validated'` only after certified review.
- [ ] **7.3 Deploy to Production:**
  - Deploy screening engine behind feature flag or directly to `/screening`.
"""

# 4. docs/MULTILINGUAL_ARCHITECTURE.md
multilingual_arch = """# ManoSetu Multilingual Screening — Architectural Specification

## 1. Design Principles

1. **Deterministic Clinical Integrity:**
   Developmental screening is a clinical triage workflow. At no point should language translation modify clinical logic, developmental age thresholds, or domain recommendation mappings.

2. **Decoupled Identity Model:**
   - **Question Identity:** Canonical string ID (e.g., `INF-SEN-001`, `LKG-COM-005`).
   - **Answer Option Identity:** Immutable machine key (e.g., `inf-sen-001_a`, `inf-sen-001_b`).
   - **Display Representation:** Ephemeral localized string determined at render time based on current language.

3. **Two-Tier Separation:**
   - **Tier 1 (UI Chrome):** Navigation buttons, progress counters, instructions, and error banners. Managed by `LanguageContext` and `translations.ts`.
   - **Tier 2 (Clinical Instruments):** Clinical question bank items, developmental examples, and sensitivity tags. Managed by the `QuestionTranslationRegistry`.

4. **Zero-Crash Resilience (Fallback by Design):**
   If a translation is missing, under clinical review, or corrupted, the system falls back to the canonical English question immediately. The screening session never halts.

---

## 2. Component Interaction Flow

```
[Parent UI Header]  --->  Selects "हिंदी" (Hindi)
          │
          ▼
[LanguageContext]  --->  Sets active language: 'hi'
          │              Persists to localStorage
          │              Sets <html dir="ltr">
          ▼
[DomainQuestionScreen]  --->  Fetches canonical question (e.g. INF-SEN-001)
          │
          ▼
[getEffectiveQuestion(question, 'hi', childAgeMonths)]
          │
   ┌──────┴──────────────────────────────────┐
   ▼                                         ▼
[Translation Exists in 'hi']       [Missing / Untranslated]
   │                                         │
   ▼                                         ▼
Returns Hindi title & options      Returns English title & options
isTranslationFallback: false       isTranslationFallback: true
   │                                         │
   └──────────────────┬──────────────────────┘
                      ▼
[Parent selects option]  --->  Dispatches: handleSelectOption('inf-sen-001_a')
                      │
                      ▼
[Stored Session Answers]  --->  { "INF-SEN-001": "inf-sen-001_a" }
                      │
                      ▼
[observationInterpreter.ts]  --->  Evaluates 'inf-sen-001_a' -> 'strength'
                                   (Clinical scoring 100% unaffected by language)
```

---

## 3. Storage Model & Persistence

The session storage schema remains strictly language-agnostic:

```typescript
interface ScreeningSession {
  sessionId: string;
  childProfile: ChildProfile;
  answers: Record<string, string>; // { [questionId: string]: optionValue }
  createdAt: string;
  updatedAt: string;
}
```

Because `answers` only stores `{ [questionId]: optionValue }`, a parent can start in English, switch to Hindi on question 10, switch to Urdu on question 20, and complete the review in English. No answer data is corrupted or lost.
"""

# 5. docs/QUESTION_ID_SPECIFICATION.md
question_id_spec = """# ManoSetu Question & Option ID Specification

## 1. Question ID Structure

Canonical question IDs follow a strict four-part convention:
`[AGE_PREFIX]-[DOMAIN_CODE]-[SEQUENCE_NUMBER]`

### Age Group Prefixes:
- `INF-` : Infant & Toddler (0–3 Years / 0–47 Months)
- `LKG-` : Preschool & Kindergarten (4–5 Years / 48–71 Months)
- `SCH-` : Primary School (6–8 Years / 72–107 Months)
- `MS-`  : Middle School (9–12 Years / 108–155 Months)

### Domain Codes:
- `SEN` : Sensory Processing
- `COM` : Talking & Communication
- `UND` / `UL` : Understanding Language
- `SOC` : Social Interaction
- `PLY` : Play & Imagination
- `MOV` / `GM` : Gross Motor Movement
- `FIN` / `FM` : Fine Motor & Hands
- `FED` : Feeding & Oral Motor
- `BEH` : Behaviour & Emotion
- `ROU` : Daily Routines & Sleep

### Universal Safety Gate:
- `safety_skill_loss` : Universal milestone loss / regression gate.

---

## 2. Option Value Structure

Each question has 3 to 5 options. Option values must follow:
`[lowercase_question_id]_[option_letter]`

Examples:
- `inf-sen-001_a`
- `inf-sen-001_b`
- `inf-sen-001_c`
- `inf-sen-001_d`
- `inf-sen-001_e`

### Standard Interpretation Mapping:
- Option `_a`: Typically `'strength'` (age-expected milestone achieved).
- Option `_b`: Typically `'emerging'` (milestone emerging with support).
- Option `_c`: Typically `'needs_discussion'` (milestone delay or concern).
- Option `_d`: Typically `'needs_discussion'` (red flag or atypical pattern).
- Option `_e`: Typically `'unobserved'` (parent has not observed / not sure).
"""

# 6. docs/CLINICAL_REVIEW_GUIDELINES.md
clinical_review_guidelines = """# ManoSetu Clinical Translation Review Guidelines

## 1. Review Objectives
Translations of pediatric developmental screening questions must adhere to:
1. **Linguistic Naturalness:** Use culturally relatable, accessible vocabulary without archaic academic jargon.
2. **Clinical Accuracy:** Accurately convey developmental milestones (e.g. distinguishing *babbling* from *single words*).
3. **Equivalence of Difficulty:** Ensure that options representing 'strength', 'emerging', and 'needs_discussion' maintain equivalent clinical thresholds across languages.
4. **Cultural Adaptation:** Respect local Indian family contexts (e.g. food textures like *dal-chawal*, oil massage/abhyanga routines, festivals, and multi-generational households).

---

## 2. Review Status Definitions

In `src/i18n/questions/types.ts`:

- `'canonical_english_baseline'`: Standardized reference instrument.
- `'pending_clinical_review'`: Professional translation completed; awaiting clinical panel sign-off.
- `'clinically_validated'`: Approved by a qualified pediatrician and speech-language pathologist.
- `'draft'`: Preliminary working draft.
"""

# Write all files
docs_map = {
    STAGING_DIR / 'HANDOFF_README.md': handoff_readme,
    STAGING_DIR / 'FILE_MANIFEST.md': file_manifest,
    STAGING_DIR / 'INTEGRATION_CHECKLIST.md': integration_checklist,
    STAGING_DIR / 'docs' / 'MULTILINGUAL_ARCHITECTURE.md': multilingual_arch,
    STAGING_DIR / 'docs' / 'QUESTION_ID_SPECIFICATION.md': question_id_spec,
    STAGING_DIR / 'docs' / 'CLINICAL_REVIEW_GUIDELINES.md': clinical_review_guidelines,
}

for path, content in docs_map.items():
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content.strip() + '\n')
    print(f"Written: {path}")

print("All documentation files successfully generated.")
