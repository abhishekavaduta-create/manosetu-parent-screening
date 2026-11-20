# ManoSetu Multilingual Screening Developer Handoff — File Manifest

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
