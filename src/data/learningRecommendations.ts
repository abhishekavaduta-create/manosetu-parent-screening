/**
 * ManoSetu Recommended Learning & Fun at Home Activities Repository
 *
 * Content Integrity Rules:
 * 1. ManoAcademy Videos: Uses ONLY the existing verified ManoSetu course catalog
 *    (C01–C08 from observationInterpreter.ts). External video URLs are NOT fabricated;
 *    missing media URLs are explicitly flagged via repositoryStatus so administrators
 *    can attach real ManoAcademy video links.
 * 2. Recommended Blogs: No blog articles exist in the current repository. Rather than
 *    inventing fake blog URLs, this module returns an explicit empty state identifying
 *    missing blog content for the administrator.
 * 3. Fun at Home – Activities & Suggestions: Practical, age-appropriate, culturally
 *    grounded household activities matched to the selected developmental area and age
 *    group, completely localized in English and Telugu.
 */

import { AgeGroupId } from '../config/ageGroups';
import { DomainId } from '../types';
import { COURSE_CATALOG } from '../utils/observationInterpreter';
import { LanguageCode } from '../i18n/translations';

export interface LocalizedText {
  en: string;
  te: string;
}

export interface ManoAcademyCatalogItem {
  code: string;
  title: LocalizedText;
  focus: LocalizedText;
  domains: DomainId[];
  /** Null until linked to a verified ManoAcademy video asset by an administrator */
  videoUrl: string | null;
}

export interface ManoSetuBlogArticle {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  domains: DomainId[];
  url: string;
}

export interface FunAtHomeActivity {
  id: string;
  domainId: DomainId;
  ageGroups: AgeGroupId[];
  title: LocalizedText;
  whatYouNeed: LocalizedText;
  howToDoIt: LocalizedText;
  developmentalPurpose: LocalizedText;
  duration: LocalizedText;
}

export interface DomainLearningBundle {
  manoAcademyCourses: ManoAcademyCatalogItem[];
  hasConfiguredVideoUrls: boolean;
  blogs: ManoSetuBlogArticle[];
  hasConfiguredBlogs: boolean;
  funAtHomeActivities: FunAtHomeActivity[];
}

const COURSE_TRANSLATIONS: Record<string, { title: LocalizedText; focus: LocalizedText; domains: DomainId[] }> = {
  C01: {
    title: {
      en: COURSE_CATALOG.C01.name,
      te: 'రోజువారీ దినచర్యల ద్వారా బంధాన్ని బలపరచడం',
    },
    focus: {
      en: COURSE_CATALOG.C01.focus,
      te: 'రోజువారీ పనులలో స్పందించే పరస్పర సంభాషణ మరియు అనుబంధం.',
    },
    domains: ['communication', 'understanding', 'social', 'play', 'movement', 'fine_motor', 'sensory', 'feeding', 'behaviour', 'routines'],
  },
  C02: {
    title: {
      en: COURSE_CATALOG.C02.name,
      te: 'ఆట ద్వారా భాష & కమ్యూనికేషన్ పెంపొందించడం',
    },
    focus: {
      en: COURSE_CATALOG.C02.focus,
      te: 'సహజమైన మాటల అభివృద్ధి, సంజ్ఞలు మరియు రెండు-వైపుల సంభాషణ.',
    },
    domains: ['communication', 'understanding', 'play', 'feeding'],
  },
  C03: {
    title: {
      en: COURSE_CATALOG.C03.name,
      te: 'భావోద్వేగాల అవగాహన & సామాజిక ఆట',
    },
    focus: {
      en: COURSE_CATALOG.C03.focus,
      te: 'భావోద్వేగాలను నియంత్రించుకోవడం, స్నేహితులతో ఆడుకోవడం మరియు కలిసికట్టుగా గడపడం.',
    },
    domains: ['social', 'behaviour'],
  },
  C04: {
    title: {
      en: COURSE_CATALOG.C04.name,
      te: 'కదలిక, సమతుల్యత & చేతి నైపుణ్యాలు',
    },
    focus: {
      en: COURSE_CATALOG.C04.focus,
      te: 'శరీర సమన్వయం, బలం మరియు చేతి వేళ్ల నైపుణ్యాల అభివృద్ధి.',
    },
    domains: ['movement', 'fine_motor'],
  },
  C05: {
    title: {
      en: COURSE_CATALOG.C05.name,
      te: 'ఇంద్రియ సౌకర్యం & ఆహార అలవాట్లు',
    },
    focus: {
      en: COURSE_CATALOG.C05.focus,
      te: 'ఇంద్రియ సున్నితత్వాన్ని అర్థం చేసుకోవడం మరియు ఆనందంగా తినే అలవాట్లు.',
    },
    domains: ['sensory', 'feeding', 'communication'],
  },
  C06: {
    title: {
      en: COURSE_CATALOG.C06.name,
      te: 'ప్రశాంతమైన దినచర్యలు & ప్రవర్తన మార్గదర్శనం',
    },
    focus: {
      en: COURSE_CATALOG.C06.focus,
      te: 'నిద్ర అలవాట్లు, మార్పులను సులభంగా స్వీకరించడం మరియు సానుకూల ప్రవర్తన సహాయం.',
    },
    domains: ['behaviour', 'routines', 'feeding'],
  },
  C07: {
    title: {
      en: COURSE_CATALOG.C07.name,
      te: 'రోజువారీ పనులలో ఊహాత్మక ఆట & ఆలోచన',
    },
    focus: {
      en: COURSE_CATALOG.C07.focus,
      te: 'కలిసి ఆడుకోవడం, ఆలోచనా శక్తి మరియు సృజనాత్మక ఆట నైపుణ్యాలు.',
    },
    domains: ['play', 'understanding'],
  },
  C08: {
    title: {
      en: COURSE_CATALOG.C08.name,
      te: 'సూచనలను అర్థం చేసుకోవడం & రోజువారీ జ్ఞాపకశక్తి',
    },
    focus: {
      en: COURSE_CATALOG.C08.focus,
      te: 'దశలవారీ సూచనలను పాటించడం, ఏకాగ్రత మరియు నేర్చుకునే ఆసక్తి.',
    },
    domains: ['understanding', 'routines'],
  },
};

export const MANO_ACADEMY_CATALOG: ManoAcademyCatalogItem[] = Object.entries(COURSE_TRANSLATIONS).map(
  ([code, data]) => ({
    code,
    title: data.title,
    focus: data.focus,
    domains: data.domains,
    videoUrl: null,
  })
);

/**
 * Verified blog repository — intentionally empty until ManoSetu editorial blog
 * articles are connected by the platform administrator (no fabricated URLs).
 */
export const MANOSETU_BLOG_REPOSITORY: ManoSetuBlogArticle[] = [];

/**
 * Practical, age-adapted "Fun at Home" activities across all 10 developmental areas.
 */
export const FUN_AT_HOME_ACTIVITIES: FunAtHomeActivity[] = [
  // 1. Communication
  {
    id: 'act-comm-1',
    domainId: 'communication',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Wait-and-Reply Picture Chat',
      te: 'బొమ్మల పుస్తకంతో వేచి ఉండి మాట్లాడే ఆట',
    },
    whatYouNeed: {
      en: 'A colourful picture book or family photos',
      te: 'రంగుల బొమ్మల పుస్తకం లేదా కుటుంబ ఫోటోలు',
    },
    howToDoIt: {
      en: 'Sit face-to-face and point to one picture at a time. Name it clearly using 1–3 simple words, then pause silently for 5 seconds so your child can make a sound, point, or repeat a word. Celebrate every attempt and expand their word gently (e.g., "Ball!" → "Yes, big red ball!").',
      te: 'మీ పిల్లలతో ఎదురుగా కూర్చుని ఒక్కో బొమ్మను చూపించండి. 1–3 సులభమైన పదాలతో దాని పేరు చెప్పి, మీ బిడ్డ స్పందించడానికి 5 సెకన్లు నిశ్శబ్దంగా వేచి ఉండండి. వారు శబ్దం చేసినా, చూపించినా లేదా మాట చెప్పినా సంతోషంగా ప్రోత్సహించి ఆ పదాన్ని చిన్న వాక్యంగా విస్తరించండి.',
    },
    developmentalPurpose: {
      en: 'Builds turn-taking, shared attention, vocabulary growth, and confidence in expressive speech.',
      te: 'ఒకరి తర్వాత ఒకరు మాట్లాడటం, పదజాలం పెరగడం మరియు మాటల్లో ఆత్మవిశ్వాసాన్ని పెంపొందిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-comm-2',
    domainId: 'communication',
    ageGroups: ['4_5', '6_8', '9_12'],
    title: {
      en: 'Three-Step Story Dice / Kitchen Reporter',
      te: 'మూడు భాగాల కథ చెప్పే ఆట',
    },
    whatYouNeed: {
      en: '3 everyday household objects (e.g., spoon, toy car, cup) or a dinner-table conversation',
      te: 'ఇంట్లోని 3 వస్తువులు (స్పూన్, బొమ్మ కారు, కప్పు) లేదా భోజన సమయ సంభాషణ',
    },
    howToDoIt: {
      en: 'Invite your child to tell a short story with a Beginning, Middle, and End using the 3 objects—or share one favourite moment from their day. Ask open "What happened next?" and "How did that feel?" questions rather than yes/no prompts.',
      te: 'ఆ 3 వస్తువులను ఉపయోగించి మొదలు, మధ్య, ముగింపు ఉండే చిన్న కథ చెప్పమని మీ బిడ్డను అడగండి—లేదా ఆ రోజు జరిగిన మంచి విషయాన్ని చెప్పమనండి. "తర్వాత ఏమైంది?", "అప్పుడు ఎలా అనిపించింది?" వంటి వివరమైన ప్రశ్నలు అడగండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens narrative sequencing, sentence structure, and conversational clarity.',
      te: 'కథను క్రమంగా చెప్పే నైపుణ్యం, వాక్య నిర్మాణం మరియు స్పష్టమైన సంభాషణను బలపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },

  // 2. Understanding & Learning
  {
    id: 'act-und-1',
    domainId: 'understanding',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Kitchen Helper Treasure Hunt',
      te: 'వంటగది సహాయకుడి వస్తువుల వేట',
    },
    whatYouNeed: {
      en: 'Safe everyday items (steel bowl, napkin, fruit, plastic cup)',
      te: 'సురక్షితమైన ఇంటి వస్తువులు (గిన్నె, నాప్కిన్, పండు, కప్పు)',
    },
    howToDoIt: {
      en: 'Give playful one-step or two-step instructions such as "Bring the small cup and place it on the mat." Start with a gentle gesture if needed, then gradually fade gestures so your child listens to the words alone.',
      te: '"చిన్న కప్పు తెచ్చి చాప మీద పెట్టు" వంటి సరదాగా ఒకటి లేదా రెండు దశల సూచనలు ఇవ్వండి. అవసరమైతే మొదట సైగతో సహాయం చేసి, క్రమంగా మాటలను మాత్రమే విని చేసేలా ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Enhances listening comprehension, working memory, and following multi-step directions.',
      te: 'విని అర్థం చేసుకోవడం, జ్ఞాపకశక్తి మరియు సూచనలను పాటించే సామర్థ్యాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-und-2',
    domainId: 'understanding',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Sort, Group & Explain Challenge',
      te: 'వస్తువులను వర్గీకరించి కారణం చెప్పే ఆట',
    },
    whatYouNeed: {
      en: 'Household items, groceries, or playing cards + paper and pencil',
      te: 'ఇంటి వస్తువులు లేదా కిరాణా సామాన్లు + కాగితం మరియు పెన్సిల్',
    },
    howToDoIt: {
      en: 'Ask your child to sort 10–15 items by colour, size, or daily use, then think of a brand-new way to group the same items. Encourage them to explain their rule aloud and solve a simple "What if?" puzzle.',
      te: '10–15 వస్తువులను రంగు, పరిమాణం లేదా ఉపయోగం ఆధారంగా విభజించమని అడగండి. తర్వాత అవే వస్తువులను వేరే కొత్త పద్ధతిలో ఎలా వర్గీకరించవచ్చో ఆలోచించి వివరించమనండి.',
    },
    developmentalPurpose: {
      en: 'Develops flexible thinking, categorization, reasoning, and independent problem-solving.',
      te: 'సృజనాత్మక ఆలోచన, వర్గీకరణ, తర్కం మరియు సమస్య పరిష్కార నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // 3. Social & Emotional
  {
    id: 'act-soc-1',
    domainId: 'social',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Mirror Feelings & Peek-a-Boo Turns',
      te: 'అద్దంలో భావాల ఆట & వంతులవారీ ఆట',
    },
    whatYouNeed: {
      en: 'A safe wall mirror or a light dupatta/scarf',
      te: 'గోడ అద్దం లేదా తేలికపాటి దుపట్టా/తువ్వాలు',
    },
    howToDoIt: {
      en: 'Make happy, surprised, sleepy, and silly faces together in the mirror and name each feeling ("Mama is surprised!"). Play slow turn-taking games rolling a soft ball back and forth while saying "My turn… now your turn!"',
      te: 'అద్దం ముందు కూర్చుని సంతోషం, ఆశ్చర్యం, నిద్ర వంటి ముఖభావాలు చూపిస్తూ వాటి పేర్లు చెప్పండి. మెత్తని బంతిని ఒకరికొకరు దొర్లిస్తూ "నా వంతు… ఇప్పుడు నీ వంతు!" అని సరదాగా ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Encourages eye contact, emotion recognition, joint enjoyment, and reciprocal social turns.',
      te: 'కంటి చూపు కలపడం, భావోద్వేగాలను గుర్తించడం మరియు వంతులవారీ సామాజిక ఆటను ప్రోత్సహిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-soc-2',
    domainId: 'social',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Family Board Game & Feelings Check-In',
      te: 'కుటుంబ బోర్డు ఆట & భావాల సంభాషణ',
    },
    whatYouNeed: {
      en: 'Ludo, Snakes & Ladders, Uno, or a simple paper Tic-Tac-Toe grid',
      te: 'లూడో, పాముల ఆట, కార్డులు లేదా కాగితంపై టిక్-టాక్-టో ఆట',
    },
    howToDoIt: {
      en: 'Play a short family game focusing on cheering for each other, waiting patiently for turns, and handling winning or losing calmly. Afterward, share one "High" (happy moment) and one "Tricky moment" from the day.',
      te: 'కుటుంబంతో కలిసి చిన్న ఆట ఆడుతూ ఒకరినొకరు ప్రోత్సహించుకోవడం, వంతు కోసం వేచి ఉండటం మరియు గెలుపోటములను ప్రశాంతంగా తీసుకోవడం అభ్యాసం చేయండి. తర్వాత ఆ రోజు జరిగిన ఒక ఆనందకరమైన విషయాన్ని పంచుకోండి.',
    },
    developmentalPurpose: {
      en: 'Builds peer cooperation, empathy, frustration tolerance, and emotional expression.',
      te: 'సహకారం, సానుభూతి, ఓర్పు మరియు భావోద్వేగాలను ఆరోగ్యకరంగా వ్యక్తపరచడాన్ని బలపరుస్తుంది.',
    },
    duration: { en: '15–20 minutes', te: '15–20 నిమిషాలు' },
  },

  // 4. Play & Imagination
  {
    id: 'act-play-1',
    domainId: 'play',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Pretend Tea Party & Soft-Toy Care',
      te: 'బొమ్మలతో టీ పార్టీ & సంరక్షణ ఆట',
    },
    whatYouNeed: {
      en: '2–3 empty cups, spoons, and a favourite doll or soft toy',
      te: '2–3 ఖాళీ కప్పులు, స్పూన్లు మరియు ఇష్టమైన బొమ్మ',
    },
    howToDoIt: {
      en: 'Join your child on the floor and follow their lead. Pretend the teddy is hungry, pour imaginary milk, blow to cool it down, and feed the toy. Add one small playful twist (like putting teddy to sleep with a handkerchief blanket).',
      te: 'నేలపై మీ బిడ్డతో కూర్చుని వారి ఆటను అనుసరించండి. బొమ్మకు ఆకలి వేసిందని ఊహించి, కప్పుతో పాలు పోసి చల్లార్చి తినిపించినట్లు నటించండి. తర్వాత చిన్న రుమాలుతో బొమ్మను నిద్రపుచ్చడం వంటి కొత్త ఆలోచన జోడించండి.',
    },
    developmentalPurpose: {
      en: 'Nurtures symbolic imagination, multi-step pretend play, and joyful shared focus.',
      te: 'ఊహాశక్తి, దశలవారీ నటనా ఆట మరియు కలిసి ఆడుకునే ఆసక్తిని పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-play-2',
    domainId: 'play',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Cardboard Box Invention Studio',
      te: 'అట్టపెట్టెతో సృజనాత్మక నిర్మాణ ఆట',
    },
    whatYouNeed: {
      en: 'Empty cardboard box, tape, markers, paper cups, or old newspaper',
      te: 'ఖాళీ అట్టపెట్టె, టేప్, మార్కర్లు, పేపర్ కప్పులు లేదా పాత వార్తాపత్రికలు',
    },
    howToDoIt: {
      en: 'Challenge your child to design and build something imaginative—a shop counter, spaceship dashboard, or mini puppet theatre—and then act out a 3-minute role-play story using their creation.',
      te: 'ఖాళీ అట్టపెట్టెతో ఒక చిన్న దుకాణం, అంతరిక్ష నౌక లేదా తోలుబొమ్మల వేదిక తయారు చేయమని ప్రోత్సహించండి. ఆ తర్వాత దానితో 3 నిమిషాల చిన్న నాటకం ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Sparks creativity, planning, sustained focus, and storytelling through play.',
      te: 'సృజనాత్మకత, ప్రణాళిక, ఏకాగ్రత మరియు ఆట ద్వారా కథన నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '20 minutes', te: '20 నిమిషాలు' },
  },

  // 5. Movement & Balance
  {
    id: 'act-mov-1',
    domainId: 'movement',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Pillow Path & Animal Walk Adventure',
      te: 'దిండ్ల దారి & జంతువుల నడక ఆట',
    },
    whatYouNeed: {
      en: '3–4 floor cushions/pillows and a rolled bedsheet on a safe floor',
      te: 'సురక్షితమైన నేలపై 3–4 దిండ్లు మరియు చుట్టిన దుప్పటి',
    },
    howToDoIt: {
      en: 'Arrange cushions into a gentle stepping path. Invite your child to step over the rolled sheet, walk across pillows, and try fun animal movements—frog hops, bear crawls, or tiptoe walks like a cat.',
      te: 'దిండ్లను నేలపై ఒక చిన్న దారిలా అమర్చండి. చుట్టిన దుప్పటిని దాటడం, దిండ్లపై నడవడం మరియు కప్పలా గెంతడం, ఎలుగుబంటిలా పాకడం వంటి సరదా జంతువుల కదలికలను కలిసి చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens core muscles, balance, body awareness, and gross motor coordination.',
      te: 'కండరాల బలం, శరీర సమతుల్యత మరియు పెద్ద కదలికల సమన్వయాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },
  {
    id: 'act-mov-2',
    domainId: 'movement',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Indoor Tape Hopscotch & Balloon Rally',
      te: 'నేలపై గీతల గెంతే ఆట & బెలూన్ క్యాచ్',
    },
    whatYouNeed: {
      en: 'Paper masking tape (or chalk outdoors) and 1 inflated balloon or soft ball',
      te: 'మాస్కింగ్ టేప్ (లేదా బయట చాక్ పీస్) మరియు ఒక బెలూన్ లేదా మెత్తని బంతి',
    },
    howToDoIt: {
      en: 'Create a 6-square hopscotch grid or straight balance line. Practice hopping on one foot, alternating feet, and keeping a balloon in the air using both hands for 10 consecutive taps.',
      te: 'నేలపై 6 గడుల ఆట లేదా సరళ రేఖ వేసి, ఒంటి కాలిపై గెంతడం, రేఖపై సమతుల్యతతో నడవడం మరియు బెలూన్ నేలపై పడకుండా రెండు చేతులతో 10 సార్లు పైకి తట్టడం సాధన చేయండి.',
    },
    developmentalPurpose: {
      en: 'Refines agility, bilateral coordination, eye-hand tracking, and postural stability.',
      te: 'చురుకుదనం, రెండు వైపుల శరీర సమన్వయం మరియు కంటి-చేతి సమన్వయాన్ని పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // 6. Fine Motor & Hand Skills
  {
    id: 'act-fm-1',
    domainId: 'fine_motor',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Coin Slot Drop & Clothespin Pinch',
      te: 'డబ్బాలో బిళ్లలు వేయడం & క్లిప్ నొక్కే ఆట',
    },
    whatYouNeed: {
      en: 'Empty plastic container with slit in lid, thick cardboard discs or bottle caps, and 4 clothespins',
      te: 'మూతపై చిన్న చీలిక ఉన్న ఖాళీ ప్లాస్టిక్ డబ్బా, పెద్ద బటన్లు/మూతలు మరియు 4 బట్టల క్లిప్పులు',
    },
    howToDoIt: {
      en: 'Under supervision, encourage your child to pick up cardboard discs one by one using thumb and index finger and post them into the lid slot. Older toddlers can clip clothespins around the rim of a paper plate.',
      te: 'మీ పర్యవేక్షణలో, బొటనవేలు మరియు చూపుడు వేలితో అట్ట ముక్కలు లేదా మూతలను ఒక్కొక్కటిగా తీసి డబ్బా మూతలోని చీలికలో వేయమని చెప్పండి. పెద్ద పిల్లలైతే పేపర్ ప్లేట్ అంచున బట్టల క్లిప్పులు పెట్టవచ్చు.',
    },
    developmentalPurpose: {
      en: 'Builds pincer grasp, finger strength, wrist stability, and hand-eye precision.',
      te: 'వేళ్ల పట్టు, వేళ్ల బలం, మణికట్టు స్థిరత్వం మరియు కంటి-చేతి ఖచ్చితత్వాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-fm-2',
    domainId: 'fine_motor',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Origami Fold & Dough Sculpting',
      te: 'కాగితపు మడతలు (ఒరిగామి) & పిండి బొమ్మలు',
    },
    whatYouNeed: {
      en: 'Square paper sheets or homemade wheat atta dough, plus a blunt toothpick or pencil',
      te: 'చదరపు కాగితాలు లేదా గోధుమ పిండి ముద్ద మరియు పెన్సిల్',
    },
    howToDoIt: {
      en: 'Fold a simple paper boat or aeroplane together, pressing creases sharply with fingertips. Or roll small atta-dough beads between thumb and fingers to shape letters, animals, or miniature kitchen utensils.',
      te: 'కాగితంతో చిన్న పడవ లేదా విమానం తయారు చేస్తూ వేళ్లతో మడతలను గట్టిగా నొక్కండి. లేదా గోధుమ పిండితో చిన్న ఉండలు చేసి అక్షరాలు, జంతువులు లేదా చిన్న బొమ్మలు తయారు చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens intrinsic hand muscles, bilateral hand use, and writing endurance.',
      te: 'చేతి వేళ్ల సూక్ష్మ కండరాల బలం, రెండు చేతుల సమన్వయం మరియు రాత నైపుణ్యాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // 7. Sensory Responses
  {
    id: 'act-sen-1',
    domainId: 'sensory',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Calm Grain Scoop & Blanket Burrito',
      te: 'గింజల స్పర్శ ఆట & మెత్తని దుప్పటి ఒత్తిడి',
    },
    whatYouNeed: {
      en: 'Wide bowl with dry rice or puffed rice (murmura), spoons, small cup, and a soft cotton sheet',
      te: 'వెడల్పాటి గిన్నెలో పొడి బియ్యం లేదా మరమరాలు, స్పూన్లు, చిన్న కప్పు మరియు మెత్తని కాటన్ దుప్పటి',
    },
    howToDoIt: {
      en: 'Let your child scoop and pour dry grains using spoons first—never forcing direct hand touch if hesitant. End with a gentle "blanket wrap" or firm, calm shoulder squeezes if your child enjoys soothing deep pressure.',
      te: 'ముందుగా స్పూన్‌తో పొడి బియ్యం లేదా మరమరాలను కప్పులో వేయనివ్వండి—చేతితో తాకడానికి సంకోచిస్తే బలవంతం చేయకండి. చివరగా వారికి ఇష్టమైతే మెత్తని దుప్పటితో సున్నితంగా కప్పి ప్రశాంతమైన భుజాల మర్దన ఇవ్వండి.',
    },
    developmentalPurpose: {
      en: 'Supports comfortable tactile exploration and calming proprioceptive body regulation.',
      te: 'స్పర్శ అనుభూతులను సౌకర్యవంతంగా స్వీకరించడానికి మరియు శరీరాన్ని ప్రశాంతపరచడానికి సహాయపడుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-sen-2',
    domainId: 'sensory',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Wall Push-Ups & 5-Senses Calm Corner',
      te: 'గోడ పుష్-అప్స్ & ప్రశాంతమైన ఇంద్రియ మూల',
    },
    whatYouNeed: {
      en: 'Clear wall space, a soft cushion, and a favourite calming item (stress ball, headphones, or sketchbook)',
      te: 'ఖాళీ గోడ స్థలం, మెత్తని దిండు మరియు ఇష్టమైన ప్రశాంత వస్తువు (స్క్వీజ్ బాల్ లేదా డ్రాయింగ్ పుస్తకం)',
    },
    howToDoIt: {
      en: 'Practice 10 slow "push the wall down" presses together before homework or after a noisy outing. Then build a cosy corner together and name 3 things they can see, 2 things they can feel, and 1 calm sound they hear.',
      te: 'హోంవర్క్ ముందు లేదా రద్దీగా ఉండే ప్రదేశం నుండి వచ్చాక కలిసి 10 నెమ్మదైన గోడ పుష్-అప్స్ చేయండి. తర్వాత ఇంట్లో ఒక ప్రశాంతమైన మూలను ఏర్పాటు చేసి, కనబడే 3 వస్తువులు, తాకే 2 వస్తువులు మరియు వినబడే 1 శబ్దాన్ని గుర్తించండి.',
    },
    developmentalPurpose: {
      en: 'Teaches self-aware sensory regulation strategies for busy or overwhelming environments.',
      te: 'శబ్దం లేదా రద్దీగా ఉండే సమయాల్లో తమను తాము ప్రశాంతపరుచుకునే ఇంద్రియ నైపుణ్యాలను నేర్పుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },

  // 8. Feeding & Oral Motor
  {
    id: 'act-feed-1',
    domainId: 'feeding',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Bubble Blowing & No-Pressure Food Explorer',
      te: 'బుడగలు ఊదడం & ఒత్తిడి లేని రుచి పరిచయం',
    },
    whatYouNeed: {
      en: 'Soap bubbles or a cotton ball + straw, and a plate with 2 familiar foods + 1 tiny piece of a new food',
      te: 'సబ్బు బుడగలు లేదా దూది ఉండ + స్ట్రా, మరియు 2 అలవాటైన ఆహారాలతో పాటు కొత్త ఆహారం యొక్క చిన్న ముక్క',
    },
    howToDoIt: {
      en: 'Play a 3-minute game blowing a cotton ball across the table through a straw to exercise lips and cheeks. At mealtime, place a tiny "learning piece" of a new food beside favourites—let your child look, smell, or touch it without pressure to eat.',
      te: 'పెదవులు మరియు బుగ్గల వ్యాయామం కోసం స్ట్రాతో టేబుల్‌పై చిన్న దూది ఉండను 3 నిమిషాలు ఊదండి. భోజన సమయంలో ఇష్టమైన ఆహారం పక్కన కొత్త ఆహారం యొక్క చిన్న ముక్కను ఉంచి, తినమని ఒత్తిడి చేయకుండా చూడనివ్వండి లేదా వాసన చూడనివ్వండి.',
    },
    developmentalPurpose: {
      en: 'Builds oral-motor strength while lowering mealtime anxiety around unfamiliar textures.',
      te: 'నోటి కండరాల బలాన్ని పెంచుతూ కొత్త ఆహారాల పట్ల భయాన్ని తగ్గిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-feed-2',
    domainId: 'feeding',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Junior Chef Rainbow Plate',
      te: 'జూనియర్ చెఫ్ రంగుల ప్లేట్ తయారీ',
    },
    whatYouNeed: {
      en: 'Washed fruits/vegetables (cucumber, carrot, banana, pomegranate) and a child-safe spoon/bowl',
      te: 'కడిగిన పండ్లు/కూరగాయలు (దోసకాయ, క్యారెట్, అరటిపండు, దానిమ్మ) మరియు గిన్నె',
    },
    howToDoIt: {
      en: 'Invite your child to wash, mix, and arrange a colourful snack plate for the family. Talk about crunchy, juicy, sweet, and soft textures as food scientists rather than focusing on finishing every bite.',
      te: 'కుటుంబం కోసం రంగుల పండ్లు లేదా సలాడ్ ప్లేట్ తయారు చేయడంలో మీ బిడ్డను భాగస్వామిని చేయండి. పూర్తిగా తినాలని ఒత్తిడి చేయకుండా కరకరలాడే, మెత్తని, తీపి రుచుల గురించి సరదాగా మాట్లాడండి.',
    },
    developmentalPurpose: {
      en: 'Encourages food curiosity, sensory familiarity, and positive independent eating habits.',
      te: 'వివిధ ఆహారాలపై ఆసక్తి, రుచుల పరిచయం మరియు స్వతంత్రంగా తినే ఆరోగ్యకర అలవాట్లను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // 9. Behaviour & Self-Regulation
  {
    id: 'act-beh-1',
    domainId: 'behaviour',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: 'Smell the Flower, Blow the Candle',
      te: 'పువ్వు వాసన చూసి, కొవ్వొత్తి ఊదే శ్వాస ఆట',
    },
    whatYouNeed: {
      en: 'Just your hands (or a real flower and a feather/tissue strip)',
      te: 'మీ చేతులు మాత్రమే (లేదా ఒక పువ్వు మరియు తేలికపాటి కాగితపు ముక్క)',
    },
    howToDoIt: {
      en: 'Practice during calm moments first: breathe in slowly through the nose ("smell the jasmine flower") and blow out gently through the mouth ("blow out the birthday candle"). Use a 2-minute countdown before ending playtime.',
      te: 'ముందుగా ప్రశాంతంగా ఉన్నప్పుడు అభ్యాసం చేయండి: ముక్కు ద్వారా నెమ్మదిగా గాలి పీల్చి ("మల్లెపువ్వు వాసన చూద్దాం") నోటి ద్వారా మెల్లగా ఊదండి ("పుట్టినరోజు కొవ్వొత్తి ఊదుదాం"). ఆట ముగించే 2 నిమిషాల ముందు సున్నితంగా తెలియజేయండి.',
    },
    developmentalPurpose: {
      en: 'Introduces early calming breath tools and smooth transitions between activities.',
      te: 'చిన్నప్పటి నుండే ప్రశాంతపడే శ్వాస పద్ధతిని మరియు పనుల మధ్య సులభమైన మార్పులను నేర్పుతుంది.',
    },
    duration: { en: '5–8 minutes', te: '5–8 నిమిషాలు' },
  },
  {
    id: 'act-beh-2',
    domainId: 'behaviour',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Traffic Light Pause & Cool-Down Menu',
      te: 'ట్రాఫిక్ లైట్ ఆగుదల & ప్రశాంతత జాబితా',
    },
    whatYouNeed: {
      en: 'One sheet of paper and red, yellow, and green crayons or pens',
      te: 'ఒక కాగితం మరియు ఎరుపు, పసుపు, ఆకుపచ్చ రంగు పెన్సిళ్లు',
    },
    howToDoIt: {
      en: 'Draw a Traffic Light together: Red = Stop and take 3 slow breaths, Yellow = Name the feeling and pick a calm option, Green = Try the solution. Let your child write 3 calm choices they like (drink water, doodle, hug, stretch).',
      te: 'కలిసి ఒక ట్రాఫిక్ లైట్ గీయండి: ఎరుపు = ఆగి 3 నెమ్మదైన శ్వాసలు తీసుకోండి, పసుపు = మనసులో భావాన్ని చెప్పి ప్రశాంత మార్గాన్ని ఎంచుకోండి, ఆకుపచ్చ = పరిష్కారం ప్రయత్నించండి. పిల్లలకు నచ్చే 3 ప్రశాంత పనులను (నీళ్లు తాగడం, బొమ్మ గీయడం, కౌగిలింత) రాసుకోమనండి.',
    },
    developmentalPurpose: {
      en: 'Builds impulse control, emotional vocabulary, and independent self-regulation skills.',
      te: 'కోపం లేదా ఆవేశాన్ని నియంత్రించుకోవడం, భావాలను గుర్తించడం మరియు స్వీయ-నియంత్రణను బలపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },

  // 10. Daily Living & Sleep Routines
  {
    id: 'act-rou-1',
    domainId: 'routines',
    ageGroups: ['0_3', '4_5'],
    title: {
      en: '3-Picture Bedtime & Dressing Chart',
      te: '3 బొమ్మల నిద్ర & దినచర్య చార్ట్',
    },
    whatYouNeed: {
      en: 'A small sheet of paper and simple hand-drawn pictures (e.g., Brush → Pajamas → Story)',
      te: 'చిన్న కాగితం మరియు చేత్తో గీసిన 3 సాధారణ బొమ్మలు (బ్రష్ → రాత్రి దుస్తులు → కథ)',
    },
    howToDoIt: {
      en: 'Stick the 3-step picture sequence near the bed or bathroom. Let your child point to each step as they finish it and celebrate small independent wins like pulling up pants, putting shoes away, or turning off the light.',
      te: '3 దశల బొమ్మల కాగితాన్ని మంచం లేదా బాత్రూమ్ దగ్గర అంటించండి. ప్రతి పని పూర్తయినప్పుడు మీ బిడ్డ ఆ బొమ్మను చూపేలా చేసి, చెప్పులు సర్దడం లేదా బట్టలు వేసుకోవడంలో చిన్న విజయాలను మెచ్చుకోండి.',
    },
    developmentalPurpose: {
      en: 'Creates predictable bedtime/self-care routines and fosters proud early independence.',
      te: 'నిద్ర మరియు స్వీయ-సంరక్షణ అలవాట్లను క్రమబద్ధీకరించి చిన్న వయసులోనే స్వతంత్రతను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-rou-2',
    domainId: 'routines',
    ageGroups: ['6_8', '9_12'],
    title: {
      en: 'Evening Checklist & Screen-Free Wind-Down',
      te: 'సాయంత్రం చెక్‌లిస్ట్ & స్క్రీన్-రహిత విశ్రాంతి సమయం',
    },
    whatYouNeed: {
      en: 'Notebook or reusable checklist + storybook or quiet music',
      te: 'నోట్‌బుక్ లేదా చెక్‌లిస్ట్ + కథల పుస్తకం లేదా ప్రశాంతమైన సంగీతం',
    },
    howToDoIt: {
      en: 'Co-create a 4-item evening checklist (pack school bag, set uniform, tidy desk, read 10 minutes) with screens switched off 45 minutes before sleep. Let your child tick off each item themselves.',
      te: 'నిద్రకు 45 నిమిషాల ముందు ఫోన్/టీవీ ఆపేసి, 4 అంశాల సాయంత్రం జాబితాను (స్కూల్ బ్యాగ్ సర్దడం, బట్టలు సిద్ధం చేయడం, పుస్తకాలు సర్దడం, 10 నిమిషాలు చదవడం) మీ బిడ్డతో కలిసి తయారు చేయండి. ప్రతి పని తర్వాత వారే టిక్ పెట్టనివ్వండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens executive planning, healthy sleep hygiene, and responsibility in daily routines.',
      te: 'ప్రణాళికా నైపుణ్యం, ఆరోగ్యకరమైన నిద్ర అలవాట్లు మరియు రోజువారీ పనులలో బాధ్యతను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
];

export function pickLocalized(text: LocalizedText, language: LanguageCode | string): string {
  return language === 'te' ? text.te : text.en;
}

/**
 * Resolves ManoAcademy courses, Blog repository status, and Fun-at-Home activities
 * strictly for the selected developmental area and child's age group.
 */
export function getLearningRecommendationsForDomain(
  domainId: DomainId,
  ageGroupId?: AgeGroupId
): DomainLearningBundle {
  const matchedCourses = MANO_ACADEMY_CATALOG.filter((c) => c.domains.includes(domainId)).slice(0, 3);
  const matchedBlogs = MANOSETU_BLOG_REPOSITORY.filter((b) => b.domains.includes(domainId));

  // Prefer activities matching both domain and age group; fall back to domain activities so parents always receive practical ideas
  const domainActivities = FUN_AT_HOME_ACTIVITIES.filter((a) => a.domainId === domainId);
  const ageMatched = ageGroupId
    ? domainActivities.filter((a) => a.ageGroups.includes(ageGroupId))
    : domainActivities;

  // Always show the best 2 practical activities for the domain (age-matched first)
  const orderedActivities = [
    ...ageMatched,
    ...domainActivities.filter((a) => !ageMatched.some((m) => m.id === a.id)),
  ].slice(0, 2);

  return {
    manoAcademyCourses: matchedCourses,
    hasConfiguredVideoUrls: matchedCourses.some((c) => Boolean(c.videoUrl)),
    blogs: matchedBlogs,
    hasConfiguredBlogs: matchedBlogs.length > 0,
    funAtHomeActivities: orderedActivities,
  };
}
