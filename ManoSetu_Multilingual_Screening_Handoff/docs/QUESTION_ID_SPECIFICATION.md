# ManoSetu Question & Option ID Specification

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
