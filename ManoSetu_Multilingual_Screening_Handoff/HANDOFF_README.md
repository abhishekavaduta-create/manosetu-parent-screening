# ManoSetu Multilingual Developmental Screening — Developer Handoff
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
