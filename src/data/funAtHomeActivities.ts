import { AgeGroupId } from '../config/ageGroups';
import { DomainId } from '../types';
import { LocalizedText, ScreeningResultTier } from './manoAcademyGuides';

export interface FunAtHomeActivity {
  id: string;
  domainId: DomainId;
  ageGroups: AgeGroupId[];
  tier: ScreeningResultTier;
  keywords: string[];
  title: LocalizedText;
  whatYouNeed: LocalizedText;
  howToDoIt: LocalizedText;
  developmentalPurpose: LocalizedText;
  duration: LocalizedText;
}

/**
 * 60 Age-Band & Result-Tiered "Fun at Home" Activities
 * (3 Early Years ['0_3', '4_5'] + 3 School Years ['6_8', '9_12'] for every one of the 10 domains).
 * Every activity is culturally grounded, screen-free, and 100% localized in English & Telugu.
 */
export const FUN_AT_HOME_ACTIVITIES: FunAtHomeActivity[] = [
  // =========================================================================
  // 1. COMMUNICATION & SPEECH (communication)
  // =========================================================================
  {
    id: 'act-comm-ey-f',
    domainId: 'communication',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['gesture', 'point', 'sound', 'babble', 'name', 'eye', 'respond'],
    title: {
      en: 'Pause-and-Point Peek Game',
      te: 'వేచి ఉండి చూపించే సరదా ఆట',
    },
    whatYouNeed: {
      en: '2 favourite toys or snacks held slightly out of reach',
      te: 'పిల్లలకు ఇష్టమైన 2 బొమ్మలు లేదా తినుబండారాలు',
    },
    howToDoIt: {
      en: 'Hold up two choices at eye level ("Ball or car?"), smile, and pause quietly for 5 seconds. The moment your child looks, reaches, points, or makes any sound, celebrate and name it warmly ("Yes, ball!").',
      te: 'కంటి ఎత్తులో రెండు వస్తువులను చూపి ("బంతి కావాలా, కారు కావాలా?") 5 సెకన్లు నిశ్శబ్దంగా వేచి ఉండండి. మీ బిడ్డ చూసినా, వేలు చూపినా లేదా శబ్దం చేసినా వెంటనే ఆనందంగా దాని పేరు చెప్పి ఇవ్వండి.',
    },
    developmentalPurpose: {
      en: 'Encourages eye contact, pointing, intentional sounds, and joyful first communication.',
      te: 'కంటి చూపు, వేలు చూపడం, ఉద్దేశపూర్వక శబ్దాలు మరియు ప్రారంభ కమ్యూనికేషన్‌ను ప్రోత్సహిస్తుంది.',
    },
    duration: { en: '5–8 minutes', te: '5–8 నిమిషాలు' },
  },
  {
    id: 'act-comm-ey-d',
    domainId: 'communication',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['word', 'picture', 'book', 'vocabulary', 'turn', 'phrase'],
    title: {
      en: 'Wait-and-Reply Picture Chat',
      te: 'బొమ్మల పుస్తకంతో వేచి ఉండి మాట్లాడే ఆట',
    },
    whatYouNeed: {
      en: 'A colourful picture book or family photos',
      te: 'రంగుల బొమ్మల పుస్తకం లేదా కుటుంబ ఫోటోలు',
    },
    howToDoIt: {
      en: 'Sit face-to-face, point to one picture at a time, and describe it in 1–3 simple words. Pause so your child can reply, then gently add one extra word ("Dog!" → "Yes, brown dog running!").',
      te: 'ఎదురుగా కూర్చుని ఒక్కో బొమ్మను చూపిస్తూ 1–3 సులభ పదాలతో చెప్పండి. మీ బిడ్డ స్పందించడానికి ఆగి, వారు చెప్పిన పదానికి మరో కొత్త పదాన్ని జోడించి చెప్పండి.',
    },
    developmentalPurpose: {
      en: 'Builds turn-taking, vocabulary expansion, and growing 2–3 word phrases.',
      te: 'ఒకరి తర్వాత ఒకరు మాట్లాడటం, పదజాలం మరియు చిన్న వాక్యాల అభివృద్ధిని బలపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-comm-ey-e',
    domainId: 'communication',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['story', 'question', 'describe', 'why', 'pretend', 'chat'],
    title: {
      en: 'Mystery Bag Describer',
      te: 'రహస్య సంచి వర్ణన ఆట',
    },
    whatYouNeed: {
      en: 'Cloth bag with 4 safe household objects (spoon, comb, soft ball, key)',
      te: 'గుడ్డ సంచిలో 4 సురక్షిత వస్తువులు (స్పూన్, దువ్వెన, మెత్తని బంతి, చిన్న కప్పు)',
    },
    howToDoIt: {
      en: 'Let your child pull out one surprise item and tell you what it is, what colour it is, and what we do with it. Take turns giving silly clues while the other guesses.',
      te: 'సంచి నుండి ఒక్కో వస్తువును తీసి దాని పేరు, రంగు మరియు దాన్ని దేనికి వాడతామో చెప్పమనండి. తర్వాత ఒకరికొకరు సరదా క్లూలు ఇస్తూ ఊహించే ఆట ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Stretches descriptive vocabulary, action words, and playful back-and-forth conversation.',
      te: 'వర్ణనాత్మక పదజాలం, క్రియా పదాలు మరియు సరదా సంభాషణ నైపుణ్యాలను విస్తరిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-comm-sy-f',
    domainId: 'communication',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['clear', 'speech', 'slow', 'sentence', 'understand', 'express', 'shy'],
    title: {
      en: 'Slow-Motion News Anchor',
      te: 'నెమ్మదైన వార్తా వ్యాఖ్యాత ఆట',
    },
    whatYouNeed: {
      en: 'A wooden spoon or rolled paper as a pretend microphone',
      te: 'మైక్రోఫోన్‌లా వాడటానికి చెక్క స్పూన్ లేదా చుట్టిన కాగితం',
    },
    howToDoIt: {
      en: 'Take turns sharing 2 short "headlines" from the day in a calm, unhurried news-reader voice. Model clear pacing without interrupting or correcting mid-sentence, and celebrate clear ideas.',
      te: 'మైక్ పట్టుకుని ఆ రోజు జరిగిన 2 చిన్న విషయాలను నెమ్మదైన, స్పష్టమైన స్వరంతో ఒకరి తర్వాత ఒకరు చెప్పండి. మధ్యలో అడ్డుకోకుండా ప్రశాంతంగా విని ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Builds calm speaking pace, speech clarity, and relaxed confidence expressing thoughts.',
      te: 'నెమ్మదైన మాటల వేగం, స్పష్టత మరియు ఆలోచనలను ధైర్యంగా చెప్పే ఆత్మవిశ్వాసాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-comm-sy-d',
    domainId: 'communication',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['story', 'sequence', 'sentence', 'question', 'talk', 'explain'],
    title: {
      en: 'Three-Step Story Dice / Kitchen Reporter',
      te: 'మూడు భాగాల కథ చెప్పే ఆట',
    },
    whatYouNeed: {
      en: '3 everyday household objects (spoon, toy car, cup) or dinner-table chat',
      te: 'ఇంట్లోని 3 వస్తువులు (స్పూన్, బొమ్మ కారు, కప్పు) లేదా భోజన సంభాషణ',
    },
    howToDoIt: {
      en: 'Invite your child to tell a short story with a Beginning, Middle, and End using the 3 objects—or share a moment from their day. Ask open "What happened next?" prompts instead of yes/no questions.',
      te: 'ఆ 3 వస్తువులతో మొదలు, మధ్య, ముగింపు ఉండే చిన్న కథ చెప్పమనండి. "తర్వాత ఏమైంది?", "ఎందుకు అలా జరిగింది?" వంటి వివరమైన ప్రశ్నలు అడగండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens narrative sequencing, sentence structure, and conversational flow.',
      te: 'కథను క్రమంగా చెప్పడం, వాక్య నిర్మాణం మరియు స్పష్టమైన సంభాషణను బలపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },
  {
    id: 'act-comm-sy-e',
    domainId: 'communication',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['debate', 'explain', 'detail', 'persuade', 'feeling', 'story'],
    title: {
      en: 'Two-Minute Family Pitch & Question Swap',
      te: 'రెండు నిమిషాల ఆలోచన వివరణ & ప్రశ్నల ఆట',
    },
    whatYouNeed: {
      en: 'No materials needed—great during dinner or a walk',
      te: 'ఏ సామగ్రి అవసరం లేదు—భోజనం లేదా నడక సమయంలో ఆడవచ్చు',
    },
    howToDoIt: {
      en: 'Invite your child to pitch a fun weekend plan, favourite book, or game in 3 clear reasons, then swap roles so they ask thoughtful follow-up questions about your idea.',
      te: 'వారాంతపు ఆట లేదా ఇష్టమైన కథ గురించి 3 స్పష్టమైన కారణాలతో వివరించమని అడగండి. ఆ తర్వాత మీ ఆలోచన గురించి ఆసక్తికరమైన ప్రశ్నలు అడిగే వంతు వారికి ఇవ్వండి.',
    },
    developmentalPurpose: {
      en: 'Deepens persuasive expression, active listening, and rich multi-turn conversation.',
      te: 'స్పష్టంగా వివరించడం, శ్రద్ధగా వినడం మరియు లోతైన సంభాషణ నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '12 minutes', te: '12 నిమిషాలు' },
  },

  // =========================================================================
  // 2. UNDERSTANDING & LEARNING (understanding)
  // =========================================================================
  {
    id: 'act-und-ey-f',
    domainId: 'understanding',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['follow', 'one-step', 'object', 'point', 'listen', 'name'],
    title: {
      en: 'Show-Me-One Basket Game',
      te: 'ఒక్క వస్తువు చూపించే బుట్ట ఆట',
    },
    whatYouNeed: {
      en: 'A small basket with 3 familiar items (cup, spoon, ball)',
      te: '3 పరిచయమైన వస్తువులు ఉన్న చిన్న బుట్ట (కప్పు, స్పూన్, బంతి)',
    },
    howToDoIt: {
      en: 'Place 2–3 items in front of your child and give one short, cheerful cue ("Give me the cup"). Point gently if needed, celebrate immediately, and repeat with the next item.',
      te: '2–3 వస్తువులను ముందు ఉంచి "కప్పు ఇవ్వు" అని ఒక చిన్న సూచన ఇవ్వండి. అవసరమైతే మెల్లగా చూపిస్తూ సహాయం చేసి, వెంటనే ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Builds foundational listening, object recognition, and one-step direction following.',
      te: 'వినడం, వస్తువుల గుర్తింపు మరియు ఒక-దశ సూచనలను పాటించే పునాదిని బలపరుస్తుంది.',
    },
    duration: { en: '8 minutes', te: '8 నిమిషాలు' },
  },
  {
    id: 'act-und-ey-d',
    domainId: 'understanding',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['two-step', 'instruction', 'kitchen', 'memory', 'listen'],
    title: {
      en: 'Kitchen Helper Treasure Hunt',
      te: 'వంటగది సహాయకుడి వస్తువుల వేట',
    },
    whatYouNeed: {
      en: 'Safe everyday items (steel bowl, napkin, fruit, plastic cup)',
      te: 'సురక్షిత ఇంటి వస్తువులు (గిన్నె, నాప్కిన్, పండు, కప్పు)',
    },
    howToDoIt: {
      en: 'Give playful two-step instructions like "Bring the small cup and place it on the mat." Start with a gentle gesture if needed, then gradually fade gestures so your child listens to the words alone.',
      te: '"చిన్న కప్పు తెచ్చి చాప మీద పెట్టు" వంటి సరదా రెండు-దశల సూచనలు ఇవ్వండి. అవసరమైతే మొదట సైగతో సహాయం చేసి, క్రమంగా మాటలను మాత్రమే విని చేసేలా ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Enhances listening comprehension, working memory, and multi-step directions.',
      te: 'విని అర్థం చేసుకోవడం, జ్ఞాపకశక్తి మరియు రెండు-దశల సూచనలను పాటించడాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-und-ey-e',
    domainId: 'understanding',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['sort', 'colour', 'size', 'match', 'puzzle', 'why'],
    title: {
      en: 'Big-Small & Colour Match Parade',
      te: 'పెద్ద-చిన్న & రంగుల జతల ఆట',
    },
    whatYouNeed: {
      en: 'Bowls, spoons, socks, or blocks in 2–3 sizes and colours',
      te: '2–3 రంగులు మరియు పరిమాణాల్లో గిన్నెలు, సాక్స్ లేదా బ్లాక్స్',
    },
    howToDoIt: {
      en: 'Ask your child to group items by colour first, then mix them up and sort by "big" versus "small." Ask playful "Which one doesn’t belong?" questions and giggle together at silly answers.',
      te: 'మొదట రంగుల వారీగా, తర్వాత "పెద్దవి" మరియు "చిన్నవి"గా వస్తువులను విభజించమనండి. "వీటిలో వేరుగా ఉన్నది ఏది?" అని సరదాగా అడగండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens early categorization, flexible attention, and curious reasoning.',
      te: 'వర్గీకరణ, దృష్టి మార్పు మరియు ఆసక్తికరమైన ఆలోచనా నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-und-sy-f',
    domainId: 'understanding',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['memory', 'step', 'forget', 'instruction', 'focus', 'checklist'],
    title: {
      en: '3-Step Picture Mission Cards',
      te: '3 దశల బొమ్మల మిషన్ కార్డులు',
    },
    whatYouNeed: {
      en: '3 small paper slips and a pen',
      te: '3 చిన్న కాగితపు ముక్కలు మరియు పెన్',
    },
    howToDoIt: {
      en: 'Draw or write a fun 3-step home mission (1. Touch the sofa → 2. Bring a book → 3. Clap twice). Have your child repeat the steps aloud, complete them in order, and flip each card as done.',
      te: '3 సులభ దశల సరదా మిషన్ రాసి లేదా గీసి ఇవ్వండి (1. దిండు తాకడం → 2. పుస్తకం తేవడం → 3. రెండుసార్లు చప్పట్లు కొట్టడం). ముందుగా పైకి చెప్పించి, వరుసగా పూర్తి చేయనివ్వండి.',
    },
    developmentalPurpose: {
      en: 'Supports working memory, auditory rehearsal, and confidence with multi-step tasks.',
      te: 'జ్ఞాపకశక్తి, సూచనలను గుర్తుంచుకోవడం మరియు దశలవారీ పనుల్లో ఆత్మవిశ్వాసాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-und-sy-d',
    domainId: 'understanding',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['sort', 'group', 'explain', 'reason', 'concept', 'puzzle'],
    title: {
      en: 'Sort, Group & Explain Challenge',
      te: 'వస్తువులను వర్గీకరించి కారణం చెప్పే ఆట',
    },
    whatYouNeed: {
      en: 'Household items, groceries, or playing cards + paper and pencil',
      te: 'ఇంటి వస్తువులు లేదా కార్డులు + కాగితం మరియు పెన్సిల్',
    },
    howToDoIt: {
      en: 'Ask your child to sort 10–12 items by colour or use, then invent a brand-new way to group the same items. Encourage them to explain their rule aloud and try a "What if?" twist.',
      te: '10–12 వస్తువులను రంగు లేదా ఉపయోగం ఆధారంగా విభజించి, ఆ తర్వాత అవే వస్తువులను మరో కొత్త పద్ధతిలో వర్గీకరించి కారణం వివరించమనండి.',
    },
    developmentalPurpose: {
      en: 'Develops flexible thinking, categorization, reasoning, and independent problem solving.',
      te: 'సృజనాత్మక ఆలోచన, వర్గీకరణ, తర్కం మరియు సమస్య పరిష్కార నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-und-sy-e',
    domainId: 'understanding',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['plan', 'budget', 'logic', 'clue', 'mystery', 'independent'],
    title: {
      en: 'Mini Family Trip or Recipe Planner',
      te: 'చిన్న కుటుంబ ప్రణాళిక లేదా వంట జాబితా ఆట',
    },
    whatYouNeed: {
      en: 'Notebook and pen',
      te: 'నోట్‌బుక్ మరియు పెన్',
    },
    howToDoIt: {
      en: 'Ask your child to plan a 4-step snack recipe or a 1-hour family outing: list what is needed, decide the order, estimate time, and think of one backup idea if it rains.',
      te: 'ఒక చిన్న స్నాక్ తయారీ లేదా 1 గంట కుటుంబ విహారానికి 4 దశల ప్రణాళిక తయారు చేయమనండి: అవసరమైన వస్తువులు, క్రమం మరియు వర్షం పడితే ప్రత్యామ్నాయ ఆలోచన రాయమనండి.',
    },
    developmentalPurpose: {
      en: 'Stretches executive planning, sequencing, and practical everyday problem solving.',
      te: 'ప్రణాళికా నైపుణ్యం, క్రమబద్ధత మరియు రోజువారీ సమస్య పరిష్కారాన్ని మరింత పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // =========================================================================
  // 3. SOCIAL & EMOTIONAL (social)
  // =========================================================================
  {
    id: 'act-soc-ey-f',
    domainId: 'social',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['eye', 'smile', 'peek', 'name', 'look', 'joint'],
    title: {
      en: 'Peek-a-Boo & Roll-the-Ball Smiles',
      te: 'దాగుడుమూతలు & బంతి దొర్లించే నవ్వుల ఆట',
    },
    whatYouNeed: {
      en: 'A light dupatta/scarf and one soft ball',
      te: 'తేలికపాటి దుపట్టా మరియు ఒక మెత్తని బంతి',
    },
    howToDoIt: {
      en: 'Sit close at eye level, hide briefly behind the scarf, and pause playfully before popping out with a big smile. Then roll a soft ball back and forth saying "Ready… go!" while waiting for a glance or giggle.',
      te: 'కంటి ఎత్తులో దగ్గరగా కూర్చుని దుపట్టా వెనుక దాక్కుని చిన్న నవ్వుతో బయటకు రండి. తర్వాత మెత్తని బంతిని "రెడీ… గో!" అని దొర్లిస్తూ మీ బిడ్డ చూపు మరియు నవ్వు కోసం వేచి ఉండండి.',
    },
    developmentalPurpose: {
      en: 'Nurtures joyful eye contact, shared anticipation, and early social turn-taking.',
      te: 'ఆనందకరమైన కంటి చూపు, పరస్పర ఆసక్తి మరియు ప్రారంభ సామాజిక ఆటను పెంచుతుంది.',
    },
    duration: { en: '8–10 minutes', te: '8–10 నిమిషాలు' },
  },
  {
    id: 'act-soc-ey-d',
    domainId: 'social',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['emotion', 'mirror', 'face', 'turn', 'feeling', 'share'],
    title: {
      en: 'Mirror Feelings & My-Turn Tower',
      te: 'అద్దంలో భావాల ఆట & వంతులవారీ గోపురం',
    },
    whatYouNeed: {
      en: 'A safe wall mirror and 6 stacking cups or blocks',
      te: 'గోడ అద్దం మరియు 6 కప్పులు లేదా బ్లాక్స్',
    },
    howToDoIt: {
      en: 'Make happy, surprised, sleepy, and silly faces together in the mirror and name each feeling. Then build a cup tower taking turns: "Mama’s cup… now your cup!" before knocking it down together.',
      te: 'అద్దం ముందు సంతోషం, ఆశ్చర్యం, నిద్ర వంటి ముఖభావాలు చూపిస్తూ పేర్లు చెప్పండి. తర్వాత "అమ్మ కప్పు… ఇప్పుడు నీ కప్పు!" అంటూ వంతులవారీగా గోపురం కట్టండి.',
    },
    developmentalPurpose: {
      en: 'Builds emotion recognition, joyful sharing, and patient turn-taking.',
      te: 'భావోద్వేగాల గుర్తింపు, కలిసి ఆనందించడం మరియు వంతు కోసం వేచి ఉండటాన్ని బలపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-soc-ey-e',
    domainId: 'social',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['helper', 'kind', 'empathy', 'friend', 'comfort', 'puppet'],
    title: {
      en: 'Kindness Puppet Helper',
      te: 'దయగల బొమ్మ సహాయకుడి ఆట',
    },
    whatYouNeed: {
      en: '2 soft toys or hand-drawn paper puppets',
      te: '2 మెత్తని బొమ్మలు లేదా కాగితపు బొమ్మలు',
    },
    howToDoIt: {
      en: 'Act out a mini story where one toy feels shy or drops its block. Ask your child how the other toy can help ("Should we share a block or give a gentle hug?") and let your child lead the kind ending.',
      te: 'ఒక బొమ్మ బ్లాక్ పడిపోయి బాధపడుతున్నట్లు చిన్న నాటకం ఆడండి. రెండో బొమ్మ ఎలా సహాయం చేయవచ్చో మీ బిడ్డను అడిగి, దయగల ముగింపును వారే నడిపించేలా ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Encourages early empathy, helping behaviours, and warm friendship skills.',
      te: 'చిన్న వయసులోనే సానుభూతి, సహాయ గుణం మరియు స్నేహ భావాన్ని పెంపొందిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-soc-sy-f',
    domainId: 'social',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['shy', 'join', 'friend', 'peer', 'group', 'conversation', 'cue'],
    title: {
      en: 'Friendly Join-In Role-Play Cards',
      te: 'స్నేహితులతో కలిసే నాటక సాధన ఆట',
    },
    whatYouNeed: {
      en: '3–4 simple paper prompts',
      te: '3–4 చిన్న కాగితపు కార్డులు',
    },
    howToDoIt: {
      en: 'Practice 2-minute playful rehearsals for tricky social moments ("Can I play next?", "Let’s take turns", "I need a quick break"). Swap roles so your child practices both asking and welcoming a friend.',
      te: '"నేనూ ఆడొచ్చా?", "వంతులవారీగా ఆడుకుందాం", "నాకు చిన్న విరామం కావాలి" వంటి పరిస్థితులను 2 నిమిషాల సరదా నాటకంలా కలిసి అభ్యాసం చేయండి.',
    },
    developmentalPurpose: {
      en: 'Builds social comfort, ready-to-use peer phrases, and confidence joining groups.',
      te: 'సమూహంలో చేరే ధైర్యం, సులభమైన స్నేహ మాటలు మరియు సామాజిక సౌకర్యాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-soc-sy-d',
    domainId: 'social',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['board', 'game', 'turn', 'lose', 'win', 'feeling', 'family'],
    title: {
      en: 'Family Board Game & Feelings Check-In',
      te: 'కుటుంబ బోర్డు ఆట & భావాల సంభాషణ',
    },
    whatYouNeed: {
      en: 'Ludo, Snakes & Ladders, Uno, or a paper Tic-Tac-Toe grid',
      te: 'లూడో, పాముల ఆట, కార్డులు లేదా కాగితంపై టిక్-టాక్-టో',
    },
    howToDoIt: {
      en: 'Play a short family game focusing on cheering for each other, waiting calmly for turns, and handling winning or losing smoothly. Afterward, share one "Happy moment" and one "Tricky moment" from the day.',
      te: 'కుటుంబంతో కలిసి ఆట ఆడుతూ ఒకరినొకరు ప్రోత్సహించుకోవడం, వంతు కోసం వేచి ఉండటం మరియు గెలుపోటములను ప్రశాంతంగా తీసుకోవడం సాధన చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens peer cooperation, sportsmanship, and everyday emotional sharing.',
      te: 'సహకారం, ఓర్పు మరియు భావోద్వేగాలను ఆరోగ్యకరంగా పంచుకోవడాన్ని బలపరుస్తుంది.',
    },
    duration: { en: '15–20 minutes', te: '15–20 నిమిషాలు' },
  },
  {
    id: 'act-soc-sy-e',
    domainId: 'social',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['team', 'empathy', 'perspective', 'cooperate', 'challenge'],
    title: {
      en: 'Team Tower & Two-Viewpoints Chat',
      te: 'జట్టు గోపురం & ఇద్దరి దృక్కోణాల ఆట',
    },
    whatYouNeed: {
      en: 'Paper cups or folded paper strips + tape',
      te: 'పేపర్ కప్పులు లేదా కాగితపు ముక్కలు + టేప్',
    },
    howToDoIt: {
      en: 'Build the tallest tower together where each person can only place one piece per turn after agreeing on the plan. After building, ask "What part of our teamwork worked best?"',
      te: 'ముందుగా ప్లాన్ చేసుకుని ఒక్కో వంతులో ఒక్కో కప్పు పెడుతూ కలిసి ఎత్తైన గోపురం కట్టండి. తర్వాత "మన జట్టు పనిలో ఏది బాగా పనిచేసింది?" అని మాట్లాడుకోండి.',
    },
    developmentalPurpose: {
      en: 'Deepens collaborative negotiation, active listening, and shared leadership.',
      te: 'జట్టు సమన్వయం, ఇతరుల అభిప్రాయాలను గౌరవించడం మరియు నాయకత్వ నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // =========================================================================
  // 4. PLAY & IMAGINATION (play)
  // =========================================================================
  {
    id: 'act-play-ey-f',
    domainId: 'play',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['copy', 'imitate', 'repetitive', 'car', 'block', 'join', 'floor'],
    title: {
      en: 'Copy-Then-Add Floor Play',
      te: 'అనుసరించి కొత్త అడుగు జోడించే ఆట',
    },
    whatYouNeed: {
      en: '2 identical toys (2 cars, 2 spoons, or 2 stacking rings)',
      te: 'ఒకే రకమైన 2 బొమ్మలు (2 కార్లు, 2 స్పూన్లు లేదా 2 బ్లాక్స్)',
    },
    howToDoIt: {
      en: 'Sit beside your child and happily copy exactly what they do with their toy for 1 minute. Once they notice and smile, add one tiny playful twist (drive the car over a pillow bridge saying "Vroom-beep!").',
      te: 'మీ బిడ్డ పక్కన కూర్చుని వారు బొమ్మతో ఏం చేస్తున్నారో 1 నిమిషం అలాగే అనుసరించండి. వారు ఆనందంగా గమనించినప్పుడు కారును దిండు వంతెనపై నడిపినట్లు ఒక చిన్న కొత్త ఆలోచన జోడించండి.',
    },
    developmentalPurpose: {
      en: 'Builds shared play connection, imitation, and gentle flexibility with toys.',
      te: 'కలిసి ఆడుకునే బంధం, అనుకరణ మరియు బొమ్మలతో కొత్త మార్గాలను ప్రయత్నించడాన్ని ప్రోత్సహిస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-play-ey-d',
    domainId: 'play',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['pretend', 'tea', 'doll', 'teddy', 'care', 'feed', 'sleep'],
    title: {
      en: 'Pretend Tea Party & Soft-Toy Care',
      te: 'బొమ్మలతో టీ పార్టీ & సంరక్షణ ఆట',
    },
    whatYouNeed: {
      en: '2–3 empty cups, spoons, and a favourite doll or soft toy',
      te: '2–3 ఖాళీ కప్పులు, స్పూన్లు మరియు ఇష్టమైన బొమ్మ',
    },
    howToDoIt: {
      en: 'Follow your child’s lead on the floor: pretend teddy is hungry, pour imaginary milk, blow to cool it, and feed the toy. Add one playful next step like tucking teddy in with a handkerchief blanket.',
      te: 'బొమ్మకు ఆకలి వేసిందని ఊహించి పాలు పోసి, చల్లార్చి తినిపించినట్లు నటించండి. ఆ తర్వాత చిన్న రుమాలుతో బొమ్మను నిద్రపుచ్చడం వంటి తదుపరి అడుగు జోడించండి.',
    },
    developmentalPurpose: {
      en: 'Nurtures symbolic imagination, multi-step pretend play, and joyful focus.',
      te: 'ఊహాశక్తి, దశలవారీ నటనా ఆట మరియు కలిసి ఆడుకునే ఆసక్తిని పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-play-ey-e',
    domainId: 'play',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['shop', 'doctor', 'fort', 'story', 'role', 'bedsheet'],
    title: {
      en: 'Dupatta Tent & Mini Market Role-Play',
      te: 'దుపట్టా గుడారం & చిన్న దుకాణం ఆట',
    },
    whatYouNeed: {
      en: 'A bedsheet draped over two chairs + 4–5 kitchen fruits or boxes',
      te: 'రెండు కుర్చీలపై కప్పిన దుప్పటి + 4–5 పండ్లు లేదా ఖాళీ డబ్బాలు',
    },
    howToDoIt: {
      en: 'Turn the tent into a vegetable shop, clinic, or train station. Let your child be the shopkeeper or driver while you visit as a playful customer asking for silly items.',
      te: 'ఆ గుడారాన్ని కూరగాయల దుకాణం లేదా రైలు స్టేషన్‌గా మార్చండి. మీ బిడ్డను దుకాణదారు లేదా డ్రైవర్‌గా చేసి, మీరు సరదాగా కొనుగోలుదారులా నటించండి.',
    },
    developmentalPurpose: {
      en: 'Expands imaginative role-play, flexible storytelling, and expressive language.',
      te: 'నటనా ఆట, ఊహాత్మక కథనాలు మరియు వ్యక్తీకరణ నైపుణ్యాలను విస్తరిస్తుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-play-sy-f',
    domainId: 'play',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['screen', 'stuck', 'bored', 'prompt', 'story', 'flexible', 'start'],
    title: {
      en: '3-Prop Quick-Start Scene Game',
      te: '3 వస్తువుల తక్షణ నాటక ఆట',
    },
    whatYouNeed: {
      en: 'Any 3 random household items (torch, hat, notebook)',
      te: 'ఇంట్లోని ఏవైనా 3 వస్తువులు (టార్చ్, టోపీ, నోట్‌బుక్)',
    },
    howToDoIt: {
      en: 'Pick 3 everyday items together and choose a fun setting (jungle explorer, detective office, or space camp). Act out a relaxed 3-minute scene where you model one idea first so starting feels easy.',
      te: '3 ఇంటి వస్తువులను ఎంచుకుని ఒక సరదా సన్నివేశం (అడవి యాత్ర లేదా డిటెక్టివ్ ఆఫీస్) నిర్ణయించండి. మొదట మీరు ఒక చిన్న ఆలోచనతో ప్రారంభించి, 3 నిమిషాలు కలిసి నటించండి.',
    },
    developmentalPurpose: {
      en: 'Makes starting screen-free imaginative play approachable and pressure-free.',
      te: 'స్క్రీన్ లేని ఊహాత్మక ఆటను సులభంగా మరియు ఒత్తిడి లేకుండా ప్రారంభించడానికి సహాయపడుతుంది.',
    },
    duration: { en: '10–12 minutes', te: '10–12 నిమిషాలు' },
  },
  {
    id: 'act-play-sy-d',
    domainId: 'play',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['cardboard', 'build', 'create', 'box', 'craft', 'puppet'],
    title: {
      en: 'Cardboard Box Invention Studio',
      te: 'అట్టపెట్టెతో సృజనాత్మక నిర్మాణ ఆట',
    },
    whatYouNeed: {
      en: 'Empty cardboard box, tape, markers, paper cups, or old newspaper',
      te: 'ఖాళీ అట్టపెట్టె, టేప్, మార్కర్లు, పేపర్ కప్పులు లేదా పాత వార్తాపత్రికలు',
    },
    howToDoIt: {
      en: 'Challenge your child to design and build something imaginative—a shop counter, spaceship dashboard, or mini puppet theatre—and then act out a 3-minute story using their creation.',
      te: 'ఖాళీ అట్టపెట్టెతో చిన్న దుకాణం, అంతరిక్ష నౌక లేదా తోలుబొమ్మల వేదిక తయారు చేసి, ఆ తర్వాత దానితో 3 నిమిషాల కథా నాటకం ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Sparks creativity, planning, sustained focus, and storytelling through play.',
      te: 'సృజనాత్మకత, ప్రణాళిక, ఏకాగ్రత మరియు ఆట ద్వారా కథన నైపుణ్యాలను పెంచుతుంది.',
    },
    duration: { en: '20 minutes', te: '20 నిమిషాలు' },
  },
  {
    id: 'act-play-sy-e',
    domainId: 'play',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['invent', 'board', 'rule', 'comic', 'design', 'story'],
    title: {
      en: 'Design Your Own Board Game or Comic Strip',
      te: 'సొంత బోర్డు ఆట లేదా కామిక్ కథ తయారీ',
    },
    whatYouNeed: {
      en: '1 sheet of chart/A4 paper, crayons, bottle caps as tokens, and a die (or numbered slips)',
      te: 'కాగితం, రంగు పెన్సిళ్లు, మూతలు మరియు పాచిక (లేదా అంకెల చీటీలు)',
    },
    howToDoIt: {
      en: 'Invite your child to draw a 15-square adventure board with 3 fun bonus squares and 2 silly setback squares, write the rules, and host the first family match!',
      te: '15 గడుల సాహస బోర్డు గీసి, అందులో 3 బోనస్ గడులు మరియు 2 సరదా సవాళ్ల గడులు పెట్టి నియమాలు రాయమనండి. ఆ తర్వాత కుటుంబంతో కలిసి ఆ ఆట ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Cultivates original design thinking, rule flexibility, and proud creative ownership.',
      te: 'కొత్త ఆలోచనలు, నియమాల రూపకల్పన మరియు సృజనాత్మక ఆత్మవిశ్వాసాన్ని పెంచుతుంది.',
    },
    duration: { en: '20 minutes', te: '20 నిమిషాలు' },
  },

  // =========================================================================
  // 5. GROSS MOTOR & MOVEMENT (movement)
  // =========================================================================
  {
    id: 'act-mov-ey-f',
    domainId: 'movement',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['sit', 'crawl', 'core', 'stand', 'balance', 'reach', 'support'],
    title: {
      en: 'Reach-and-Roll Cushion Play',
      te: 'దిండుపై చేరుకునే & దొర్లే బలవర్ధక ఆట',
    },
    whatYouNeed: {
      en: 'A soft floor mat, 2 firm cushions, and a colourful rattle or soft ball',
      te: 'మెత్తని చాప, 2 గట్టి దిండ్లు మరియు రంగుల బంతి లేదా బొమ్మ',
    },
    howToDoIt: {
      en: 'Encourage reaching slightly up or across the body to grab a favourite toy while sitting, kneeling, or standing near a sturdy sofa. Roll a soft ball gently so your child bends, reaches, and pushes back.',
      te: 'సోఫా పక్కన కూర్చుని లేదా నిలబడి ఇష్టమైన బొమ్మను అందుకోవడానికి పైకి లేదా పక్కకు చేతులు చాపేలా ప్రోత్సహించండి. మెత్తని బంతిని దొర్లిస్తూ వంగడం, అందుకోవడం సాధన చేయించండి.',
    },
    developmentalPurpose: {
      en: 'Gently strengthens core stability, trunk control, and safe early balance.',
      te: 'శరీర మధ్యభాగ బలం, భంగిమ నియంత్రణ మరియు సురక్షిత సమతుల్యతను నెమ్మదిగా పెంచుతుంది.',
    },
    duration: { en: '8–10 minutes', te: '8–10 నిమిషాలు' },
  },
  {
    id: 'act-mov-ey-d',
    domainId: 'movement',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['walk', 'step', 'pillow', 'animal', 'hop', 'climb', 'balance'],
    title: {
      en: 'Pillow Path & Animal Walk Adventure',
      te: 'దిండ్ల దారి & జంతువుల నడక ఆట',
    },
    whatYouNeed: {
      en: '3–4 floor cushions/pillows and a rolled bedsheet on a safe floor',
      te: 'సురక్షిత నేలపై 3–4 దిండ్లు మరియు చుట్టిన దుప్పటి',
    },
    howToDoIt: {
      en: 'Arrange cushions into a stepping path. Invite your child to step over the rolled sheet, walk across pillows, and try playful frog hops, bear crawls, or tiptoe cat walks.',
      te: 'దిండ్లను చిన్న దారిలా అమర్చి చుట్టిన దుప్పటిని దాటడం, దిండ్లపై నడవడం మరియు కప్పలా గెంతడం, ఎలుగుబంటిలా పాకడం వంటి జంతువుల కదలికలు చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens leg and core muscles, balance, and whole-body coordination.',
      te: 'కాళ్లు మరియు కండరాల బలం, శరీర సమతుల్యత మరియు పెద్ద కదలికల సమన్వయాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },
  {
    id: 'act-mov-ey-e',
    domainId: 'movement',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['kick', 'throw', 'catch', 'dance', 'freeze', 'jump'],
    title: {
      en: 'Freeze Dance & Laundry-Basket Ball Toss',
      te: 'ఫ్రీజ్ డ్యాన్స్ & బుట్టలో బంతి వేసే ఆట',
    },
    whatYouNeed: {
      en: 'Playful music, a laundry basket/bucket, and 3 rolled-up pairs of socks',
      te: 'సరదా సంగీతం, ఒక బకెట్/బుట్ట మరియు 3 చుట్టిన సాక్స్ ఉండలు',
    },
    howToDoIt: {
      en: 'Dance freely to music and freeze like a statue whenever the music pauses. Then take turns tossing soft sock-balls into the bucket from 3 steps away—and try gently kicking a soft ball to a wall.',
      te: 'సంగీతానికి నృత్యం చేసి, సంగీతం ఆగిన వెంటనే బొమ్మలా నిశ్చలంగా నిలబడండి. తర్వాత 3 అడుగుల దూరం నుండి మెత్తని సాక్స్ ఉండలను బుట్టలో వేసే ఆట ఆడండి.',
    },
    developmentalPurpose: {
      en: 'Sharpens dynamic balance, body-stop control, aiming, and joyful active play.',
      te: 'చురుకైన సమతుల్యత, శరీర నియంత్రణ, గురిపెట్టడం మరియు ఆనందకరమైన వ్యాయామాన్ని పెంచుతుంది.',
    },
    duration: { en: '12 minutes', te: '12 నిమిషాలు' },
  },
  {
    id: 'act-mov-sy-f',
    domainId: 'movement',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['catch', 'balance', 'clumsy', 'posture', 'tired', 'coordination'],
    title: {
      en: 'Slow Scarf Catch & Tightrope Walk',
      te: 'నెమ్మదైన దుపట్టా క్యాచ్ & సరళ రేఖ నడక',
    },
    whatYouNeed: {
      en: 'A light dupatta/scarf or balloon + masking tape (or floor tile line)',
      te: 'తేలికపాటి దుపట్టా లేదా బెలూన్ + నేలపై టైల్ గీత',
    },
    howToDoIt: {
      en: 'Toss a floating scarf or slow balloon so catching feels successful and relaxed. Then walk heel-to-toe along a straight floor tile line like a circus tightrope walker for 10 calm steps.',
      te: 'గాలిలో నెమ్మదిగా తేలే దుపట్టా లేదా బెలూన్‌ను పైకి వేసి సులభంగా పట్టుకునే సాధన చేయండి. తర్వాత నేల గీతపై మడమకు వేళ్లు తగిలేలా 10 ప్రశాంతమైన అడుగులు వేయండి.',
    },
    developmentalPurpose: {
      en: 'Builds eye-hand tracking, steady balance, and frustration-free catching confidence.',
      te: 'కంటి-చేతి సమన్వయం, స్థిరమైన సమతుల్యత మరియు బంతి పట్టుకునే ఆత్మవిశ్వాసాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-mov-sy-d',
    domainId: 'movement',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['hop', 'jump', 'balloon', 'agility', 'bilateral', 'ball'],
    title: {
      en: 'Indoor Tape Hopscotch & Balloon Rally',
      te: 'నేలపై గీతల గెంతే ఆట & బెలూన్ క్యాచ్',
    },
    whatYouNeed: {
      en: 'Paper masking tape (or outdoor chalk) and 1 balloon or soft ball',
      te: 'మాస్కింగ్ టేప్ (లేదా చాక్ పీస్) మరియు ఒక బెలూన్ లేదా మెత్తని బంతి',
    },
    howToDoIt: {
      en: 'Make a 6-square hopscotch grid or straight line. Practice hopping on one foot, alternating feet, and keeping a balloon aloft for 10 taps alternating left and right hands.',
      te: 'నేలపై 6 గడుల ఆట వేసి ఒంటి కాలిపై గెంతడం, కాళ్లు మార్చి గెంతడం మరియు బెలూన్‌ను ఎడమ-కుడి చేతులతో మార్చి మార్చి 10 సార్లు పైకి తట్టడం సాధన చేయండి.',
    },
    developmentalPurpose: {
      en: 'Refines agility, bilateral coordination, eye-hand tracking, and postural stability.',
      te: 'చురుకుదనం, రెండు వైపుల శరీర సమన్వయం మరియు కంటి-చేతి సమన్వయాన్ని పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-mov-sy-e',
    domainId: 'movement',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['sport', 'obstacle', 'skip', 'speed', 'rhythm', 'stamina'],
    title: {
      en: 'Living-Room Mini Circuit & Rhythm Clap-Jump',
      te: 'ఇంటి మినీ ఫిట్‌నెస్ సర్క్యూట్ & లయబద్ధమైన గెంతులు',
    },
    whatYouNeed: {
      en: '3 cushions, 1 soft ball, and a 1-minute timer',
      te: '3 దిండ్లు, 1 మెత్తని బంతి మరియు 1 నిమిషం టైమర్',
    },
    howToDoIt: {
      en: 'Set up 4 quick stations (5 jumping jacks → weave around cushions → 5 bounce-and-catches → 10-second one-foot balance). Let your child design round 2 and coach you through it!',
      te: '4 చిన్న స్టేషన్లు ఏర్పాటు చేయండి (5 జంపింగ్ జాక్స్ → దిండ్ల మధ్య జిగ్-జాగ్ నడక → 5 బంతి క్యాచ్‌లు → 10 సెకన్ల ఒంటికాలి సమతుల్యత). రెండో రౌండ్‌ను మీ బిడ్డనే డిజైన్ చేయమనండి.',
    },
    developmentalPurpose: {
      en: 'Expands athletic stamina, motor planning, and multi-step movement agility.',
      te: 'శారీరక దృఢత్వం, కదలికల ప్రణాళిక మరియు వేగవంతమైన సమన్వయాన్ని పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // =========================================================================
  // 6. FINE MOTOR & HAND SKILLS (fine_motor)
  // =========================================================================
  {
    id: 'act-fm-ey-f',
    domainId: 'fine_motor',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['grasp', 'squeeze', 'finger', 'dough', 'strength', 'hold', 'spoon'],
    title: {
      en: 'Atta Dough Squish & Big-Spoon Transfer',
      te: 'గోధుమ పిండి నొక్కడం & స్పూన్‌తో గిన్నె మార్చే ఆట',
    },
    whatYouNeed: {
      en: 'Soft homemade wheat atta dough, 2 steel bowls, large spoon, and puffed rice/large pasta',
      te: 'మెత్తని గోధుమ పిండి ముద్ద, 2 గిన్నెలు, పెద్ద స్పూన్ మరియు మరమరాలు/పెద్ద ముక్కలు',
    },
    howToDoIt: {
      en: 'Let your child poke, squish, flatten, and pinch soft atta dough to wake up finger muscles. Then scoop puffed rice from one bowl into the other using a chunky spoon.',
      te: 'వేళ్ల బలం పెరగడానికి మెత్తని గోధుమ పిండిని నొక్కడం, గుచ్చడం మరియు చిన్న ముద్దలు చేయనివ్వండి. తర్వాత పెద్ద స్పూన్‌తో మరమరాలను ఒక గిన్నె నుండి మరో గిన్నెలో వేయించండి.',
    },
    developmentalPurpose: {
      en: 'Gently builds foundational hand strength, wrist stability, and early scooping control.',
      te: 'ప్రాథమిక చేతి బలం, మణికట్టు స్థిరత్వం మరియు స్పూన్ నియంత్రణను నెమ్మదిగా పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-fm-ey-d',
    domainId: 'fine_motor',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['pinch', 'slot', 'clip', 'button', 'crayon', 'bead'],
    title: {
      en: 'Cardboard Disc Drop & Clothespin Pinch',
      te: 'డబ్బాలో బిళ్లలు వేయడం & క్లిప్ నొక్కే ఆట',
    },
    whatYouNeed: {
      en: 'Empty plastic box with slit in lid, thick cardboard discs/bottle caps, and 4 clothespins',
      te: 'మూతపై చీలిక ఉన్న డబ్బా, పెద్ద మూతలు/అట్ట బిళ్లలు మరియు 4 బట్టల క్లిప్పులు',
    },
    howToDoIt: {
      en: 'Under supervision, pick up cardboard discs one by one with thumb and index finger and post them through the lid slot. Older toddlers can clip clothespins around a paper plate rim like sunshine rays.',
      te: 'మీ పర్యవేక్షణలో బొటనవేలు మరియు చూపుడు వేలితో అట్ట బిళ్లలను ఒక్కొక్కటిగా డబ్బా చీలికలో వేయించండి. 3–5 ఏళ్ల పిల్లలైతే పేపర్ ప్లేట్ అంచున బట్టల క్లిప్పులు పెట్టవచ్చు.',
    },
    developmentalPurpose: {
      en: 'Strengthens pincer grasp, finger precision, and two-hand coordination.',
      te: 'వేళ్ల పట్టు, ఖచ్చితత్వం మరియు రెండు చేతుల సమన్వయాన్ని బలపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-fm-ey-e',
    domainId: 'fine_motor',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['draw', 'trace', 'crayon', 'tear', 'collage', 'shape'],
    title: {
      en: 'Paper-Tear Rainbow Collage & Short-Crayon Art',
      te: 'కాగితపు ముక్కల రంగుల బొమ్మ & చిన్న క్రేయాన్ చిత్రలేఖనం',
    },
    whatYouNeed: {
      en: 'Scrap coloured paper, glue stick, plain paper, and short broken crayons',
      te: 'రంగు కాగితాలు, గ్లూ స్టిక్, తెల్ల కాగితం మరియు చిన్న క్రేయాన్ ముక్కలు',
    },
    howToDoIt: {
      en: 'Tear coloured paper into tiny pieces using both hands and paste them inside a big drawn circle or mango outline. Colour details using short 2-inch crayons, which naturally encourage a mature tripod grip.',
      te: 'రెండు చేతులతో రంగు కాగితాలను చిన్న ముక్కలుగా చింపి పెద్ద బొమ్మ లోపల అంటించమనండి. చిన్న క్రేయాన్ ముక్కలతో రంగులు వేయడం వల్ల సహజంగానే సరైన పెన్సిల్ పట్టు అలవడుతుంది.',
    },
    developmentalPurpose: {
      en: 'Encourages natural tripod pencil grip, bilateral finger control, and pre-writing pride.',
      te: 'సహజమైన పెన్సిల్ పట్టు, రెండు చేతుల సమన్వయం మరియు రాయడానికి సిద్ధతను పెంచుతుంది.',
    },
    duration: { en: '12–15 minutes', te: '12–15 నిమిషాలు' },
  },
  {
    id: 'act-fm-sy-f',
    domainId: 'fine_motor',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['pencil', 'fatigue', 'write', 'grip', 'button', 'zip', 'tired'],
    title: {
      en: 'Vertical Wall Drawing & Coin-Walk Finger Warm-Up',
      te: 'గోడపై బొమ్మ గీయడం & వేళ్ల నడక వ్యాయామం',
    },
    whatYouNeed: {
      en: 'Paper taped at eye level on a wall, crayon/pencil, and 1 large coin or bottle cap',
      te: 'గోడపై అంటించిన కాగితం, పెన్సిల్/క్రేయాన్ మరియు ఒక పెద్ద నాణెం లేదా మూత',
    },
    howToDoIt: {
      en: 'Warm up fingers by "walking" a bottle cap across thumb, index, and middle fingers 5 times. Then draw big loops, waves, and shapes on paper taped to a wall to build effortless wrist positioning.',
      te: 'ముందుగా వేళ్ల మధ్య ఒక మూతను 5 సార్లు నెమ్మదిగా తిప్పి వేళ్లకు వ్యాయామం చేయించండి. తర్వాత గోడపై అంటించిన కాగితంపై పెద్ద వలయాలు మరియు అలలు గీయడం వల్ల మణికట్టు బలం పెరుగుతుంది.',
    },
    developmentalPurpose: {
      en: 'Reduces writing fatigue, strengthens wrist extension, and supports comfortable pencil control.',
      te: 'రాసేటప్పుడు చేతి అలసటను తగ్గించి, మణికట్టు స్థిరత్వం మరియు సౌకర్యవంతమైన పెన్సిల్ పట్టును పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-fm-sy-d',
    domainId: 'fine_motor',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['origami', 'fold', 'dough', 'scissor', 'cut', 'handwriting'],
    title: {
      en: 'Origami Fold & Atta-Dough Sculpting',
      te: 'కాగితపు మడతలు (ఒరిగామి) & పిండి బొమ్మలు',
    },
    whatYouNeed: {
      en: 'Square paper sheets or homemade wheat atta dough + pencil',
      te: 'చదరపు కాగితాలు లేదా గోధుమ పిండి ముద్ద + పెన్సిల్',
    },
    howToDoIt: {
      en: 'Fold a paper boat or aeroplane together, pressing creases sharply with fingertips. Or roll tiny atta-dough beads between thumb and fingers to sculpt letters, animals, or miniature cups.',
      te: 'కాగితంతో పడవ లేదా విమానం తయారు చేస్తూ వేళ్లతో మడతలను గట్టిగా నొక్కండి. లేదా గోధుమ పిండితో చిన్న ఉండలు చేసి అక్షరాలు లేదా జంతువుల బొమ్మలు తయారు చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens intrinsic hand muscles, bilateral precision, and writing endurance.',
      te: 'చేతి వేళ్ల సూక్ష్మ కండరాల బలం, రెండు చేతుల సమన్వయం మరియు రాత ఓర్పును మెరుగుపరుస్తుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-fm-sy-e',
    domainId: 'fine_motor',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['bead', 'knot', 'sketch', 'craft', 'pattern', 'detail'],
    title: {
      en: 'Pattern Bracelet Threading & Mini Knot Challenge',
      te: 'నమూనా పూసల దండ & ముడుల నైపుణ్య ఆట',
    },
    whatYouNeed: {
      en: 'Thick thread/shoelace and pasta tubes, straw pieces, or beads',
      te: 'మందపాటి దారం లేదా షూ లేస్ మరియు స్ట్రా ముక్కలు లేదా పూసలు',
    },
    howToDoIt: {
      en: 'Create a repeating colour pattern bracelet (e.g., red–blue–yellow) and practice tying a neat bow or knot at the ends. Older kids can sketch a detailed comic panel or mini map afterward.',
      te: 'రంగుల క్రమంలో (ఎరుపు-నీలం-పసుపు) పూసలు లేదా స్ట్రా ముక్కలను దారంలో గుచ్చి, చివరన నీట్‌గా ముడి వేయడం సాధన చేయండి.',
    },
    developmentalPurpose: {
      en: 'Polishes fine fingertip dexterity, knot-tying independence, and visual-motor accuracy.',
      te: 'వేళ్ల సూక్ష్మ నైపుణ్యం, ముడి వేసే స్వతంత్రత మరియు కంటి-చేతి ఖచ్చితత్వాన్ని మెరుగుపరుస్తుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },

  // =========================================================================
  // 7. SENSORY RESPONSES (sensory)
  // =========================================================================
  {
    id: 'act-sen-ey-f',
    domainId: 'sensory',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['loud', 'sound', 'touch', 'clothes', 'overwhelm', 'calm', 'pressure'],
    title: {
      en: 'Gentle Blanket Wrap & Warm-Water Sponge Play',
      te: 'మెత్తని దుప్పటి ఒత్తిడి & గోరువెచ్చని స్పాంజ్ ఆట',
    },
    whatYouNeed: {
      en: 'A soft cotton sheet and a shallow bowl of warm water with a clean sponge',
      te: 'మెత్తని కాటన్ దుప్పటి మరియు గోరువెచ్చని నీటి గిన్నె + శుభ్రమైన స్పాంజ్',
    },
    howToDoIt: {
      en: 'Offer a calm, predictable "blanket burrito" hug or gentle firm squeezes along arms and shoulders if your child enjoys deep pressure. For gentle tactile comfort, let them squeeze warm water from a sponge into a cup at their own pace.',
      te: 'మీ బిడ్డకు ఇష్టమైతే మెత్తని కాటన్ దుప్పటితో సున్నితంగా చుట్టి భుజాలు, చేతులపై మృదువైన ఒత్తిడి ఇవ్వండి. గోరువెచ్చని నీటిలో స్పాంజ్ ముంచి కప్పులో పిండే ప్రశాంత ఆటను వారి వేగంతో ఆడనివ్వండి.',
    },
    developmentalPurpose: {
      en: 'Provides soothing body regulation and safe, low-pressure tactile comfort.',
      te: 'శరీరానికి ప్రశాంతతను అందిస్తూ ఒత్తిడి లేని స్పర్శ సౌకర్యాన్ని పెంచుతుంది.',
    },
    duration: { en: '8–10 minutes', te: '8–10 నిమిషాలు' },
  },
  {
    id: 'act-sen-ey-d',
    domainId: 'sensory',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['grain', 'texture', 'scoop', 'touch', 'messy', 'play'],
    title: {
      en: 'No-Pressure Grain Scoop & Hide-the-Toy Bowl',
      te: 'ఒత్తిడి లేని గింజల స్పర్శ & బొమ్మ వెతికే ఆట',
    },
    whatYouNeed: {
      en: 'Wide bowl of dry rice or puffed rice (murmura), spoons, small cup, and 2 plastic toys',
      te: 'వెడల్పాటి గిన్నెలో పొడి బియ్యం లేదా మరమరాలు, స్పూన్లు మరియు 2 చిన్న బొమ్మలు',
    },
    howToDoIt: {
      en: 'Let your child scoop and pour dry grains using spoons first—never forcing direct hand contact if hesitant. Hide 2 bright toys under the grains for them to uncover with a spoon or fingertips.',
      te: 'ముందుగా స్పూన్‌తో మరమరాలను కప్పులో వేయనివ్వండి—చేతితో తాకడానికి సంకోచిస్తే బలవంతం చేయకండి. గింజల కింద దాచిన 2 బొమ్మలను స్పూన్ లేదా వేళ్లతో వెతికి తీయమనండి.',
    },
    developmentalPurpose: {
      en: 'Gradually expands tactile comfort and calm sensory exploration.',
      te: 'స్పర్శ అనుభూతులను క్రమంగా అలవాటు చేసి ప్రశాంతమైన ఇంద్రియ అన్వేషణను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-sen-ey-e',
    domainId: 'sensory',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['sound', 'listen', 'nature', 'explore', 'balance', 'swing'],
    title: {
      en: 'Texture Walk & Quiet-Sound Detective',
      te: 'స్పర్శ నడక & శబ్దాల గుర్తింపు ఆట',
    },
    whatYouNeed: {
      en: '3 safe textures (cotton towel, yoga/floor mat, smooth pillow) + calm balcony/room',
      te: '3 రకాల స్పర్శ వస్తువులు (టవల్, చాప, మెత్తని దిండు)',
    },
    howToDoIt: {
      en: 'Step or tap hands across soft, bumpy, and smooth surfaces while naming each feel ("soft towel, cool floor!"). Pause for 30 seconds to listen for 2 soft everyday sounds (fan hum, birds, clock).',
      te: 'మెత్తని టవల్, చాప మరియు చల్లని నేలపై నడుస్తూ లేదా చేతులతో తాకుతూ వాటి అనుభూతులను చెప్పండి. 30 సెకన్లు నిశ్శబ్దంగా కూర్చుని ఫ్యాన్ లేదా పక్షుల వంటి 2 మృదువైన శబ్దాలను గుర్తించండి.',
    },
    developmentalPurpose: {
      en: 'Builds curious multi-sensory vocabulary and calm listening awareness.',
      te: 'ఇంద్రియ అనుభూతుల పదజాలం మరియు ప్రశాంతంగా వినే అవగాహనను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-sen-sy-f',
    domainId: 'sensory',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['overwhelm', 'noise', 'crowd', 'fidget', 'crash', 'calm', 'heavy'],
    title: {
      en: 'Wall Push-Ups & Heavy-Work Helper Break',
      te: 'గోడ పుష్-అప్స్ & ప్రశాంతమైన శారీరక సహాయ విరామం',
    },
    whatYouNeed: {
      en: 'Clear wall space and a small stack of books or grocery bag',
      te: 'ఖాళీ గోడ స్థలం మరియు కొన్ని పుస్తకాలు లేదా చిన్న సంచి',
    },
    howToDoIt: {
      en: 'Before homework or after a noisy outing, do 10 slow "push the wall down" presses together, then invite your child to carry a small stack of books to another room to give muscles steady grounding feedback.',
      te: 'హోంవర్క్ ముందు లేదా రద్దీ ప్రదేశం నుండి వచ్చాక కలిసి 10 నెమ్మదైన గోడ పుష్-అప్స్ చేయండి. తర్వాత కొన్ని పుస్తకాలను పక్క గదిలోకి మోసుకెళ్లే చిన్న సహాయం చేయమనండి—ఇది శరీరానికి స్థిరత్వాన్ని ఇస్తుంది.',
    },
    developmentalPurpose: {
      en: 'Calms sensory overload and restlessness through grounding proprioceptive input.',
      te: 'కండరాలకు స్థిరమైన పనిని ఇచ్చి ఇంద్రియ అసౌకర్యాన్ని మరియు అశాంతిని తగ్గిస్తుంది.',
    },
    duration: { en: '8 minutes', te: '8 నిమిషాలు' },
  },
  {
    id: 'act-sen-sy-d',
    domainId: 'sensory',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['calm', 'corner', 'senses', 'grounding', 'school', 'routine'],
    title: {
      en: '5-Senses Calm Corner Builder',
      te: '5 ఇంద్రియాల ప్రశాంత మూల తయారీ',
    },
    whatYouNeed: {
      en: 'A soft cushion and 2–3 child-chosen calming items (squeeze ball, sketchbook, headphones)',
      te: 'మెత్తని దిండు మరియు పిల్లలు ఎంచుకున్న 2–3 ప్రశాంత వస్తువులు (స్క్వీజ్ బాల్, డ్రాయింగ్ పుస్తకం)',
    },
    howToDoIt: {
      en: 'Design a cosy home corner together. Practice a calm 5-senses check-in there: name 3 things they can see, 2 textures they feel, and 1 gentle sound they hear whenever the day feels busy.',
      te: 'ఇంట్లో ఒక ప్రశాంతమైన మూలను కలిసి ఏర్పాటు చేయండి. రోజు బిజీగా అనిపించినప్పుడు అక్కడ కూర్చుని కనబడే 3 వస్తువులు, తాకే 2 వస్తువులు మరియు వినబడే 1 ప్రశాంత శబ్దాన్ని గుర్తించండి.',
    },
    developmentalPurpose: {
      en: 'Teaches practical self-regulation strategies for noisy or overwhelming environments.',
      te: 'రద్దీ లేదా శబ్దం ఉన్న సమయాల్లో తమను తాము ప్రశాంతపరుచుకునే పద్ధతులను నేర్పుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-sen-sy-e',
    domainId: 'sensory',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['toolkit', 'aware', 'outdoor', 'stretch', 'focus', 'balance'],
    title: {
      en: 'My "Just-Right" Sensory Menu',
      te: 'నా ప్రశాంతత & శక్తి ఇంద్రియ జాబితా',
    },
    whatYouNeed: {
      en: 'Index card or sheet of paper and markers',
      te: 'ఒక కాగితం మరియు మార్కర్లు',
    },
    howToDoIt: {
      en: 'Make a two-column card together: "When I feel too wiggly" (e.g., 10 jumps, cold water sip, stretch) and "When I feel tired or overloaded" (quiet music, dim light, doodle). Let your child test and pick their favourites.',
      te: 'రెండు భాగాల కార్డు రాయండి: "ఎక్కువ చురుకుగా అనిపించినప్పుడు" (10 గెంతులు, చల్లని నీళ్లు) మరియు "అలసట లేదా శబ్దం ఎక్కువైనప్పుడు" (నిశ్శబ్ద సంగీతం, బొమ్మ గీయడం). తమకు నచ్చినవి ఎంచుకోమనండి.',
    },
    developmentalPurpose: {
      en: 'Builds lifelong body awareness and independent sensory self-advocacy.',
      te: 'శరీర అవసరాలను స్వయంగా గుర్తించి సమతుల్యం చేసుకునే నైపుణ్యాన్ని పెంచుతుంది.',
    },
    duration: { en: '12 minutes', te: '12 నిమిషాలు' },
  },

  // =========================================================================
  // 8. FEEDING & ORAL MOTOR (feeding)
  // =========================================================================
  {
    id: 'act-feed-ey-f',
    domainId: 'feeding',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['chew', 'blow', 'lip', 'cheek', 'drool', 'straw', 'swallow', 'oral'],
    title: {
      en: 'Cotton-Ball Straw Race & Bubble Blowing',
      te: 'దూది ఉండ ఊదే పోటీ & సబ్బు బుడగల ఆట',
    },
    whatYouNeed: {
      en: 'Soap bubbles or a small cotton ball + child-safe straw on a table',
      te: 'సబ్బు బుడగలు లేదా చిన్న దూది ఉండ + సురక్షితమైన స్ట్రా',
    },
    howToDoIt: {
      en: 'Play a cheerful 3-minute game blowing a cotton ball across the table (with or without a straw) or blowing soap bubbles. Follow with funny mirror lip-smacks and puffed-out "fish cheeks."',
      te: 'టేబుల్‌పై చిన్న దూది ఉండను స్ట్రాతో లేదా నోటితో ఊదుతూ 3 నిమిషాలు సరదాగా ఆడండి. తర్వాత అద్దం ముందు బుగ్గలు ఉబ్బించడం వంటి సరదా ముఖ వ్యాయామాలు చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens lips, cheeks, and breath control that support comfortable chewing and drinking.',
      te: 'సులభంగా నమలడం మరియు తాగడానికి సహాయపడే పెదవులు, బుగ్గలు మరియు శ్వాస నియంత్రణను బలపరుస్తుంది.',
    },
    duration: { en: '6–8 minutes', te: '6–8 నిమిషాలు' },
  },
  {
    id: 'act-feed-ey-d',
    domainId: 'feeding',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['picky', 'new', 'texture', 'taste', 'smell', 'refuse', 'plate'],
    title: {
      en: 'No-Pressure "Learning Plate" Food Explorer',
      te: 'ఒత్తిడి లేని "కొత్త రుచి పరిచయ" ప్లేట్ ఆట',
    },
    whatYouNeed: {
      en: 'A divided plate with 2 familiar favourites + 1 pea-sized piece of a new food',
      te: '2 అలవాటైన ఇష్టమైన ఆహారాలు + కొత్త ఆహారం యొక్క చిన్న ముక్క ఉన్న ప్లేట్',
    },
    howToDoIt: {
      en: 'Place a tiny "learning piece" beside favourites with zero pressure to eat it. Cheer for looking, smelling, poking with a fork, or kissing the food—and share calm family bites together.',
      te: 'ఇష్టమైన ఆహారం పక్కన కొత్త ఆహారం యొక్క చిన్న ముక్కను ఉంచి, తినమని ఒత్తిడి చేయకండి. దాన్ని చూడటం, వాసన చూడటం లేదా స్పూన్‌తో తాకడాన్ని కూడా సంతోషంగా ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Lowers mealtime anxiety and gently builds openness to unfamiliar food textures.',
      te: 'భోజన సమయ భయాన్ని తగ్గించి, కొత్త రుచులు మరియు ఆహారాలపై ఆసక్తిని నెమ్మదిగా పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-feed-ey-e',
    domainId: 'feeding',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['spoon', 'pour', 'self', 'fruit', 'independent', 'snack'],
    title: {
      en: 'Little Snack Server & Fruit Smiley Face',
      te: 'చిన్న స్నాక్ సహాయకుడు & పండ్ల నవ్వుల ప్లేట్',
    },
    whatYouNeed: {
      en: 'Sliced banana, soft fruit pieces, or puffed rice + child-safe spoon and small bowl',
      te: 'తరిగిన అరటిపండు, మెత్తని పండ్ల ముక్కలు + చిన్న స్పూన్ మరియు గిన్నె',
    },
    howToDoIt: {
      en: 'Let your child arrange fruit slices into a smiley face on their plate and practice scooping bites independently. Talk playfully about sweet, crunchy, and juicy tastes.',
      te: 'పండ్ల ముక్కలతో ప్లేట్‌లో నవ్వే ముఖం తయారు చేయించి, స్వయంగా స్పూన్‌తో తినేలా ప్రోత్సహించండి. తీపి, కరకరలాడే, మెత్తని రుచుల గురించి సరదాగా మాట్లాడండి.',
    },
    developmentalPurpose: {
      en: 'Encourages proud self-feeding, sensory food curiosity, and joyful mealtimes.',
      te: 'స్వతంత్రంగా తినే ఆత్మవిశ్వాసం, రుచుల పట్ల ఆసక్తి మరియు ఆనందకరమైన భోజన అలవాట్లను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-feed-sy-f',
    domainId: 'feeding',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['picky', 'texture', 'gag', 'refuse', 'limited', 'stress', 'chew'],
    title: {
      en: 'Food Scientist Texture Rating (No-Bite Option)',
      te: 'ఫుడ్ సైంటిస్ట్ రుచి & ఆకృతి పరిశీలన ఆట',
    },
    whatYouNeed: {
      en: '3 small snack samples (2 comfortable foods + 1 new item) and a small notebook',
      te: '3 చిన్న ఆహార ముక్కలు (2 ఇష్టమైనవి + 1 కొత్తది) మరియు నోట్‌బుక్',
    },
    howToDoIt: {
      en: 'Invite your child to rate each item like a scientist on Look, Smell, Crunchiness, and Feel—with zero requirement to swallow the new item. Exploring safely removes pressure and builds curiosity.',
      te: 'ఒక సైంటిస్ట్‌లా ప్రతి ఆహారం రంగు, వాసన, మెత్తదనం లేదా కరకరలాడే గుణాన్ని నోట్‌బుక్‌లో రేటింగ్ ఇవ్వమనండి—కొత్త ఆహారం తప్పకుండా తినాలనే ఒత్తిడి పెట్టకండి.',
    },
    developmentalPurpose: {
      en: 'Reduces sensory food tension and builds respectful curiosity around new foods.',
      te: 'కొత్త ఆహారాల పట్ల ఒత్తిడిని తగ్గించి, సురక్షితంగా వాటిని అర్థం చేసుకునే ఆసక్తిని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-feed-sy-d',
    domainId: 'feeding',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['chef', 'rainbow', 'salad', 'fruit', 'vegetable', 'variety'],
    title: {
      en: 'Junior Chef Rainbow Plate',
      te: 'జూనియర్ చెఫ్ రంగుల ప్లేట్ తయారీ',
    },
    whatYouNeed: {
      en: 'Washed fruits/vegetables (cucumber, carrot, banana, pomegranate) and a bowl/spoon',
      te: 'కడిగిన పండ్లు/కూరగాయలు (దోసకాయ, క్యారెట్, అరటిపండు, దానిమ్మ) మరియు గిన్నె',
    },
    howToDoIt: {
      en: 'Invite your child to wash, mix, and arrange a colourful snack plate for the family. Chat about crunchy, juicy, sweet, and soft textures without pressuring them to finish every bite.',
      te: 'కుటుంబం కోసం రంగుల పండ్లు లేదా సలాడ్ ప్లేట్ తయారు చేయడంలో మీ బిడ్డను భాగస్వామిని చేయండి. పూర్తిగా తినాలని ఒత్తిడి చేయకుండా వివిధ రుచుల గురించి సరదాగా మాట్లాడండి.',
    },
    developmentalPurpose: {
      en: 'Encourages food curiosity, texture familiarity, and positive independent eating.',
      te: 'వివిధ ఆహారాలపై ఆసక్తి, రుచుల పరిచయం మరియు స్వతంత్రంగా తినే అలవాట్లను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-feed-sy-e',
    domainId: 'feeding',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['cook', 'menu', 'balanced', 'snack', 'family', 'grocery'],
    title: {
      en: 'Weekend Balanced Snack Menu Planner',
      te: 'వారాంతపు ఆరోగ్యకర స్నాక్ మెనూ ప్రణాళిక',
    },
    whatYouNeed: {
      en: 'Paper, pen, and simple kitchen ingredients',
      te: 'కాగితం, పెన్ మరియు ఇంటి వంట సామాన్లు',
    },
    howToDoIt: {
      en: 'Let your child plan and co-prepare one simple family snack (e.g., sprouts chaat, fruit curd bowl, or vegetable sandwich) picking one crunchy item, one colourful item, and one energy item.',
      te: 'ఒక కరకరలాడే, ఒక రంగుల పండు/కూరగాయ మరియు ఒక శక్తినిచ్చే పదార్థాన్ని ఎంచుకుని కుటుంబం కోసం చిన్న స్నాక్ (పండ్ల పెరుగు లేదా కూరగాయల శాండ్‌విచ్) కలిసి తయారు చేయండి.',
    },
    developmentalPurpose: {
      en: 'Builds practical nutrition awareness, kitchen pride, and independent healthy eating.',
      te: 'పోషకాహార అవగాహన, వంటగదిలో ఆత్మవిశ్వాసం మరియు ఆరోగ్యకరమైన ఆహార అలవాట్లను పెంచుతుంది.',
    },
    duration: { en: '15–20 minutes', te: '15–20 నిమిషాలు' },
  },

  // =========================================================================
  // 9. BEHAVIOUR & SELF-REGULATION (behaviour)
  // =========================================================================
  {
    id: 'act-beh-ey-f',
    domainId: 'behaviour',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['tantrum', 'meltdown', 'cry', 'transition', 'stop', 'angry', 'soothe'],
    title: {
      en: 'Two-Minute Sandglass & Calm-Hug Reset',
      te: '2 నిమిషాల ముందస్తు సూచన & ప్రశాంత కౌగిలింత',
    },
    whatYouNeed: {
      en: 'A simple phone timer chime (kept out of sight) or a favourite song + soft cushion',
      te: 'చిన్న టైమర్ శబ్దం లేదా ఇష్టమైన పాట + మెత్తని దిండు',
    },
    howToDoIt: {
      en: 'Before ending playtime, give a cheerful 2-minute warning ("One more slide, then shoes on!"). When upset feelings rise, kneel at eye level, offer a calm hug or slow deep breaths together, and wait for calm before talking.',
      te: 'ఆట ముగించే 2 నిమిషాల ముందు సున్నితంగా తెలియజేయండి ("మరో ఒక్క ఆట తర్వాత చెప్పులు వేసుకుందాం!"). కోపం లేదా ఏడుపు వస్తే కంటి ఎత్తులో కూర్చుని ప్రశాంతంగా కౌగిలించుకుని నెమ్మదిగా శ్వాస తీసుకోండి.',
    },
    developmentalPurpose: {
      en: 'Eases tough transitions and teaches that big feelings can settle safely with a calm adult.',
      te: 'పనుల మార్పులను సులభతరం చేసి, పెద్ద భావోద్వేగాలను సురక్షితంగా ప్రశాంతపరచడం నేర్పుతుంది.',
    },
    duration: { en: '5–8 minutes', te: '5–8 నిమిషాలు' },
  },
  {
    id: 'act-beh-ey-d',
    domainId: 'behaviour',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['breath', 'flower', 'candle', 'calm', 'wait', 'patience'],
    title: {
      en: 'Smell the Flower, Blow the Candle',
      te: 'పువ్వు వాసన చూసి, కొవ్వొత్తి ఊదే శ్వాస ఆట',
    },
    whatYouNeed: {
      en: 'Just your hands (or a real flower and a feather/tissue strip)',
      te: 'మీ చేతులు మాత్రమే (లేదా పువ్వు మరియు తేలికపాటి కాగితపు ముక్క)',
    },
    howToDoIt: {
      en: 'Practice during happy moments first: breathe in slowly through the nose ("smell the jasmine flower") and blow out gently through the mouth ("blow the birthday candle") to make a tissue strip flutter.',
      te: 'ప్రశాంతంగా ఉన్నప్పుడే అభ్యాసం చేయండి: ముక్కుతో నెమ్మదిగా గాలి పీల్చి ("మల్లెపువ్వు వాసన చూద్దాం") నోటితో మెల్లగా ఊదండి ("కొవ్వొత్తి ఊదుదాం").',
    },
    developmentalPurpose: {
      en: 'Introduces early calming breath tools and smooth self-regulation habits.',
      te: 'చిన్న వయసులోనే ప్రశాంతపడే శ్వాస పద్ధతి మరియు స్వీయ-నియంత్రణను నేర్పుతుంది.',
    },
    duration: { en: '5–8 minutes', te: '5–8 నిమిషాలు' },
  },
  {
    id: 'act-beh-ey-e',
    domainId: 'behaviour',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['red light', 'stop', 'go', 'control', 'wait', 'game'],
    title: {
      en: 'Red-Light, Green-Light & Turtle-Slow Walk',
      te: 'రెడ్-లైట్, గ్రీన్-లైట్ & తాబేలు నడక ఆట',
    },
    whatYouNeed: {
      en: 'Clear room space (optional red and green paper circles)',
      te: 'గదిలో కొంత ఖాళీ స్థలం (ఎరుపు, ఆకుపచ్చ కాగితాలు)',
    },
    howToDoIt: {
      en: 'Call out "Green—walk!", "Yellow—walk super slow like a turtle!", and "Red—freeze and count to 3!". Let your child take a turn being the traffic caller too.',
      te: '"గ్రీన్—నడవండి!", "యెల్లో—తాబేలులా చాలా నెమ్మదిగా నడవండి!", "రెడ్—ఆగి 3 లెక్కించండి!" అని సరదాగా ఆడండి. తర్వాత మీ బిడ్డను కూడా ట్రాఫిక్ లీడర్‌గా చేయండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens joyful impulse control, listening, and body-speed regulation.',
      te: 'ఆనందకరమైన ఆట ద్వారా ఆవేశ నియంత్రణ, వినడం మరియు శరీర వేగ నియంత్రణను బలపరుస్తుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-beh-sy-f',
    domainId: 'behaviour',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['angry', 'frustrat', 'impulse', 'screen', 'boundary', 'stop', 'argument'],
    title: {
      en: 'Calm-Reset Code Word & Two-Choice Practice',
      te: 'ప్రశాంత విరామ సంకేత పదం & రెండు ఎంపికల అభ్యాసం',
    },
    whatYouNeed: {
      en: 'A 5-minute relaxed family chat and a small card',
      te: '5 నిమిషాల ప్రశాంత సంభాషణ మరియు చిన్న కార్డు',
    },
    howToDoIt: {
      en: 'During a peaceful moment, pick a friendly family code word (like "Time-out turtle") that either of you can say when tempers heat up—meaning a 3-minute calm water/stretch reset before finishing the conversation.',
      te: 'ప్రశాంతంగా ఉన్నప్పుడు ఒక సరదా కుటుంబ సంకేత పదాన్ని ఎంచుకోండి. కోపం లేదా వాదన పెరుగుతున్నప్పుడు ఆ పదం చెబితే ఇద్దరూ 3 నిమిషాలు నీళ్లు తాగి ప్రశాంతపడ్డాకే మళ్లీ మాట్లాడతారు.',
    },
    developmentalPurpose: {
      en: 'Prevents escalation and gives children a dignified, predictable way to cool down.',
      te: 'కోపం పెరగకుండా ఆపి, గౌరవంగా ప్రశాంతపడే సురక్షిత మార్గాన్ని నేర్పుతుంది.',
    },
    duration: { en: '8–10 minutes', te: '8–10 నిమిషాలు' },
  },
  {
    id: 'act-beh-sy-d',
    domainId: 'behaviour',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['traffic', 'pause', 'cool', 'feeling', 'choice', 'impulse'],
    title: {
      en: 'Traffic Light Pause & Cool-Down Menu',
      te: 'ట్రాఫిక్ లైట్ ఆగుదల & ప్రశాంతత జాబితా',
    },
    whatYouNeed: {
      en: 'One sheet of paper and red, yellow, and green crayons or pens',
      te: 'ఒక కాగితం మరియు ఎరుపు, పసుపు, ఆకుపచ్చ రంగు పెన్సిళ్లు',
    },
    howToDoIt: {
      en: 'Draw a Traffic Light together: Red = Stop and take 3 slow breaths, Yellow = Name the feeling and pick a calm option, Green = Try the solution. Write 3 calm choices your child likes (drink water, doodle, stretch).',
      te: 'ట్రాఫిక్ లైట్ గీయండి: ఎరుపు = ఆగి 3 నెమ్మదైన శ్వాసలు, పసుపు = భావాన్ని గుర్తించి ప్రశాంత మార్గాన్ని ఎంచుకోవడం, ఆకుపచ్చ = పరిష్కారం ప్రయత్నించడం. పిల్లలకు నచ్చే 3 ప్రశాంత పనులు రాసుకోమనండి.',
    },
    developmentalPurpose: {
      en: 'Builds impulse control, emotional vocabulary, and independent self-regulation.',
      te: 'ఆవేశ నియంత్రణ, భావాల గుర్తింపు మరియు స్వీయ-నియంత్రణ నైపుణ్యాలను బలపరుస్తుంది.',
    },
    duration: { en: '10–15 minutes', te: '10–15 నిమిషాలు' },
  },
  {
    id: 'act-beh-sy-e',
    domainId: 'behaviour',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['resilien', 'mistake', 'problem', 'goal', 'flexible', 'reflect'],
    title: {
      en: 'Plan-B Detective & Bounce-Back Journal',
      te: 'ప్లాన్-బి డిటెక్టివ్ & ధైర్యపు డైరీ ఆట',
    },
    whatYouNeed: {
      en: 'Notebook and pen',
      te: 'నోట్‌బుక్ మరియు పెన్',
    },
    howToDoIt: {
      en: 'Pick one everyday hiccup (e.g., forgetting a pencil or losing a game) and brainstorm 2 calm "Plan B" responses together. End by noting one small thing your child handled well today.',
      te: 'ఒక చిన్న రోజువారీ అడ్డంకిని (ఆటలో ఓడిపోవడం లేదా పెన్సిల్ మర్చిపోవడం) ఎంచుకుని, దానికి 2 ప్రశాంతమైన "ప్లాన్-బి" పరిష్కారాలు కలిసి ఆలోచించండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens cognitive flexibility, resilience after mistakes, and thoughtful self-reflection.',
      te: 'తప్పుల నుండి నేర్చుకునే ధైర్యం, సరళ ఆలోచన మరియు సమస్య పరిష్కారాన్ని పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },

  // =========================================================================
  // 10. DAILY LIVING & SLEEP ROUTINES (routines)
  // =========================================================================
  {
    id: 'act-rou-ey-f',
    domainId: 'routines',
    ageGroups: ['0_3', '4_5'],
    tier: 'focused_support',
    keywords: ['sleep', 'bedtime', 'wake', 'night', 'cry', 'snore', 'calm', 'wind-down'],
    title: {
      en: 'Calm 3-Step Bedtime Wind-Down Ritual',
      te: 'ప్రశాంతమైన 3 దశల రాత్రి నిద్ర అలవాటు',
    },
    whatYouNeed: {
      en: 'Dim bedroom light, a short picture book, and a soft lullaby or gentle hum',
      te: 'మసక వెలుతురు, చిన్న బొమ్మల పుస్తకం మరియు మృదువైన జోలపాట',
    },
    howToDoIt: {
      en: 'Repeat the exact same calm 15-minute order every night with screens off: warm wipe/pajamas → 1 quiet picture story → cuddle and slow hum. Predictability helps little bodies wind down faster.',
      te: 'ప్రతి రాత్రి స్క్రీన్ ఆపేసి ఒకే క్రమంలో 15 నిమిషాల ప్రశాంత దినచర్య పాటించండి: రాత్రి దుస్తులు → 1 చిన్న కథ → ఆప్యాయమైన కౌగిలింత మరియు మృదువైన జోలపాట.',
    },
    developmentalPurpose: {
      en: 'Builds soothing biological sleep cues and peaceful bedtime transitions.',
      te: 'ప్రశాంతమైన నిద్ర సంకేతాలను ఏర్పరచి రాత్రి నిద్రను సులభతరం చేస్తుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-rou-ey-d',
    domainId: 'routines',
    ageGroups: ['0_3', '4_5'],
    tier: 'developing',
    keywords: ['dress', 'brush', 'toilet', 'potty', 'picture', 'chart', 'shoe'],
    title: {
      en: '3-Picture Bedtime & Dressing Chart',
      te: '3 బొమ్మల నిద్ర & దినచర్య చార్ట్',
    },
    whatYouNeed: {
      en: 'A small sheet of paper and 3 hand-drawn pictures (Brush → Pajamas → Story)',
      te: 'చిన్న కాగితం మరియు చేత్తో గీసిన 3 బొమ్మలు (బ్రష్ → దుస్తులు → కథ)',
    },
    howToDoIt: {
      en: 'Stick the 3-step picture sequence near the bed or bathroom. Let your child point to each step as they finish and celebrate small wins like pulling up pants or placing shoes on the mat.',
      te: '3 దశల బొమ్మల కాగితాన్ని మంచం లేదా బాత్రూమ్ దగ్గర అంటించండి. ప్రతి పని పూర్తయినప్పుడు మీ బిడ్డ ఆ బొమ్మను చూపిస్తూ చిన్న స్వతంత్ర విజయాలను ఆనందించేలా ప్రోత్సహించండి.',
    },
    developmentalPurpose: {
      en: 'Creates predictable self-care routines and proud early independence.',
      te: 'క్రమబద్ధమైన స్వీయ-సంరక్షణ అలవాట్లు మరియు చిన్న వయసులోనే స్వతంత్రతను పెంచుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-rou-ey-e',
    domainId: 'routines',
    ageGroups: ['0_3', '4_5'],
    tier: 'enrichment',
    keywords: ['tidy', 'helper', 'wash', 'shoe', 'chore', 'independent'],
    title: {
      en: 'Two-Minute Tidy-Up Song & Mini Helper Job',
      te: '2 నిమిషాల సర్దుబాటు పాట & చిన్న సహాయక పని',
    },
    whatYouNeed: {
      en: '1 toy basket and a cheerful 2-minute song',
      te: '1 బొమ్మల బుట్ట మరియు సరదా 2 నిమిషాల పాట',
    },
    howToDoIt: {
      en: 'Turn tidying into a cheerful race before the song ends, and give your child one proud daily "helper job" (putting napkins on the table, watering a plant, or lining up family slippers).',
      te: 'పాట ముగిసేలోపు బొమ్మలను బుట్టలో వేసే సరదా పోటీ ఆడండి. టేబుల్‌పై నాప్కిన్లు పెట్టడం లేదా మొక్కకు నీళ్లు పోయడం వంటి ఒక చిన్న రోజువారీ సహాయక బాధ్యతను ఇవ్వండి.',
    },
    developmentalPurpose: {
      en: 'Fosters proud responsibility, routine ownership, and joyful household participation.',
      te: 'బాధ్యతా భావం, దినచర్యపై ఆసక్తి మరియు ఇంటి పనుల్లో ఆనందకర భాగస్వామ్యాన్ని పెంచుతుంది.',
    },
    duration: { en: '8–10 minutes', te: '8–10 నిమిషాలు' },
  },
  {
    id: 'act-rou-sy-f',
    domainId: 'routines',
    ageGroups: ['6_8', '9_12'],
    tier: 'focused_support',
    keywords: ['sleep', 'screen', 'morning', 'rush', 'forget', 'dress', 'snore', 'tired'],
    title: {
      en: 'Launch-Pad Corner & Screen-Off Bedtime Basket',
      te: 'స్కూల్ సిద్ధత మూల & స్క్రీన్-రహిత రాత్రి బుట్ట',
    },
    whatYouNeed: {
      en: 'One designated chair/corner near the door + a family basket for phones/tablets at night',
      te: 'తలుపు దగ్గర ఒక నిర్ణీత స్థలం + రాత్రి ఫోన్లు/టాబ్లెట్లు పెట్టే కుటుంబ బుట్ట',
    },
    howToDoIt: {
      en: 'Place school shoes, bag, and water bottle in the exact same "launch-pad" spot each evening so mornings feel calm. Put all family devices into the basket 45 minutes before bedtime for restful sleep.',
      te: 'ఉదయం హడావిడి తగ్గడానికి స్కూల్ బ్యాగ్, షూస్ మరియు వాటర్ బాటిల్ ప్రతి రాత్రి ఒకే నిర్ణీత స్థలంలో ఉంచండి. ప్రశాంత నిద్ర కోసం నిద్రకు 45 నిమిషాల ముందు అన్ని ఫోన్లను బుట్టలో పెట్టండి.',
    },
    developmentalPurpose: {
      en: 'Reduces morning stress, prevents forgotten items, and protects healthy restorative sleep.',
      te: 'ఉదయం ఒత్తిడిని తగ్గించి, వస్తువులు మర్చిపోకుండా చేసి ఆరోగ్యకరమైన నిద్రను కాపాడుతుంది.',
    },
    duration: { en: '10 minutes', te: '10 నిమిషాలు' },
  },
  {
    id: 'act-rou-sy-d',
    domainId: 'routines',
    ageGroups: ['6_8', '9_12'],
    tier: 'developing',
    keywords: ['checklist', 'evening', 'bag', 'tidy', 'habit', 'wind-down'],
    title: {
      en: 'Evening Checklist & Screen-Free Wind-Down',
      te: 'సాయంత్రం చెక్‌లిస్ట్ & స్క్రీన్-రహిత విశ్రాంతి',
    },
    whatYouNeed: {
      en: 'Notebook or reusable checklist + storybook or quiet music',
      te: 'నోట్‌బుక్ లేదా చెక్‌లిస్ట్ + కథల పుస్తకం లేదా ప్రశాంత సంగీతం',
    },
    howToDoIt: {
      en: 'Co-create a 4-item evening checklist (pack school bag, set uniform, tidy desk, read 10 minutes) with screens switched off 45 minutes before sleep. Let your child tick off each item themselves.',
      te: 'నిద్రకు 45 నిమిషాల ముందు ఫోన్/టీవీ ఆపేసి, 4 అంశాల సాయంత్రం జాబితాను (బ్యాగ్ సర్దడం, యూనిఫాం సిద్ధం చేయడం, డెస్క్ సర్దడం, 10 నిమిషాలు చదవడం) కలిసి తయారు చేసి వారే టిక్ పెట్టనివ్వండి.',
    },
    developmentalPurpose: {
      en: 'Strengthens executive planning, healthy sleep hygiene, and daily responsibility.',
      te: 'ప్రణాళికా నైపుణ్యం, ఆరోగ్యకరమైన నిద్ర అలవాట్లు మరియు రోజువారీ బాధ్యతను పెంచుతుంది.',
    },
    duration: { en: '15 minutes', te: '15 నిమిషాలు' },
  },
  {
    id: 'act-rou-sy-e',
    domainId: 'routines',
    ageGroups: ['6_8', '9_12'],
    tier: 'enrichment',
    keywords: ['time', 'schedule', 'independent', 'chore', 'organize', 'weekly'],
    title: {
      en: 'Beat-the-Clock Routine & Weekly Responsibility Board',
      te: 'సమయపాలన సవాలు & వారపు బాధ్యతల బోర్డు',
    },
    whatYouNeed: {
      en: 'A sheet of paper and coloured pens',
      te: 'ఒక కాగితం మరియు రంగు పెన్నులు',
    },
    howToDoIt: {
      en: 'Invite your child to estimate how many minutes their morning routine takes, time it playfully for fun, and choose 2 weekly family responsibilities they feel proud managing on their own.',
      te: 'ఉదయం సిద్ధం కావడానికి ఎన్ని నిమిషాలు పడుతుందో మీ బిడ్డనే అంచనా వేయమని సరదాగా చూసుకోండి. వారంలో తాము స్వయంగా నిర్వహించే 2 కుటుంబ బాధ్యతలను వారే ఎంచుకోమనండి.',
    },
    developmentalPurpose: {
      en: 'Builds realistic time awareness, self-monitoring, and proud everyday independence.',
      te: 'సమయపాలన, స్వీయ-పర్యవేక్షణ మరియు ఆత్మవిశ్వాసంతో కూడిన స్వతంత్రతను పెంచుతుంది.',
    },
    duration: { en: '12–15 minutes', te: '12–15 నిమిషాలు' },
  },
];
