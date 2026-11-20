# ManoSetu Multilingual Screening — Architectural Specification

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
