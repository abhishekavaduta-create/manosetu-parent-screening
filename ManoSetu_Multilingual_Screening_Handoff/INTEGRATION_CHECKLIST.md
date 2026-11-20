# ManoSetu Multilingual Screening — Integration Checklist (for Kushi)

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
