import { AgeGroupId } from '../config/ageGroups';
import { DomainId } from '../types';

export type ScreeningResultTier = 'focused_support' | 'developing' | 'enrichment';

export interface LocalizedText {
  en: string;
  te: string;
}

export interface ManoAcademyCatalogItem {
  code: string;
  domainId: DomainId;
  domains: DomainId[];
  tier: ScreeningResultTier;
  /** Optional age groups where this guide is especially relevant */
  preferredAgeGroups?: AgeGroupId[];
  /** Keywords matched against flagged discussion/unobserved question topics */
  keywords: string[];
  title: LocalizedText;
  focus: LocalizedText;
  matchReason: LocalizedText;
  /** Null until linked to a verified ManoAcademy video asset by an administrator */
  videoUrl: string | null;
}

/**
 * 40 Domain-Specific, Result-Tiered ManoAcademy Parent Guides (4 per developmental area × 10 areas).
 * - Strictly non-diagnostic, warm, practical parent guidance in English & Telugu.
 * - Zero generic cross-domain boilerplate; every guide belongs specifically to its chosen area.
 * - Zero fabricated external URLs (`videoUrl: null` until linked by an administrator).
 */
export const MANO_ACADEMY_CATALOG: ManoAcademyCatalogItem[] = [
  // =========================================================================
  // 1. COMMUNICATION & SPEECH (communication)
  // =========================================================================
  {
    code: 'MA-COMM-F1',
    domainId: 'communication',
    domains: ['communication'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['gesture', 'point', 'sound', 'babble', 'name', 'respond', 'word', 'eye', 'call'],
    title: {
      en: 'First Sounds, Gestures & Shared Attention',
      te: 'మొదటి శబ్దాలు, సంజ్ఞలు & పరస్పర దృష్టి',
    },
    focus: {
      en: 'Simple face-to-face pauses, responsive naming, and encouraging pointing, sounds, and first words during daily care.',
      te: 'రోజువారీ పనుల్లో ఎదురుగా కూర్చుని నెమ్మదిగా మాటలు చెప్పడం, సంజ్ఞలు, శబ్దాలు మరియు మొదటి పదాలను ప్రోత్సహించే విధానాలు.',
    },
    matchReason: {
      en: 'Recommended for building foundational communication habits step by step.',
      te: 'కమ్యూనికేషన్ పునాదిని దశలవారీగా బలపరచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-COMM-F2',
    domainId: 'communication',
    domains: ['communication'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['clear', 'speech', 'sentence', 'understand', 'express', 'ask', 'stutter', 'clarity', 'conversation'],
    title: {
      en: 'Supporting Clear Speech & Everyday Expression',
      te: 'స్పష్టమైన మాటలు & రోజువారీ వ్యక్తీకరణకు సహాయం',
    },
    focus: {
      en: 'Unhurried listening, gentle modelling instead of correcting, and practical ways to reduce frustration when speaking.',
      te: 'తప్పులు ఎత్తిచూపకుండా సరైన పదాన్ని మృదువుగా చూపడం, ఓర్పుగా వినడం మరియు మాట్లాడేటప్పుడు ఆత్మవిశ్వాసాన్ని పెంచే పద్ధతులు.',
    },
    matchReason: {
      en: 'Recommended when expressive clarity or everyday talking needs extra support.',
      te: 'మాటల స్పష్టత లేదా రోజువారీ వ్యక్తీకరణకు అదనపు సహాయం అవసరమైనప్పుడు ఉపయోగపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-COMM-D1',
    domainId: 'communication',
    domains: ['communication'],
    tier: 'developing',
    keywords: ['word', 'phrase', 'sentence', 'question', 'turn', 'talk', 'vocabulary', 'routine'],
    title: {
      en: 'Growing Everyday Words & Two-Way Conversations',
      te: 'రోజువారీ పదజాలం & రెండు-వైపుల సంభాషణల పెంపు',
    },
    focus: {
      en: 'Turning meals, bath time, and walks into playful back-and-forth chats that expand vocabulary and sentence length.',
      te: 'భోజనం, స్నానం మరియు నడక సమయాలను సరదా సంభాషణలుగా మార్చి పదజాలం మరియు వాక్య నిర్మాణాన్ని పెంచే మార్గదర్శి.',
    },
    matchReason: {
      en: 'Tailored for strengthening emerging speech and conversational turn-taking.',
      te: 'ఎదుగుతున్న మాటలు మరియు పరస్పర సంభాషణను బలపరచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-COMM-E1',
    domainId: 'communication',
    domains: ['communication'],
    tier: 'enrichment',
    keywords: ['story', 'explain', 'describe', 'feeling', 'detail', 'friend', 'school'],
    title: {
      en: 'Storytelling, Expressive Confidence & Rich Vocabulary',
      te: 'కథలు చెప్పడం, స్పష్టమైన వ్యక్తీకరణ & విస్తృత పదజాలం',
    },
    focus: {
      en: 'Using open-ended questions, picture stories, and family chats to deepen narrative flow and expressive confidence.',
      te: 'వివరమైన ప్రశ్నలు, బొమ్మల కథలు మరియు కుటుంబ సంభాషణల ద్వారా కథన నైపుణ్యం మరియు ఆత్మవిశ్వాసాన్ని పెంచే చిట్కాలు.',
    },
    matchReason: {
      en: 'Ideal for building on strong communication progress with playful next steps.',
      te: 'మంచి కమ్యూనికేషన్ ప్రగతిని మరింత ముందుకు తీసుకెళ్లడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 2. UNDERSTANDING & LEARNING (understanding)
  // =========================================================================
  {
    code: 'MA-UND-F1',
    domainId: 'understanding',
    domains: ['understanding'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['follow', 'instruction', 'command', 'listen', 'point', 'object', 'name', 'attention'],
    title: {
      en: 'Making Everyday Instructions Easy to Follow',
      te: 'రోజువారీ సూచనలను సులభంగా అర్థమయ్యేలా చెప్పడం',
    },
    focus: {
      en: 'Getting eye-level attention first, using short single-step cues with gentle gestures, and giving unhurried processing time.',
      te: 'ముందుగా దృష్టిని ఆకర్షించి, చిన్న ఒక-దశ సూచనలను సైగలతో కలిపి చెబుతూ ఆలోచించడానికి తగిన సమయం ఇచ్చే విధానాలు.',
    },
    matchReason: {
      en: 'Recommended for strengthening foundational listening and comprehension.',
      te: 'వినడం మరియు అర్థం చేసుకునే పునాదిని బలపరచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-UND-F2',
    domainId: 'understanding',
    domains: ['understanding'],
    tier: 'focused_support',
    preferredAgeGroups: ['6_8', '9_12'],
    keywords: ['memory', 'focus', 'read', 'homework', 'step', 'forget', 'task', 'school', 'concept'],
    title: {
      en: 'Visual Cues, Step-by-Step Tasks & Working Memory',
      te: 'దృశ్య సూచనలు, దశలవారీ పనులు & జ్ఞాపకశక్తి సహాయం',
    },
    focus: {
      en: 'Breaking multi-step tasks into bite-sized chunks with simple checklists and calm check-ins that build learning confidence.',
      te: 'పెద్ద పనులను చిన్న దశలుగా విభజించి, సులభమైన జాబితాలతో నేర్చుకోవడంపై ఆత్మవిశ్వాసాన్ని పెంచే పద్ధతులు.',
    },
    matchReason: {
      en: 'Helpful when multi-step directions, focus, or recall feel challenging.',
      te: 'బహుళ-దశల సూచనలు, ఏకాగ్రత లేదా గుర్తుంచుకోవడం కష్టంగా ఉన్నప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-UND-D1',
    domainId: 'understanding',
    domains: ['understanding'],
    tier: 'developing',
    keywords: ['match', 'sort', 'colour', 'number', 'shape', 'puzzle', 'why', 'learn', 'curious'],
    title: {
      en: 'Everyday Curiosity, Sorting & Early Problem Solving',
      te: 'రోజువారీ ఆసక్తి, వర్గీకరణ & సమస్య పరిష్కార నైపుణ్యాలు',
    },
    focus: {
      en: 'Turning kitchen sorting, shopping lists, and playful puzzles into natural comprehension and reasoning practice.',
      te: 'వంటగది వస్తువుల వర్గీకరణ మరియు చిన్న పజిల్స్ ద్వారా ఆలోచనా శక్తి మరియు అవగాహనను పెంచే మార్గదర్శి.',
    },
    matchReason: {
      en: 'Matched to steadily strengthen emerging thinking and learning skills.',
      te: 'ఎదుగుతున్న ఆలోచన మరియు అభ్యాస నైపుణ్యాలను స్థిరంగా పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-UND-E1',
    domainId: 'understanding',
    domains: ['understanding'],
    tier: 'enrichment',
    keywords: ['plan', 'reason', 'story', 'cause', 'effect', 'independent', 'idea'],
    title: {
      en: 'Deepening Flexible Thinking & Independent Reasoning',
      te: 'సృజనాత్మక ఆలోచన & స్వతంత్ర తర్కాన్ని పెంపొందించడం',
    },
    focus: {
      en: 'Encouraging "What if?" predictions, multi-step planning games, and explaining ideas aloud in everyday life.',
      te: '"ఇలా జరిగితే ఏమవుతుంది?" వంటి ఊహాత్మక ప్రశ్నలు మరియు ప్రణాళికా ఆటలతో ఆలోచనా నైపుణ్యాలను విస్తరించే ఆలోచనలు.',
    },
    matchReason: {
      en: 'Designed to stretch strong understanding skills through playful curiosity.',
      te: 'మంచి అవగాహన నైపుణ్యాలను ఆటల ద్వారా మరింత మెరుగుపరచడానికి రూపొందించబడింది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 3. SOCIAL & EMOTIONAL (social)
  // =========================================================================
  {
    code: 'MA-SOC-F1',
    domainId: 'social',
    domains: ['social'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['eye', 'smile', 'name', 'look', 'share', 'joint', 'attention', 'comfort', 'parent'],
    title: {
      en: 'Warm Connection, Eye Contact & Shared Joy',
      te: 'ఆప్యాయమైన బంధం, కంటి చూపు & కలిసి ఆనందించడం',
    },
    focus: {
      en: 'Following your child’s gaze, celebrating small smiles, and building gentle back-and-forth social moments without pressure.',
      te: 'ఒత్తిడి లేకుండా మీ బిడ్డ ఆసక్తిని అనుసరిస్తూ చిన్న చిరునవ్వులు, కంటి చూపు మరియు పరస్పర ఆనందాన్ని పెంచే విధానాలు.',
    },
    matchReason: {
      en: 'Recommended for nurturing foundational social connection and warmth.',
      te: 'ప్రాథమిక సామాజిక అనుబంధం మరియు పరస్పర స్పందనను పెంచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SOC-F2',
    domainId: 'social',
    domains: ['social'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['friend', 'peer', 'shy', 'group', 'share', 'turn', 'feeling', 'upset', 'conflict'],
    title: {
      en: 'Guided Peer Play & Navigating Big Social Feelings',
      te: 'స్నేహితులతో ఆట & సామాజిక భావోద్వేగాల మార్గదర్శనం',
    },
    focus: {
      en: 'Preparing children gently for group play, rehearsing simple join-in phrases, and coaching calm sharing one step at a time.',
      te: 'సమూహ ఆటలకు ముందే సిద్ధం చేయడం, స్నేహితులతో కలవడానికి సులభమైన మాటలు నేర్పడం మరియు ఓర్పుగా పంచుకోవడం నేర్పే గైడ్.',
    },
    matchReason: {
      en: 'Helpful when peer interactions, group comfort, or social turns feel hard.',
      te: 'స్నేహితులతో కలవడం లేదా వంతులవారీ ఆట కష్టంగా అనిపించినప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SOC-D1',
    domainId: 'social',
    domains: ['social'],
    tier: 'developing',
    keywords: ['turn', 'emotion', 'happy', 'sad', 'angry', 'wait', 'playmate', 'empathy'],
    title: {
      en: 'Naming Emotions & Practising Everyday Turn-Taking',
      te: 'భావోద్వేగాలను గుర్తించడం & వంతులవారీ సహకారం',
    },
    focus: {
      en: 'Using stories, mirror faces, and short family games to build emotion words, patience, and smooth turn-taking.',
      te: 'కథలు, ముఖభావాలు మరియు కుటుంబ ఆటల ద్వారా భావాల పేర్లు, ఓర్పు మరియు సహకారాన్ని బలపరచడం.',
    },
    matchReason: {
      en: 'Tailored to grow emerging social skills and emotional understanding.',
      te: 'ఎదుగుతున్న సామాజిక నైపుణ్యాలు మరియు భావోద్వేగ అవగాహనను పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SOC-E1',
    domainId: 'social',
    domains: ['social'],
    tier: 'enrichment',
    keywords: ['empathy', 'team', 'kind', 'friend', 'perspective', 'lose', 'win', 'cooperate'],
    title: {
      en: 'Deepening Empathy, Teamwork & Friendship Skills',
      te: 'సానుభూతి, జట్టు సహకారం & స్నేహ నైపుణ్యాల విస్తరణ',
    },
    focus: {
      en: 'Practising perspective-taking, handling wins and losses gracefully, and solving minor friendship hiccups together.',
      te: 'ఇతరుల భావాలను అర్థం చేసుకోవడం, గెలుపోటములను సమానంగా స్వీకరించడం మరియు స్నేహ బంధాలను బలపరచడం.',
    },
    matchReason: {
      en: 'Great for expanding strong social warmth into confident teamwork.',
      te: 'మంచి సామాజిక నైపుణ్యాలను మరింత బలమైన జట్టు సహకారంగా మార్చడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 4. PLAY & IMAGINATION (play)
  // =========================================================================
  {
    code: 'MA-PLAY-F1',
    domainId: 'play',
    domains: ['play'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['toy', 'repetitive', 'spin', 'line', 'imitate', 'copy', 'explore', 'join'],
    title: {
      en: 'Joining Your Child’s Play & Expanding Simple Toy Actions',
      te: 'మీ బిడ్డ ఆటలో చేరడం & బొమ్మలతో కొత్త ఆలోచనలు జోడించడం',
    },
    focus: {
      en: 'Copying what your child enjoys first, then gently introducing one new playful action to widen curiosity and shared fun.',
      te: 'ముందుగా మీ బిడ్డ ఆడుకునే విధానాన్ని అనుసరించి, మెల్లగా ఒక్కో కొత్త ఆట అడుగు జోడిస్తూ ఆసక్తిని పెంచే పద్ధతులు.',
    },
    matchReason: {
      en: 'Recommended for building shared floor-play foundations gently.',
      te: 'కలిసి ఆడుకునే ప్రాథమిక ఆసక్తిని సున్నితంగా పెంచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-PLAY-F2',
    domainId: 'play',
    domains: ['play'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['pretend', 'imagine', 'screen', 'bored', 'stuck', 'rigid', 'rule', 'change'],
    title: {
      en: 'Sparking Pretend Play & Flexible Play Routines',
      te: 'ఊహాత్మక ఆటను ప్రారంభించడం & సరళమైన ఆట అలవాట్లు',
    },
    focus: {
      en: 'Simple everyday props and gentle prompts that help children move from repetitive or screen-heavy routines into joyful imagination.',
      te: 'ఇంటి సామాన్లతోనే స్క్రీన్ సమయాన్ని తగ్గించి, చిన్న ఊహాత్మక నటనా ఆటలను సులభంగా ప్రారంభించే మార్గాలు.',
    },
    matchReason: {
      en: 'Helpful when pretend play or flexible play transitions need extra scaffolding.',
      te: 'ఊహాత్మక ఆట లేదా కొత్త ఆట మార్పులకు అదనపు ప్రోత్సాహం అవసరమైనప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-PLAY-D1',
    domainId: 'play',
    domains: ['play'],
    tier: 'developing',
    keywords: ['pretend', 'role', 'doll', 'kitchen', 'build', 'block', 'story', 'together'],
    title: {
      en: 'Building Multi-Step Pretend Stories & Co-Play',
      te: 'దశలవారీ నటనా కథలు & కలిసి నిర్మించే ఆటలు',
    },
    focus: {
      en: 'Stretching simple toy play into 3-step pretend stories (cook → serve → clean up) while letting your child lead.',
      te: 'సాధారణ బొమ్మల ఆటను మీ బిడ్డ నాయకత్వంలో 3 దశల సరదా కథలా విస్తరించే ఆచరణాత్మక చిట్కాలు.',
    },
    matchReason: {
      en: 'Matched to nurture emerging imagination and sustained play.',
      te: 'ఎదుగుతున్న ఊహాశక్తి మరియు ఏకాగ్రతతో కూడిన ఆటను పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-PLAY-E1',
    domainId: 'play',
    domains: ['play'],
    tier: 'enrichment',
    keywords: ['create', 'invent', 'craft', 'game', 'rule', 'drama', 'group'],
    title: {
      en: 'Open-Ended Invention, Storytelling & Creative Projects',
      te: 'సృజనాత్మక నిర్మాణాలు, కథల నాటకాలు & కొత్త ఆవిష్కరణలు',
    },
    focus: {
      en: 'Using recycled boxes, family role-play, and child-invented game rules to stretch creativity and collaborative planning.',
      te: 'ఇంట్లోని అట్టపెట్టెలు మరియు కుటుంబ నాటకాలతో సృజనాత్మకత, ప్రణాళిక మరియు జట్టు ఆటలను మరింత పెంచడం.',
    },
    matchReason: {
      en: 'Ideal for celebrating strong imagination with rich creative play.',
      te: 'బలమైన ఊహాశక్తిని మరింత సృజనాత్మకంగా విస్తరించడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 5. GROSS MOTOR & MOVEMENT (movement)
  // =========================================================================
  {
    code: 'MA-MOV-F1',
    domainId: 'movement',
    domains: ['movement'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['sit', 'crawl', 'walk', 'stand', 'balance', 'fall', 'climb', 'stairs', 'core'],
    title: {
      en: 'Core Strength, Balance & Early Movement Foundations',
      te: 'శరీర బలం, సమతుల్యత & ప్రారంభ కదలికల పునాది',
    },
    focus: {
      en: 'Safe floor play, supported stepping, and playful posture activities that gently build trunk stability and steady balance.',
      te: 'సురక్షితమైన నేల ఆటలు మరియు సహాయక నడక ద్వారా శరీర స్థిరత్వం మరియు సమతుల్యతను నెమ్మదిగా పెంచే విధానాలు.',
    },
    matchReason: {
      en: 'Recommended for building steady foundational balance and core control.',
      te: 'ప్రాథమిక సమతుల్యత మరియు శరీర బలాన్ని పెంచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-MOV-F2',
    domainId: 'movement',
    domains: ['movement'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['run', 'jump', 'hop', 'catch', 'throw', 'kick', 'tired', 'clumsy', 'posture', 'cycle'],
    title: {
      en: 'Step-by-Step Coordination, Ball Skills & Active Confidence',
      te: 'దశలవారీ శరీర సమన్వయం, బంతి ఆటలు & చురుకైన ఆత్మవిశ్వాసం',
    },
    focus: {
      en: 'Breaking jumping, catching, and bilateral coordination into slow, confidence-building mini-steps at home.',
      te: 'గెంతడం, బంతి పట్టుకోవడం మరియు శరీర సమన్వయాన్ని ఇంట్లోనే చిన్న చిన్న ఆత్మవిశ్వాస దశలుగా అభ్యాసం చేయడం.',
    },
    matchReason: {
      en: 'Helpful when running, jumping, catching, or endurance feel tiring.',
      te: 'పరుగెత్తడం, గెంతడం లేదా బంతి పట్టుకోవడం కష్టంగా అనిపించినప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-MOV-D1',
    domainId: 'movement',
    domains: ['movement'],
    tier: 'developing',
    keywords: ['jump', 'balance', 'climb', 'ball', 'hop', 'obstacle', 'active', 'stamina'],
    title: {
      en: 'Everyday Indoor Movement & Agility Play',
      te: 'రోజువారీ ఇంటి కదలికలు & చురుకుదనం ఆటలు',
    },
    focus: {
      en: 'Short 10-minute pillow paths, animal walks, and rhythmic movement breaks that sharpen coordination and stamina.',
      te: 'రోజుకు 10 నిమిషాల దిండ్ల దారి, జంతువుల నడక మరియు లయబద్ధమైన ఆటలతో శరీర సమన్వయాన్ని మెరుగుపరచడం.',
    },
    matchReason: {
      en: 'Matched to strengthen emerging balance and active movement skills.',
      te: 'ఎదుగుతున్న సమతుల్యత మరియు చురుకైన కదలికలను బలపరచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-MOV-E1',
    domainId: 'movement',
    domains: ['movement'],
    tier: 'enrichment',
    keywords: ['sport', 'skip', 'cycle', 'swim', 'dance', 'rhythm', 'team', 'agility'],
    title: {
      en: 'Rhythm, Multi-Step Agility & Playground Confidence',
      te: 'లయబద్ధమైన కదలికలు, వేగం & ఆటస్థల ఆత్మవిశ్వాసం',
    },
    focus: {
      en: 'Fun bilateral challenges, family dance sequences, and outdoor games that expand athletic confidence and body awareness.',
      te: 'రెండు వైపుల సమన్వయ సవాళ్లు, నృత్య ఆటలు మరియు బయటి ఆటలతో శరీర చురుకుదనాన్ని మరింత పెంచడం.',
    },
    matchReason: {
      en: 'Designed to channel strong movement skills into joyful active mastery.',
      te: 'మంచి శారీరక నైపుణ్యాలను మరింత ఆనందకరంగా విస్తరించడానికి రూపొందించబడింది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 6. FINE MOTOR & HAND SKILLS (fine_motor)
  // =========================================================================
  {
    code: 'MA-FM-F1',
    domainId: 'fine_motor',
    domains: ['fine_motor'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['grasp', 'pinch', 'finger', 'spoon', 'stack', 'block', 'drop', 'crayon', 'hold'],
    title: {
      en: 'Finger Strength, Pincer Grasp & Early Hand Control',
      te: 'వేళ్ల బలం, చిటికెడు పట్టు & ప్రారంభ చేతి నియంత్రణ',
    },
    focus: {
      en: 'Playful pinching, dough squeezing, and container-posting activities that gently strengthen little fingers and wrists.',
      te: 'పిండి నొక్కడం, చిన్న వస్తువులను వేళ్లతో పట్టుకోవడం మరియు డబ్బాలో వేయడం ద్వారా వేళ్లు మరియు మణికట్టు బలాన్ని పెంచే విధానాలు.',
    },
    matchReason: {
      en: 'Recommended for building foundational hand strength and finger dexterity.',
      te: 'ప్రాథమిక చేతి బలం మరియు వేళ్ల పట్టును పెంచడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FM-F2',
    domainId: 'fine_motor',
    domains: ['fine_motor'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['pencil', 'write', 'draw', 'scissor', 'cut', 'button', 'zip', 'tie', 'fatigue', 'handwriting'],
    title: {
      en: 'Comfortable Pencil Grip, Dressing Fasteners & Hand Endurance',
      te: 'సౌకర్యవంతమైన పెన్సిల్ పట్టు, బటన్లు & చేతి ఓర్పు',
    },
    focus: {
      en: 'Practical ways to reduce hand fatigue, practice buttons and zips slowly, and make drawing or writing feel relaxed.',
      te: 'చేతి అలసటను తగ్గించడం, బటన్లు మరియు జిప్పులను నెమ్మదిగా అభ్యాసం చేయడం మరియు రాయడాన్ని సులభతరం చేసే పద్ధతులు.',
    },
    matchReason: {
      en: 'Helpful when handwriting, scissors, buttons, or hand endurance feel tricky.',
      te: 'రాయడం, కత్తెర వాడకం, బటన్లు లేదా చేతి ఓర్పు కష్టంగా ఉన్నప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FM-D1',
    domainId: 'fine_motor',
    domains: ['fine_motor'],
    tier: 'developing',
    keywords: ['bead', 'thread', 'fold', 'colour', 'trace', 'shape', 'two hands', 'craft'],
    title: {
      en: 'Two-Hand Coordination & Playful Pre-Writing Skills',
      te: 'రెండు చేతుల సమన్వయం & ఆటలతో రాయడానికి సిద్ధత',
    },
    focus: {
      en: 'Everyday threading, folding, pouring, and drawing games that build steady bilateral hand coordination.',
      te: 'పూసలు గుచ్చడం, కాగితాలు మడవడం మరియు రంగులు వేయడం ద్వారా రెండు చేతుల సమన్వయాన్ని బలపరచడం.',
    },
    matchReason: {
      en: 'Tailored to build steadier precision across emerging hand skills.',
      te: 'ఎదుగుతున్న చేతి నైపుణ్యాలలో ఖచ్చితత్వాన్ని పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FM-E1',
    domainId: 'fine_motor',
    domains: ['fine_motor'],
    tier: 'enrichment',
    keywords: ['origami', 'detail', 'craft', 'neat', 'sketch', 'knot', 'tool'],
    title: {
      en: 'Precision Crafts, Origami & Independent Tool Skills',
      te: 'సూక్ష్మ కళలు, ఒరిగామి & స్వతంత్ర హస్తకళా నైపుణ్యాలు',
    },
    focus: {
      en: 'Engaging paper folding, clay sculpting, and detailed drawing projects that polish dexterity and pride in handwork.',
      te: 'కాగితపు మడతలు, మట్టి బొమ్మలు మరియు సూక్ష్మ చిత్రలేఖనం ద్వారా చేతి నైపుణ్యాన్ని మరింత మెరుగుపరచడం.',
    },
    matchReason: {
      en: 'Ideal for stretching strong hand control with creative precision.',
      te: 'బలమైన చేతి నియంత్రణను సృజనాత్మక కళలతో మరింత మెరుగుపరచడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 7. SENSORY RESPONSES (sensory)
  // =========================================================================
  {
    code: 'MA-SEN-F1',
    domainId: 'sensory',
    domains: ['sensory'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['sound', 'loud', 'noise', 'touch', 'clothes', 'tag', 'hair', 'bath', 'light', 'cover'],
    title: {
      en: 'Understanding Sensory Comfort & Gentle Everyday Adjustments',
      te: 'ఇంద్రియ సౌకర్యాన్ని అర్థం చేసుకోవడం & సున్నితమైన ఇంటి మార్పులు',
    },
    focus: {
      en: 'Spotting which sounds, fabrics, lights, or grooming moments feel overwhelming—and making calm, respectful tweaks at home.',
      te: 'ఏ శబ్దాలు, దుస్తులు, వెలుతురు లేదా స్నానపు అలవాట్లు అసౌకర్యాన్ని కలిగిస్తున్నాయో గుర్తించి ప్రశాంతమైన మార్పులు చేసే గైడ్.',
    },
    matchReason: {
      en: 'Recommended for easing daily sensory overwhelm with calm home support.',
      te: 'రోజువారీ ఇంద్రియ సున్నితత్వాన్ని ప్రశాంతంగా తగ్గించడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SEN-F2',
    domainId: 'sensory',
    domains: ['sensory'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['crash', 'spin', 'fidget', 'seek', 'crowd', 'school', 'overwhelm', 'calm', 'movement'],
    title: {
      en: 'Calming Sensory Breaks & Heavy-Work Body Regulation',
      te: 'ప్రశాంత ఇంద్రియ విరామాలు & శరీర స్థిరత్వ వ్యాయామాలు',
    },
    focus: {
      en: 'Simple pushing, pulling, and quiet-corner routines that help busy or sensory-sensitive bodies settle comfortably.',
      te: 'నెట్టడం, లాగడం మరియు ప్రశాంత మూల అలవాట్ల ద్వారా చురుకైన లేదా సున్నితమైన శరీరాన్ని స్థిరపరచే విధానాలు.',
    },
    matchReason: {
      en: 'Helpful when sensory seeking, restlessness, or noisy settings feel tough.',
      te: 'అధిక కదలికలు లేదా రద్దీ ప్రదేశాల్లో అసౌకర్యం ఉన్నప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SEN-D1',
    domainId: 'sensory',
    domains: ['sensory'],
    tier: 'developing',
    keywords: ['texture', 'messy', 'play', 'groom', 'nail', 'brush', 'try', 'adapt'],
    title: {
      en: 'Gradual Texture Exploration & Comfortable Daily Care',
      te: 'క్రమమైన స్పర్శ పరిచయం & సౌకర్యవంతమైన దినచర్య',
    },
    focus: {
      en: 'Zero-pressure sensory play and predictable cues for hair washing, brushing, and new textures at your child’s pace.',
      te: 'ఒత్తిడి లేని స్పర్శ ఆటలు మరియు తలస్నానం, బ్రషింగ్ వంటి పనులను మీ బిడ్డ వేగంతో సౌకర్యంగా అలవాటు చేసే మార్గదర్శి.',
    },
    matchReason: {
      en: 'Matched to build steady comfort with everyday textures and routines.',
      te: 'రోజువారీ స్పర్శలు మరియు అలవాట్లలో సౌకర్యాన్ని పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-SEN-E1',
    domainId: 'sensory',
    domains: ['sensory'],
    tier: 'enrichment',
    keywords: ['body', 'awareness', 'self', 'calm', 'corner', 'choice', 'outdoor'],
    title: {
      en: 'Building Self-Aware Sensory Toolkits for Home & Outings',
      te: 'ఇల్లు & బయటి ప్రదేశాల కోసం స్వీయ-ఇంద్రియ ప్రశాంతత చిట్కాలు',
    },
    focus: {
      en: 'Helping your child notice what helps their body feel "just right" and choose healthy calming tools independently.',
      te: 'తమ శరీరానికి ఏది ప్రశాంతతనిస్తుందో పిల్లలే గుర్తించి సరైన విశ్రాంతి మార్గాలను ఎంచుకునేలా ప్రోత్సహించడం.',
    },
    matchReason: {
      en: 'Ideal for strengthening self-aware sensory balance across settings.',
      te: 'వివిధ ప్రదేశాల్లో ఇంద్రియ సమతుల్యతను మరింత బలపరచడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 8. FEEDING & ORAL MOTOR (feeding)
  // =========================================================================
  {
    code: 'MA-FEED-F1',
    domainId: 'feeding',
    domains: ['feeding'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['chew', 'swallow', 'gag', 'cough', 'drool', 'bite', 'solid', 'cup', 'straw', 'oral'],
    title: {
      en: 'Safe Chewing, Swallowing & Gentle Oral-Motor Foundations',
      te: 'సురక్షితమైన నమలడం, మింగడం & నోటి కండరాల పునాది',
    },
    focus: {
      en: 'Supportive upright mealtime posture, playful blowing and chewing games, and knowing when a feeding specialist can help.',
      te: 'తినేటప్పుడు సరైన భంగిమ, సరదాగా ఊదే ఆటలు మరియు నోటి కండరాల బలాన్ని సురక్షితంగా పెంచే మార్గదర్శనం.',
    },
    matchReason: {
      en: 'Recommended when chewing, swallowing, or oral-motor comfort needs care.',
      te: 'నమలడం, మింగడం లేదా నోటి కండరాల సౌకర్యానికి ప్రత్యేక శ్రద్ధ అవసరమైనప్పుడు సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FEED-F2',
    domainId: 'feeding',
    domains: ['feeding'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5', '6_8', '9_12'],
    keywords: ['picky', 'refuse', 'texture', 'new', 'limited', 'cry', 'stress', 'screen', 'mealtime'],
    title: {
      en: 'Calm, Pressure-Free Mealtimes for Selective Eaters',
      te: 'ఆహారం ఎంచుకునే పిల్లల కోసం ప్రశాంతమైన భోజన అలవాట్లు',
    },
    focus: {
      en: 'Removing mealtime battles, pairing tiny "learning portions" beside safe favourites, and building relaxed family table routines.',
      te: 'భోజన సమయ ఒత్తిడిని తగ్గించి, ఇష్టమైన ఆహారం పక్కన కొత్త రుచులను నెమ్మదిగా పరిచయం చేసే ప్రశాంత విధానాలు.',
    },
    matchReason: {
      en: 'Helpful when food variety, textures, or mealtime routines feel stressful.',
      te: 'ఆహార రకాలు, రుచులు లేదా భోజన సమయం ఒత్తిడిగా ఉన్నప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FEED-D1',
    domainId: 'feeding',
    domains: ['feeding'],
    tier: 'developing',
    keywords: ['spoon', 'self', 'variety', 'fruit', 'vegetable', 'mess', 'sit', 'independent'],
    title: {
      en: 'Growing Food Curiosity & Independent Self-Feeding',
      te: 'కొత్త రుచులపై ఆసక్తి & స్వతంత్రంగా తినే నైపుణ్యాలు',
    },
    focus: {
      en: 'Involving children in washing, mixing, and serving so everyday meals feel fun, varied, and increasingly independent.',
      te: 'ఆహారం కడగడం, కలపడం మరియు వడ్డించడంలో పిల్లలను భాగస్వాములను చేస్తూ స్వతంత్రంగా తినడాన్ని ప్రోత్సహించడం.',
    },
    matchReason: {
      en: 'Matched to steadily widen food comfort and self-feeding confidence.',
      te: 'కొత్త ఆహారాలపై ఆసక్తి మరియు స్వతంత్రంగా తినే ఆత్మవిశ్వాసాన్ని పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-FEED-E1',
    domainId: 'feeding',
    domains: ['feeding'],
    tier: 'enrichment',
    keywords: ['balanced', 'snack', 'cook', 'taste', 'nutrition', 'family', 'table'],
    title: {
      en: 'Family Kitchen Helpers & Balanced Everyday Eating Habits',
      te: 'కుటుంబ వంటగది సహాయం & సమతుల్య ఆహార అలవాట్లు',
    },
    focus: {
      en: 'Turning snack prep and colourful family plates into joyful lifelong habits around balanced eating and mindful appetite cues.',
      te: 'రంగుల పండ్ల ప్లేట్లు మరియు చిన్న వంట సహాయం ద్వారా ఆరోగ్యకరమైన ఆహార అలవాట్లను మరింత బలపరచడం.',
    },
    matchReason: {
      en: 'Great for nurturing already-steady feeding habits into healthy independence.',
      te: 'మంచి భోజన అలవాట్లను మరింత ఆరోగ్యకరమైన స్వతంత్రతగా పెంచడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 9. BEHAVIOUR & SELF-REGULATION (behaviour)
  // =========================================================================
  {
    code: 'MA-BEH-F1',
    domainId: 'behaviour',
    domains: ['behaviour'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5'],
    keywords: ['tantrum', 'meltdown', 'cry', 'hit', 'bite', 'calm', 'soothe', 'transition', 'angry'],
    title: {
      en: 'Co-Regulation & Staying Calm During Big Meltdowns',
      te: 'పెద్ద కోపం లేదా ఏడుపు సమయాల్లో ప్రశాంతంగా అండగా ఉండటం',
    },
    focus: {
      en: 'Practical step-by-step tools to connect before correcting, lower overwhelm quickly, and rebuild calm after big feelings.',
      te: 'పిల్లలు తీవ్రంగా కోపం లేదా ఏడుపులో ఉన్నప్పుడు ముందుగా ప్రశాంతపరచి, ఆ తర్వాత సున్నితంగా మార్గదర్శనం చేసే పద్ధతులు.',
    },
    matchReason: {
      en: 'Recommended for guiding intense feelings and tough moments gently.',
      te: 'తీవ్రమైన భావోద్వేగాలు మరియు కష్టమైన క్షణాలను ప్రశాంతంగా నడిపించడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-BEH-F2',
    domainId: 'behaviour',
    domains: ['behaviour'],
    tier: 'focused_support',
    preferredAgeGroups: ['4_5', '6_8', '9_12'],
    keywords: ['impulse', 'wait', 'rule', 'defiant', 'frustrat', 'focus', 'screen', 'stop', 'boundary'],
    title: {
      en: 'Predictable Boundaries, Transition Cues & Impulse Support',
      te: 'స్పష్టమైన హద్దులు, మార్పు సూచనలు & ఆవేశ నియంత్రణ సహాయం',
    },
    focus: {
      en: 'Using visual countdowns, clear two-choice prompts, and calm routines to make stopping preferred activities far smoother.',
      te: 'ముందస్తు సమయ సూచనలు మరియు రెండు సులభమైన ఎంపికలతో ఆట లేదా స్క్రీన్ ఆపే సమయాన్ని ప్రశాంతంగా మార్చే విధానాలు.',
    },
    matchReason: {
      en: 'Helpful when transitions, waiting, or everyday boundaries trigger pushback.',
      te: 'పనుల మార్పులు, వేచి ఉండటం లేదా నియమాలు పాటించడం కష్టంగా ఉన్నప్పుడు సహాయపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-BEH-D1',
    domainId: 'behaviour',
    domains: ['behaviour'],
    tier: 'developing',
    keywords: ['breath', 'pause', 'feeling', 'calm', 'wait', 'try', 'patience', 'choice'],
    title: {
      en: 'Everyday Calming Tools & Positive Behaviour Coaching',
      te: 'రోజువారీ ప్రశాంతత సాధనాలు & సానుకూల ప్రవర్తన మార్గదర్శనం',
    },
    focus: {
      en: 'Practising breathing games and "pause-and-choose" moments during calm times so children can use them when frustrated.',
      te: 'ప్రశాంతంగా ఉన్నప్పుడే శ్వాస ఆటలు మరియు "ఆగి ఆలోచించు" అలవాట్లను నేర్పి, కోపం వచ్చినప్పుడు వాడేలా సిద్ధం చేయడం.',
    },
    matchReason: {
      en: 'Tailored for strengthening emerging patience and self-calming habits.',
      te: 'ఎదుగుతున్న ఓర్పు మరియు స్వీయ-ప్రశాంతత అలవాట్లను బలపరచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-BEH-E1',
    domainId: 'behaviour',
    domains: ['behaviour'],
    tier: 'enrichment',
    keywords: ['problem', 'reflect', 'goal', 'independent', 'resilien', 'mistake', 'flexible'],
    title: {
      en: 'Growing Emotional Resilience & Independent Problem Solving',
      te: 'మానసిక స్థైర్యం & స్వతంత్ర సమస్య పరిష్కారాన్ని పెంపొందించడం',
    },
    focus: {
      en: 'Coaching children to bounce back from mistakes, negotiate compromises calmly, and take pride in self-regulation.',
      te: 'తప్పుల నుండి త్వరగా కోలుకోవడం, ప్రశాంతంగా పరిష్కారాలు వెతకడం మరియు స్వీయ-నియంత్రణపై ఆత్మవిశ్వాసాన్ని పెంచడం.',
    },
    matchReason: {
      en: 'Ideal for building on strong self-regulation with confident life skills.',
      te: 'బలమైన స్వీయ-నియంత్రణను మరింత పరిపక్వమైన జీవన నైపుణ్యాలుగా పెంచడానికి అనువైనది.',
    },
    videoUrl: null,
  },

  // =========================================================================
  // 10. DAILY LIVING & SLEEP ROUTINES (routines)
  // =========================================================================
  {
    code: 'MA-ROU-F1',
    domainId: 'routines',
    domains: ['routines'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5', '6_8', '9_12'],
    keywords: ['sleep', 'bedtime', 'wake', 'snore', 'breath', 'night', 'nap', 'rest', 'tired'],
    title: {
      en: 'Peaceful Bedtime Rhythms & Healthy Sleep Foundations',
      te: 'ప్రశాంతమైన నిద్ర సమయం & ఆరోగ్యకరమైన నిద్ర పునాదులు',
    },
    focus: {
      en: 'Building a calm, screen-free 3-step wind-down routine, spotting sleep discomfort early, and supporting restful nights.',
      te: 'స్క్రీన్ లేని 3 దశల ప్రశాంత నిద్ర దినచర్యను ఏర్పాటు చేయడం మరియు నిద్రలో అసౌకర్యాలను ముందుగానే గుర్తించే గైడ్.',
    },
    matchReason: {
      en: 'Recommended for making bedtime calmer and supporting restful sleep.',
      te: 'రాత్రి నిద్రను ప్రశాంతంగా మరియు ఆరోగ్యకరంగా మార్చడానికి సిఫార్సు చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-ROU-F2',
    domainId: 'routines',
    domains: ['routines'],
    tier: 'focused_support',
    preferredAgeGroups: ['0_3', '4_5', '6_8', '9_12'],
    keywords: ['dress', 'toilet', 'potty', 'brush', 'bath', 'wash', 'shoe', 'self-care', 'morning'],
    title: {
      en: 'Step-by-Step Self-Care: Dressing, Brushing & Toilet Confidence',
      te: 'దశలవారీ స్వీయ-సంరక్షణ: దుస్తులు, బ్రషింగ్ & టాయిలెట్ అలవాట్లు',
    },
    focus: {
      en: 'Using backward chaining ("I start, you finish the last step") and simple picture cues to build stress-free self-care.',
      te: 'చివరి అడుగును పిల్లలే పూర్తి చేసే పద్ధతి మరియు చిన్న బొమ్మల సూచనలతో ఒత్తిడి లేని స్వీయ-సంరక్షణ అలవాట్లు నేర్పడం.',
    },
    matchReason: {
      en: 'Helpful when dressing, brushing, toilet routines, or daily steps need coaching.',
      te: 'బట్టలు వేసుకోవడం, బ్రషింగ్ లేదా టాయిలెట్ అలవాట్లకు అదనపు సహాయం అవసరమైనప్పుడు ఉపయోగపడుతుంది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-ROU-D1',
    domainId: 'routines',
    domains: ['routines'],
    tier: 'developing',
    keywords: ['routine', 'morning', 'evening', 'tidy', 'bag', 'habit', 'checklist', 'reminder'],
    title: {
      en: 'Predictable Morning & Evening Checklists That Actually Stick',
      te: 'సులభంగా పాటించే ఉదయం & సాయంత్రం దినచర్య జాబితాలు',
    },
    focus: {
      en: 'Replacing repeated reminders with visual sequences and cheerful routine songs so daily habits feel smoother for everyone.',
      te: 'పదేపదే గుర్తు చేయకుండా బొమ్మల జాబితాలు మరియు సరదా దినచర్యలతో రోజువారీ పనులను సులభతరం చేసే మార్గదర్శి.',
    },
    matchReason: {
      en: 'Matched to build smoother consistency in daily habits and independence.',
      te: 'రోజువారీ అలవాట్లు మరియు స్వతంత్రతను స్థిరంగా పెంచడానికి ఎంపిక చేయబడింది.',
    },
    videoUrl: null,
  },
  {
    code: 'MA-ROU-E1',
    domainId: 'routines',
    domains: ['routines'],
    tier: 'enrichment',
    keywords: ['independent', 'chore', 'plan', 'time', 'responsible', 'organize', 'school'],
    title: {
      en: 'Age-Ready Independence, Time Sense & Family Responsibilities',
      te: 'వయసుకు తగిన స్వతంత్రత, సమయపాలన & కుటుంబ బాధ్యతలు',
    },
    focus: {
      en: 'Inviting your child to take proud ownership of small household roles, school-bag prep, and healthy daily rhythms.',
      te: 'చిన్న ఇంటి బాధ్యతలు, స్కూల్ బ్యాగ్ సిద్ధం చేసుకోవడం మరియు సమయపాలన ద్వారా స్వతంత్రతను మరింత పెంచడం.',
    },
    matchReason: {
      en: 'Ideal for expanding strong everyday routines into confident independence.',
      te: 'మంచి దినచర్య అలవాట్లను మరింత ఆత్మవిశ్వాసంతో కూడిన స్వతంత్రతగా పెంచడానికి అనువైనది.',
    },
    videoUrl: null,
  },
];
