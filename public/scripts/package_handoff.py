import os
import shutil
import zipfile
import sys
import json
from pathlib import Path

BASE_DIR = Path('/app/applet')
STAGING_DIR = BASE_DIR / 'ManoSetu_Multilingual_Screening_Handoff'
ZIP_OUTPUT_ROOT = BASE_DIR / 'ManoSetu_Multilingual_Screening_Handoff.zip'
ZIP_OUTPUT_PUBLIC = BASE_DIR / 'public' / 'ManoSetu_Multilingual_Screening_Handoff.zip'

print(f"Starting packaging into: {STAGING_DIR}")

# Clean existing staging dir if any
if STAGING_DIR.exists():
    shutil.rmtree(STAGING_DIR)

# Define directories to create
(STAGING_DIR / 'src' / 'components').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'src' / 'i18n' / 'questions' / 'data').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'src' / 'data' / 'questionBanks').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'src' / 'utils').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'src' / 'config').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'tests').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'data' / 'source_markdown_banks').mkdir(parents=True, exist_ok=True)
(STAGING_DIR / 'docs').mkdir(parents=True, exist_ok=True)

# 1. Copy source files
source_files_map = {
    # Core types
    'src/types.ts': 'src/types.ts',
    
    # i18n infrastructure
    'src/i18n/LanguageContext.tsx': 'src/i18n/LanguageContext.tsx',
    'src/i18n/translations.ts': 'src/i18n/translations.ts',
    'src/i18n/questions/types.ts': 'src/i18n/questions/types.ts',
    'src/i18n/questions/registry.ts': 'src/i18n/questions/registry.ts',
    'src/i18n/questions/manifest.ts': 'src/i18n/questions/manifest.ts',
    'src/i18n/questions/data/safetyQuestion.translations.ts': 'src/i18n/questions/data/safetyQuestion.translations.ts',
    'src/i18n/questions/data/batch_hindi.ts': 'src/i18n/questions/data/batch_hindi.ts',
    'src/i18n/questions/data/batch_urdu.ts': 'src/i18n/questions/data/batch_urdu.ts',
    'src/i18n/questions/data/batch_regional.ts': 'src/i18n/questions/data/batch_regional.ts',

    # Canonical Question Banks
    'src/data/ageQuestionBanks.ts': 'src/data/ageQuestionBanks.ts',
    'src/data/domains.ts': 'src/data/domains.ts',
    'src/data/questionBanks/bank_0_3.ts': 'src/data/questionBanks/bank_0_3.ts',
    'src/data/questionBanks/bank_4_5.ts': 'src/data/questionBanks/bank_4_5.ts',
    'src/data/questionBanks/bank_6_8.ts': 'src/data/questionBanks/bank_6_8.ts',
    'src/data/questionBanks/bank_9_12.ts': 'src/data/questionBanks/bank_9_12.ts',
    'src/data/questionBanks/safetyGate.ts': 'src/data/questionBanks/safetyGate.ts',
    'src/data/questionBanks/domain1_communication.ts': 'src/data/questionBanks/domain1_communication.ts',
    'src/data/questionBanks/domain2_understanding.ts': 'src/data/questionBanks/domain2_understanding.ts',
    'src/data/questionBanks/domain3_social.ts': 'src/data/questionBanks/domain3_social.ts',
    'src/data/questionBanks/domain4_play.ts': 'src/data/questionBanks/domain4_play.ts',
    'src/data/questionBanks/domain5_movement.ts': 'src/data/questionBanks/domain5_movement.ts',
    'src/data/questionBanks/domain6_fine_motor.ts': 'src/data/questionBanks/domain6_fine_motor.ts',
    'src/data/questionBanks/domain7_sensory.ts': 'src/data/questionBanks/domain7_sensory.ts',
    'src/data/questionBanks/domain8_feeding.ts': 'src/data/questionBanks/domain8_feeding.ts',
    'src/data/questionBanks/domain9_behaviour.ts': 'src/data/questionBanks/domain9_behaviour.ts',
    'src/data/questionBanks/domain10_routines.ts': 'src/data/questionBanks/domain10_routines.ts',

    # Scoring & Utilities
    'src/utils/observationInterpreter.ts': 'src/utils/observationInterpreter.ts',
    'src/utils/formatters.ts': 'src/utils/formatters.ts',
    'src/config/constants.ts': 'src/config/constants.ts',
    'src/config/ageGroups.ts': 'src/config/ageGroups.ts',

    # UI Components
    'src/components/Header.tsx': 'src/components/Header.tsx',
    'src/components/DomainQuestionScreen.tsx': 'src/components/DomainQuestionScreen.tsx',
    'src/components/ReviewScreen.tsx': 'src/components/ReviewScreen.tsx',
    'src/components/ImportantQuestionScreen.tsx': 'src/components/ImportantQuestionScreen.tsx',
    'src/components/TherapistBriefScreen.tsx': 'src/components/TherapistBriefScreen.tsx',
    'src/components/ParentSummaryScreen.tsx': 'src/components/ParentSummaryScreen.tsx',
    'src/components/ChampionDetailsScreen.tsx': 'src/components/ChampionDetailsScreen.tsx',
    'src/components/ChampionProfileScreen.tsx': 'src/components/ChampionProfileScreen.tsx',
    'src/components/DomainSelectionScreen.tsx': 'src/components/DomainSelectionScreen.tsx',
    'src/components/BottomNav.tsx': 'src/components/BottomNav.tsx',
    'src/components/PlayStoreButton.tsx': 'src/components/PlayStoreButton.tsx',
    'src/components/PuzzleBackground.tsx': 'src/components/PuzzleBackground.tsx',
    'src/components/WebsiteFooter.tsx': 'src/components/WebsiteFooter.tsx',

    # Tests in original paths
    'src/test/multilingualQuestionBank.test.ts': 'src/test/multilingualQuestionBank.test.ts',
    'src/test/screeningEngine.test.ts': 'src/test/screeningEngine.test.ts',

    # Authoritative Source Markdown Banks
    'public/assets/aistudio/ManoSetu_Question_Bank_0-3_Years_240a0364.md': 'data/source_markdown_banks/ManoSetu_Question_Bank_0-3_Years.md',
    'public/assets/aistudio/ManoSetu_Question_Bank_4-5_Years_9e2c46c8.md': 'data/source_markdown_banks/ManoSetu_Question_Bank_4-5_Years.md',
    'public/assets/aistudio/ManoSetu_Question_Bank_6-8_Years_Complete_100_0cd92aed.md': 'data/source_markdown_banks/ManoSetu_Question_Bank_6-8_Years_Complete_100.md',
    'public/assets/aistudio/ManoSetu_Question_Bank_9-12_Years_167d3a2b.md': 'data/source_markdown_banks/ManoSetu_Question_Bank_9-12_Years.md',
}

copied_count = 0
for src_rel, dest_rel in source_files_map.items():
    src_file = BASE_DIR / src_rel
    dest_file = STAGING_DIR / dest_rel
    if not src_file.exists():
        print(f"ERROR: Source file missing: {src_file}")
        sys.exit(1)
    dest_file.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src_file, dest_file)
    copied_count += 1

# Now create adapted runner tests in tests/ with ../src/ imports
(STAGING_DIR / 'tests').mkdir(parents=True, exist_ok=True)

with open(BASE_DIR / 'src/test/multilingualQuestionBank.test.ts', 'r', encoding='utf-8') as f:
    multi_test_content = f.read()
multi_test_adapted = (
    multi_test_content
    .replace("from '../data/", "from '../src/data/")
    .replace("from '../i18n/", "from '../src/i18n/")
    .replace("from '../utils/", "from '../src/utils/")
    .replace("from '../config/", "from '../src/config/")
    .replace("from '../types'", "from '../src/types'")
    .replace('from "../types"', 'from "../src/types"')
)
with open(STAGING_DIR / 'tests/multilingualQuestionBank.test.ts', 'w', encoding='utf-8') as f:
    f.write(multi_test_adapted)

with open(BASE_DIR / 'src/test/screeningEngine.test.ts', 'r', encoding='utf-8') as f:
    engine_test_content = f.read()
engine_test_adapted = (
    engine_test_content
    .replace("from '../data/", "from '../src/data/")
    .replace("from '../i18n/", "from '../src/i18n/")
    .replace("from '../utils/", "from '../src/utils/")
    .replace("from '../config/", "from '../src/config/")
    .replace("from '../types'", "from '../src/types'")
    .replace('from "../types"', 'from "../src/types"')
)
with open(STAGING_DIR / 'tests/screeningEngine.test.ts', 'w', encoding='utf-8') as f:
    f.write(engine_test_adapted)

copied_count += 2
print(f"Successfully copied and adapted {copied_count} project files to staging.")

