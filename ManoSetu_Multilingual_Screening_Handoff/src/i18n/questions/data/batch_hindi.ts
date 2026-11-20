import { TranslatedQuestion } from '../types';

export const HINDI_QUESTION_TRANSLATIONS: TranslatedQuestion[] = [
  // 1. INF-SEN-001
  {
    questionId: 'INF-SEN-001',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your baby or toddler react when there is a sudden, loud sound nearby (such as a door slamming, a pressure cooker whistle, or a dropped utensil)?',
    title:
      'जब पास में कोई अचानक, तेज़ आवाज़ होती है (जैसे दरवाज़ा ज़ोर से बंद होना, प्रेशर कुकर की सीटी, या बर्तन गिरना), तो आपका बच्चा या नन्हा मुन्ना कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: सीडीसी एलटीएसएई 2-महीने का मील का पत्थर; एसडब्ल्यूवाईसी 9-महीने की श्रवण जांच।',
    options: [
      {
        value: 'inf-sen-001_a',
        englishLabel: 'A. Startles, blinks, stops moving, or turns toward the sound',
        label: 'A. चौंकता है, पलकें झपकाता है, हिलना रोकता है, या आवाज़ की दिशा में मुड़ता है',
      },
      {
        value: 'inf-sen-001_b',
        englishLabel: 'B. Seems bothered or cries briefly, but calms down with comfort',
        label: 'B. परेशान लगता है या थोड़ी देर रोता है, लेकिन सांत्वना देने पर शांत हो जाता है',
      },
      {
        value: 'inf-sen-001_c',
        englishLabel: 'C. Shows extreme distress, covers ears, or stays upset for a long time',
        label: 'C. अत्यधिक परेशानी दिखाता है, कान ढकता है, या लंबे समय तक परेशान रहता है',
      },
      {
        value: 'inf-sen-001_d',
        englishLabel: 'D. Does not seem to notice or react to loud sounds nearby',
        label: 'D. पास में तेज़ आवाज़ों पर ध्यान नहीं देता या कोई प्रतिक्रिया नहीं करता लगता है',
      },
      {
        value: 'inf-sen-001_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 2. INF-SEN-002
  {
    questionId: 'INF-SEN-002',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when their face or hands are wiped with a damp cloth or during routine daily bathing?',
    title:
      'जब आपके बच्चे का चेहरा या हाथ गीले कपड़े से पोंछे जाते हैं या नियमित दैनिक स्नान के दौरान उनकी क्या प्रतिक्रिया होती है?',
    helperText:
      'संदर्भ: पैरेंट ट्रेनिंग अकादमी C05 (ऑक्यूपेशनल थेरेपी एवं संवेदी प्रसंस्करण)।',
    options: [
      {
        value: 'inf-sen-002_a',
        englishLabel: 'A. Tolerates wiping and bathing with typical or minimal fussing',
        label: 'A. सामान्य या बहुत कम ना-नुकुर के साथ पोंछना और नहाना सहन कर लेता है',
      },
      {
        value: 'inf-sen-002_b',
        englishLabel: 'B. Pulls away or complains briefly, but allows the routine to finish',
        label: 'B. थोड़ा पीछे हटता है या हल्की शिकायत करता है, लेकिन काम पूरा करने देता है',
      },
      {
        value: 'inf-sen-002_c',
        englishLabel: 'C. Cries intensely, fights, or shows severe distress every time water/cloth touches them',
        label: 'C. पानी/कपड़ा छूने पर हर बार बहुत ज़ोर से रोता है, संघर्ष करता है या भारी संकट दिखाता है',
      },
      {
        value: 'inf-sen-002_d',
        englishLabel: 'D. Appears completely unaware or indifferent to water and temperature changes',
        label: 'D. पानी और तापमान के बदलावों के प्रति पूरी तरह अनजान या बेपरवाह दिखता है',
      },
      {
        value: 'inf-sen-002_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 3. INF-SEN-003
  {
    questionId: 'INF-SEN-003',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child respond to bright lights or moving from a dim room into direct sunlight?',
    title:
      'तेज़ रोशनी या किसी मंद रोशनी वाले कमरे से सीधे धूप में जाने पर आपका बच्चा क्या प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: सीडीसी एलटीएसएई दृश्य प्रतिक्रिया मानक; C05 संवेदी मॉड्यूल।',
    options: [
      {
        value: 'inf-sen-003_a',
        englishLabel: 'A. Blinks, squints briefly, or turns away to adjust smoothly',
        label: 'A. थोड़ी देर के लिए पलकें झपकाता है या आँखें सिकोड़ता है और स्वाभाविक रूप से ढल जाता है',
      },
      {
        value: 'inf-sen-003_b',
        englishLabel: 'B. Rubs eyes or complains briefly about the glare before settling',
        label: 'B. आँखें ढकता है या थोड़ी देर के लिए मुंह फेर लेता है लेकिन एक मिनट में सहज हो जाता है',
      },
      {
        value: 'inf-sen-003_c',
        englishLabel: 'C. Shows strong distress, covers eyes, or refuses to open eyes in bright light',
        label: 'C. सामान्य दिन के उजाले में भी अत्यधिक संकट दिखाता है, रोता है या आँखें खोलने से मना करता है',
      },
      {
        value: 'inf-sen-003_d',
        englishLabel: 'D. Stares directly into bright light sources without blinking or adjusting',
        label: 'D. बिना पलक झपकाए या मुंह फेरे सीधे तेज़ रोशनी के स्रोतों को देखता रहता है',
      },
      {
        value: 'inf-sen-003_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 4. INF-SEN-004
  {
    questionId: 'INF-SEN-004',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to being held, cuddled, or picked up by familiar caregivers?',
    title:
      'परिचित देखभालकर्ताओं द्वारा गोद में लिए जाने, गले लगाए जाने या उठाए जाने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: आरबीएसके 0-6 रेड फ्लैग; C01 बाल विकास की बुनियादी बातें।',
    options: [
      {
        value: 'inf-sen-004_a',
        englishLabel: 'A. Relaxes their body, cuddles in, or molds comfortably into your arms',
        label: 'A. अपने शरीर को शिथिल करता है, गोद में सिमटता है और आराम से घुल-मिल जाता है',
      },
      {
        value: 'inf-sen-004_b',
        englishLabel: 'B. Accepts being held, but prefers sitting upright or facing outward',
        label: 'B. गोद में लिया जाना स्वीकार करता है, लेकिन सीधा बैठना या बाहर की ओर देखना पसंद करता है',
      },
      {
        value: 'inf-sen-004_c',
        englishLabel: 'C. Stiffens body, arches back, or pushes away when being held',
        label: 'C. गोद में लेने पर शरीर को अकड़ा लेता है, पीठ को मोड़ता है या दूर धकेलता है',
      },
      {
        value: 'inf-sen-004_d',
        englishLabel: 'D. Feels unusually limp ("floppy") or completely passive when picked up',
        label: 'D. उठाए जाने पर असामान्य रूप से ढीला ("फ्लॉपी") या पूरी तरह से निष्क्रिय महसूस होता है',
      },
      {
        value: 'inf-sen-004_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 5. INF-SEN-005
  {
    questionId: 'INF-SEN-005',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to different clothing textures, tight elastic, or tags on their body?',
    title:
      'विभिन्न प्रकार के कपड़ों के रेशों, टाइट इलास्टिक या शरीर पर चुभने वाले टैग (लेबल) पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: पैरेंट ट्रेनिंग अकादमी C05 (ऑक्यूपेशनल थेरेपी)।',
    options: [
      {
        value: 'inf-sen-005_a',
        englishLabel: 'A. Wears everyday clothes comfortably without showing discomfort',
        label: 'A. बिना किसी असुविधा के रोज़मर्रा के कपड़े आराम से पहनता है',
      },
      {
        value: 'inf-sen-005_b',
        englishLabel: 'B. Shows mild preference for soft fabrics, but tolerates standard clothes',
        label: 'B. मुलायम कपड़ों को प्राथमिकता देता है, लेकिन सामान्य कपड़े भी सहन कर लेता है',
      },
      {
        value: 'inf-sen-005_c',
        englishLabel: 'C. Constantly tugs at clothes, cries, or refuses to wear certain fabrics/tags',
        label: 'C. लगातार कपड़े खींचता है, रोता है, या कुछ खास कपड़ों/टैग्स को पहनने से मना करता है',
      },
      {
        value: 'inf-sen-005_d',
        englishLabel: 'D. Does not notice when clothes are twisted, wet, or uncomfortably tight',
        label: 'D. कपड़े मुड़े होने, गीले होने या अत्यधिक तंग होने पर भी ध्यान नहीं देता',
      },
      {
        value: 'inf-sen-005_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 6. INF-SEN-006
  {
    questionId: 'INF-SEN-006',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to messy textures on their hands (such as semi-solid food, oil massage/abhyanga, mud, or lotion)?',
    title:
      'हाथों पर चिपचिपी या बिखरी चीज़ों (जैसे अर्ध-ठोस भोजन, तेल मालिश/अभ्यंग, मिट्टी, या लोशन) लगने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: C05 ऑक्यूपेशनल थेरेपी; C01 भारतीय सांस्कृतिक अभ्यास (अभ्यंग मालिश)।',
    options: [
      {
        value: 'inf-sen-006_a',
        englishLabel: 'A. Explores or tolerates messy textures on their hands during play or meals',
        label: 'A. खेल या भोजन के दौरान अपने हाथों पर चिपचिपी चीज़ों को आजमाता या सहन कर लेता है',
      },
      {
        value: 'inf-sen-006_b',
        englishLabel: 'B. Hesitates at first, but touches the texture when encouraged',
        label: 'B. पहले हिचकिचाता है, लेकिन प्रोत्साहित करने पर छू लेता है',
      },
      {
        value: 'inf-sen-006_c',
        englishLabel: 'C. Strongly refuses to touch messy textures and demands hands be cleaned immediately',
        label: 'C. चिपचिपी चीज़ों को छूने से सख्त मना करता है और तुरंत हाथ साफ करने की ज़िद करता है',
      },
      {
        value: 'inf-sen-006_d',
        englishLabel: 'D. Constantly seeks out messy substances to rub over face, hands, or arms',
        label: 'D. लगातार चिपचिपे पदार्थों को चेहरे, हाथों या बाजुओं पर मलने की कोशिश करता है',
      },
      {
        value: 'inf-sen-006_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 7. INF-SEN-007
  {
    questionId: 'INF-SEN-007',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to rhythmic movement (such as gentle rocking in arms, a cradle/jhula, or bouncing on a lap)?',
    title:
      'लयबद्ध गति (जैसे गोद में धीरे-धीरे झुलाना, पालना/झूला, या घुटनों पर उछालना) पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: C05 ऑक्यूपेशनल थेरेपी (वेस्टिबुलर संवेदी प्रसंस्करण)।',
    options: [
      {
        value: 'inf-sen-007_a',
        englishLabel: 'A. Calms down or smiles when gently rocked or swung',
        label: 'A. धीरे-धीरे झुलाने पर शांत हो जाता है या मुस्कुराता है',
      },
      {
        value: 'inf-sen-007_b',
        englishLabel: 'B. Shows little interest in movement, but stays calm',
        label: 'B. गति में बहुत कम रुचि दिखाता है, लेकिन शांत रहता है',
      },
      {
        value: 'inf-sen-007_c',
        englishLabel: 'C. Becomes fearful, cries, or shows distress with gentle rocking/swinging',
        label: 'C. हल्के झूले या गति से भी डर जाता है, रोता है या घबराहट दिखाता है',
      },
      {
        value: 'inf-sen-007_d',
        englishLabel: 'D. Seeks intense, fast, or continuous spinning/swinging repeatedly',
        label: 'D. बार-बार बहुत तेज़ या लगातार घूमने/झूलने की तीव्र इच्छा दिखाता है',
      },
      {
        value: 'inf-sen-007_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 8. INF-SEN-008
  {
    questionId: 'INF-SEN-008',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      '`[Age Sensitivity Flag: Observed primarily from 6–35 months]` How does your child explore the physical textures of toys or household objects?',
    title:
      '[आयु संवेदनशीलता: मुख्य रूप से 6–35 महीने में देखा जाता है] आपका बच्चा खिलौनों या घरेलू वस्तुओं की बनावट का कैसे अन्वेषण करता है?',
    helperText:
      'संदर्भ: सीडीसी एलटीएसएई (2022); C05 फाइन-मोटर एवं संवेदी मॉड्यूल।',
    options: [
      {
        value: 'inf-sen-008_a',
        englishLabel: 'A. Touches, turns, looks at, or squeezes objects with curiosity',
        label: 'A. जिज्ञासा से वस्तुओं को छूता है, घुमाता है, देखता है या दबाता है',
      },
      {
        value: 'inf-sen-008_b',
        englishLabel: 'B. Explores items mainly by mouthing them (age-appropriate under 18 months)',
        label: 'B. मुख्य रूप से मुंह में डालकर वस्तुओं को परखता है (18 महीने से कम उम्र में स्वाभाविक)',
      },
      {
        value: 'inf-sen-008_c',
        englishLabel: 'C. Licks, mouths, or chews non-food items constantly beyond 24 months',
        label: 'C. 24 महीने के बाद भी गैर-खाद्य वस्तुओं को लगातार चाटता, चबाता या मुंह में रखता है',
      },
      {
        value: 'inf-sen-008_d',
        englishLabel: 'D. Shows no interest in touching or exploring nearby objects',
        label: 'D. पास रखी वस्तुओं को छूने या उनके अन्वेषण में कोई रुचि नहीं दिखाता',
      },
      {
        value: 'inf-sen-008_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 9. INF-SEN-009
  {
    questionId: 'INF-SEN-009',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when in a busy or moderately noisy home/family environment (such as a family gathering, kitchen preparation, or television playing)?',
    title:
      'व्यस्त या सामान्य शोर वाले पारिवारिक माहौल (जैसे पारिवारिक मिलन, रसोई में काम, या टीवी चलना) में आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: पैरेंट ट्रेनिंग अकादमी C02 एवं C05 (संवेदी नियमन)।',
    options: [
      {
        value: 'inf-sen-009_a',
        englishLabel: 'A. Remains relatively calm and continues resting, playing, or observing',
        label: 'A. अपेक्षाकृत शांत रहता है और खेलना, आराम करना या देखना जारी रखता है',
      },
      {
        value: 'inf-sen-009_b',
        englishLabel: 'B. Becomes slightly restless, but settles when held or spoken to',
        label: 'B. थोड़ा बेचैन होता है, लेकिन गोद में लेने या बात करने पर शांत हो जाता है',
      },
      {
        value: 'inf-sen-009_c',
        englishLabel: 'C. Becomes overwhelmed, cries inconsolably, or tries to escape the room',
        label: 'C. घबरा जाता है, लगातार रोता है या कमरे से बाहर भागने की कोशिश करता है',
      },
      {
        value: 'inf-sen-009_d',
        englishLabel: 'D. Appears completely detached or ignores all activity and noise around them',
        label: 'D. पूरी तरह से अलग-थलग दिखता है या आसपास की सभी गतिविधियों और शोर को अनदेखा करता है',
      },
      {
        value: 'inf-sen-009_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 10. INF-SEN-010
  {
    questionId: 'INF-SEN-010',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to everyday temperature changes during bath time or daily care?',
    title:
      'नहाने या दैनिक देखभाल के दौरान पानी या कमरे के सामान्य तापमान में बदलाव पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संदर्भ: C05 ऑक्यूपेशनल थेरेपी एवं संवेदी विकास।',
    options: [
      {
        value: 'inf-sen-010_a',
        englishLabel: 'A. Responds normally to comfortable room-temperature or warm water',
        label: 'A. सामान्य गुनगुने या सुखद पानी पर सहज प्रतिक्रिया देता है',
      },
      {
        value: 'inf-sen-010_b',
        englishLabel: 'B. Complains briefly if water temperature shifts slightly',
        label: 'B. पानी के तापमान में थोड़ा भी बदलाव होने पर हल्की शिकायत करता है',
      },
      {
        value: 'inf-sen-010_c',
        englishLabel: 'C. Extremely sensitive to mild temperature changes (cries with lukewarm water)',
        label: 'C. हल्के तापमान परिवर्तन के प्रति अत्यधिक संवेदनशील (हल्के गुनगुने पानी पर भी रोने लगता है)',
      },
      {
        value: 'inf-sen-010_d',
        englishLabel: 'D. Seems unbothered by unusually cold or hot water/surfaces',
        label: 'D. असामान्य रूप से ठंडे या गर्म पानी/सतह के प्रति भी बेपरवाह लगता है',
      },
      {
        value: 'inf-sen-010_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 11. INF-COM-001
  {
    questionId: 'INF-COM-001',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      'How does your baby or child make sounds to get your attention or express feelings?',
    title:
      'आपका बच्चा आपका ध्यान खींचने या अपनी भावनाएं व्यक्त करने के लिए किस प्रकार की आवाज़ें निकालता है?',
    helperText:
      'संदर्भ: सीडीसी एलटीएसएई (2022) 2 से 6-महीने के मील के पत्थर; एलईएसटी 0–3।',
    options: [
      {
        value: 'inf-com-001_a',
        englishLabel: 'A. Makes cooing, gurgling, babbling, or spoken word sounds during interaction',
        label: 'A. बातचीत के दौरान कूकना, किलकना, बड़बड़ाना या शब्दों की आवाज़ें निकालता है',
      },
      {
        value: 'inf-com-001_b',
        englishLabel: 'B. Makes sounds mostly when crying or physically uncomfortable',
        label: 'B. केवल रोते समय या शारीरिक परेशानी होने पर ही आवाज़ निकालता है',
      },
      {
        value: 'inf-com-001_c',
        englishLabel: 'C. Makes repetitive throat sounds or squeaks without looking at caregivers',
        label: 'C. देखभालकर्ताओं की ओर देखे बिना बार-बार गले से अजीब आवाज़ें या चीखें निकालता है',
      },
      {
        value: 'inf-com-001_d',
        englishLabel: 'D. Makes very few or no vocal sounds throughout the day',
        label: 'D. पूरे दिन में बहुत कम या बिल्कुल कोई आवाज़ नहीं निकालता',
      },
      {
        value: 'inf-com-001_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 12. INF-COM-002
  {
    questionId: 'INF-COM-002',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      '`[Age Sensitivity Flag: Typically emerges between 6–12 months]` Does your child make two-part babbling sounds (such as "baba," "dada," "mama," or "gaga")?',
    title:
      '[आयु संवेदनशीलता: मुख्य रूप से 6–12 महीने में उभरता है] क्या आपका बच्चा दोहरे अक्षरों की बड़बड़ाहट वाली आवाज़ें (जैसे "बाबा", "दादा", "मामा", या "गागा") निकालता है?',
    helperText:
      'संदर्भ: एलईएसटी 0–3; सीडीसी एलटीएसएई 9-महीने का मील का पत्थर; आरबीएसके रेड फ्लैग।',
    options: [
      {
        value: 'inf-com-002_a',
        englishLabel: 'A. Regularly uses two-part babbling sounds during play or interaction',
        label: 'A. खेल या बातचीत के दौरान नियमित रूप से दोहरे अक्षरों की बड़बड़ाहट का उपयोग करता है',
      },
      {
        value: 'inf-com-002_b',
        englishLabel: 'B. Uses single vowel sounds ("ah," "oh"), but rarely combines consonants and vowels',
        label: 'B. केवल एक स्वर ध्वनि ("आ", "ओ") निकालता है, व्यंजन और स्वर को कम ही जोड़ता है',
      },
      {
        value: 'inf-com-002_c',
        englishLabel: 'C. Stopped making babbling sounds that they used to make',
        label: 'C. पहले बड़बड़ाता था लेकिन अब वह आवाज़ें निकालना बंद कर दिया है',
      },
      {
        value: 'inf-com-002_d',
        englishLabel: 'D. Does not babble or make combined sounds',
        label: 'D. बिल्कुल बड़बड़ाता नहीं है या संयुक्त ध्वनियाँ नहीं निकालता',
      },
      {
        value: 'inf-com-002_e',
        englishLabel: "E. Not sure / Haven't observed - `[Safety Note: Loss of previously acquired vocalizations or speech at any age requires prompt professional review.]`",
        label: 'E. निश्चित नहीं / अवलोकन नहीं किया [सुरक्षा नोट: पहले सीखी गई आवाज़ों या वाणी का रुकना विशेषज्ञ समीक्षा की मांग करता है]',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 13. INF-COM-003
  {
    questionId: 'INF-COM-003',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      '`[Age Sensitivity Flag: Typically emerges between 9–14 months]` How does your child use gestures (such as waving "bye-bye," pointing to an object, or shaking head "no")?',
    title:
      '[आयु संवेदनशीलता: मुख्य रूप से 9–14 महीने में उभरता है] आपका बच्चा इशारों (जैसे हाथ हिलाकर "बाय-बाय" करना, वस्तु की ओर उंगली दिखाना, या "ना" में सिर हिलाना) का उपयोग कैसे करता है?',
    helperText:
      'संदर्भ: सीएसबीएस डीपी इन्फैंट-टॉडलर चेकलिस्ट; एलईएसटी 0–3; सीडीसी एलटीएसएई 12-महीने का मील का पत्थर।',
    options: [
      {
        value: 'inf-com-003_a',
        englishLabel: 'A. Uses simple gestures naturally to communicate needs or greetings',
        label: 'A. अपनी ज़रूरतों या अभिवादन के लिए स्वाभाविक रूप से सरल इशारों का उपयोग करता है',
      },
      {
        value: 'inf-com-003_b',
        englishLabel: 'B. Uses gestures only when prompted or guided by an adult',
        label: 'B. केवल किसी बड़े के कहने या हाथ पकड़कर सिखाने पर ही इशारा करता है',
      },
      {
        value: 'inf-com-003_c',
        englishLabel: "C. Pulls an adult's hand toward an item without making eye contact or gesturing",
        label: 'C. बिना आंख मिलाए या इशारा किए किसी बड़े का हाथ पकड़कर वस्तु की ओर खींचता है',
      },
      {
        value: 'inf-com-003_d',
        englishLabel: 'D. Does not use gestures to communicate',
        label: 'D. बातचीत या अभिव्यक्ति के लिए इशारों का उपयोग नहीं करता',
      },
      {
        value: 'inf-com-003_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 14. LKG-SEN-001
  {
    questionId: 'LKG-SEN-001',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when there is a sudden loud noise nearby (such as a pressure cooker whistle, a blender, or loud crackers)?',
    title:
      'जब पास में कोई अचानक तेज़ आवाज़ होती है (जैसे प्रेशर कुकर की सीटी, मिक्सी, या तेज़ पटाखे), तो आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'अवलोकन करें कि क्या वे सामान्य रूप से चौंकते हैं या लंबे समय तक अत्यधिक परेशान रहते हैं।',
    options: [
      {
        value: 'lkg-sen-001_a',
        englishLabel: 'A. Briefly looks or turns toward the sound and resumes what they were doing',
        label: 'A. संक्षेप में आवाज़ की ओर देखता या मुड़ता है और फिर अपना काम जारी रखता है',
      },
      {
        value: 'lkg-sen-001_b',
        englishLabel: 'B. Covers their ears, winces, or moves away from the sound',
        label: 'B. अपने कान ढकता है, सिकुड़ता है, या आवाज़ से दूर चला जाता है',
      },
      {
        value: 'lkg-sen-001_c',
        englishLabel: 'C. Does not appear to notice or turn toward loud sounds nearby',
        label: 'C. पास में तेज़ आवाज़ों पर ध्यान देता या उनकी ओर मुड़ता हुआ नहीं दिखता',
      },
      {
        value: 'lkg-sen-001_d',
        englishLabel: 'D. Notices the sound and asks what it was, without showing distress',
        label: 'D. आवाज़ पर ध्यान देता है और पूछता है कि वह क्या था, बिना घबराए हुए',
      },
      {
        value: 'lkg-sen-001_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 15. LKG-SEN-002
  {
    questionId: 'LKG-SEN-002',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when wearing clothes with tags, stiff seams, or socks with tight elastic?',
    title:
      'कपड़ों के लेबल (टैग), सख्त सिलाई, या टाइट इलास्टिक वाले मोज़े पहनने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'दैनिक कपड़े पहनने की दिनचर्या में संवेदी आराम का मूल्यांकन।',
    options: [
      {
        value: 'lkg-sen-002_a',
        englishLabel: 'A. Wears most clothes comfortably without complaining about seams or tags',
        label: 'A. सिलाई या टैग की शिकायत किए बिना अधिकांश कपड़े आराम से पहनता है',
      },
      {
        value: 'lkg-sen-002_b',
        englishLabel: 'B. Occasionally mentions a scratchy tag, but wears the clothing once adjusted',
        label: 'B. कभी-कभार चुभने वाले टैग का जिक्र करता है, लेकिन ठीक करने के बाद कपड़ा पहन लेता है',
      },
      {
        value: 'lkg-sen-002_c',
        englishLabel: 'C. Expresses discomfort initially when getting dressed, but settles after a few minutes',
        label: 'C. कपड़े पहनते समय शुरू में असुविधा जताता है, लेकिन कुछ मिनटों में सामान्य हो जाता है',
      },
      {
        value: 'lkg-sen-002_d',
        englishLabel: 'D. Prefers specific soft clothing items, but wears required clothing without distress',
        label: 'D. खास मुलायम कपड़े पसंद करता है, लेकिन आवश्यकता पड़ने पर अन्य कपड़े भी पहन लेता है',
      },
      {
        value: 'lkg-sen-002_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 16. LKG-SEN-003
  {
    questionId: 'LKG-SEN-003',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child respond when their hands get messy with substances like paint, mud, dough (atta), or sticky food?',
    title:
      'हाथों पर पेंट, मिट्टी, गूंथा हुआ आटा या चिपचिपा भोजन लगने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'विभिन्न स्पर्श संबंधी अनुभवों के प्रति संवेदी सहजता का आकलन।',
    options: [
      {
        value: 'lkg-sen-003_a',
        englishLabel: 'A. Touches and plays with messy materials comfortably',
        label: 'A. ऐसी चिपचिपी सामग्री को आराम से छूता है और खेलता है',
      },
      {
        value: 'lkg-sen-003_b',
        englishLabel: 'B. Avoids touching messy materials or insists on wiping/washing hands immediately when dirty',
        label: 'B. चिपचिपी सामग्री छूने से बचता है या हाथ गंदे होने पर तुरंत धोने/पोंछने की ज़िद करता है',
      },
      {
        value: 'lkg-sen-003_c',
        englishLabel: 'C. Actively seeks out sticky or messy textures to rub on their hands or arms',
        label: 'C. जानबूझकर चिपचिपी सामग्री ढूंढकर अपने हाथों या बाजुओं पर मलता है',
      },
      {
        value: 'lkg-sen-003_d',
        englishLabel: 'D. Hesitates at first when hands get messy, but continues playing when encouraged',
        label: 'D. हाथ गंदे होने पर पहले झिझकता है, लेकिन बढ़ावा देने पर खेल जारी रखता है',
      },
      {
        value: 'lkg-sen-003_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 17. LKG-SEN-004
  {
    questionId: 'LKG-SEN-004',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when stepping from a dimly lit room into bright daylight or when bright lights are turned on?',
    title:
      'कम रोशनी वाले कमरे से तेज़ धूप में जाने या अचानक तेज़ बत्ती जलने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'रोशनी में अचानक बदलाव के प्रति दृष्टि संबंधी संवेदी संवेदनशीलता।',
    options: [
      {
        value: 'lkg-sen-004_a',
        englishLabel: 'A. Adjusts to the bright light within a few seconds without distress',
        label: 'A. बिना किसी परेशानी के कुछ ही सेकंड में तेज़ रोशनी में स्वाभाविक रूप से ढल जाता है',
      },
      {
        value: 'lkg-sen-004_b',
        englishLabel: 'B. Squints, shades eyes, or complains that the light hurts even after a few moments',
        label: 'B. आँखें सिकोड़ता है, आँखें ढकता है या कुछ देर बाद भी रोशनी से दर्द की शिकायत करता है',
      },
      {
        value: 'lkg-sen-004_c',
        englishLabel: 'C. Shows no visual adjustment response or discomfort when moving into bright light',
        label: 'C. तेज़ रोशनी में जाने पर पलक झपकाने या दृष्टि समायोजन की कोई प्रतिक्रिया नहीं दिखाता',
      },
      {
        value: 'lkg-sen-004_d',
        englishLabel: 'D. Asks for sunglasses, a cap, or shade when outdoors in bright daylight',
        label: 'D. तेज़ धूप में बाहर जाने पर धूप का चश्मा, टोपी या छाया मांगता है',
      },
      {
        value: 'lkg-sen-004_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 18. LKG-SEN-005
  {
    questionId: 'LKG-SEN-005',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to movement on playground equipment (such as swings or gentle merry-go-rounds)?',
    title:
      'खेल के मैदान के उपकरणों (जैसे झूले या चकरी) पर गति होने पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'शारीरिक गति और संतुलन (वेस्टिबुलर) प्रतिक्रिया का आकलन।',
    options: [
      {
        value: 'lkg-sen-005_a',
        englishLabel: 'A. Enjoys swinging or spinning at a typical playground speed',
        label: 'A. सामान्य गति से झूलने या घूमने का पूरा आनंद लेता है',
      },
      {
        value: 'lkg-sen-005_b',
        englishLabel: 'B. Shows discomfort or dizzy distress with gentle movement or having feet off the ground, even when feeling safe',
        label: 'B. ज़मीन से पैर ऊपर होने या हल्की गति पर भी असहजता या चक्कर जैसा संकट दिखाता है',
      },
      {
        value: 'lkg-sen-005_c',
        englishLabel: 'C. Actively seeks fast spinning or high swinging repeatedly',
        label: 'C. बार-बार बहुत तेज़ घूमने या बहुत ऊंचे झूले की तीव्र मांग करता है',
      },
      {
        value: 'lkg-sen-005_d',
        englishLabel: 'D. Prefers to avoid high equipment due to unfamiliarity or fear of falling, but tolerates gentle low swinging',
        label: 'D. ऊंचाई से डर के कारण ऊंचे झूले से बचता है, लेकिन हल्के नीचे झूले को सहन कर लेता है',
      },
      {
        value: 'lkg-sen-005_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 19. LKG-SEN-006
  {
    questionId: 'LKG-SEN-006',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to everyday physical touch, such as hugs, high-fives, or a pat on the shoulder from family?',
    title:
      'परिवार द्वारा गले लगाने, हाई-फाइव करने या कंधे पर थपकी देने जैसे सामान्य शारीरिक स्पर्श पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'स्पर्श संबंधी संवेदी प्रतिक्रिया और सामाजिक संपर्क का मूल्यांकन।',
    options: [
      {
        value: 'lkg-sen-006_a',
        englishLabel: 'A. Accepts everyday hugs, high-fives, or affectionate touch comfortably',
        label: 'A. सामान्य गले मिलना, ताली देना या स्नेहपूर्ण स्पर्श आराम से स्वीकार करता है',
      },
      {
        value: 'lkg-sen-006_b',
        englishLabel: 'B. Pulls away, flinches, or seems uncomfortable with expected gentle touch',
        label: 'B. हल्के स्पर्श पर भी पीछे हटता है, चौंकता है या असहज महसूस करता है',
      },
      {
        value: 'lkg-sen-006_c',
        englishLabel: 'C. Frequently seeks out firm hugs, leaning heavily against adults, or rough-and-tumble play',
        label: 'C. लगातार कसकर गले लगाने, बड़ों पर पूरा भार डालने या धक्का-मुक्की वाले खेल की तलाश करता है',
      },
      {
        value: 'lkg-sen-006_d',
        englishLabel: 'D. Accepts touch from familiar family members, but hesitates or pulls back with less familiar people',
        label: 'D. परिचित परिजनों का स्पर्श स्वीकार करता है, लेकिन कम परिचित लोगों से पीछे हटता है',
      },
      {
        value: 'lkg-sen-006_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 20. LKG-SEN-007
  {
    questionId: 'LKG-SEN-007',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react to everyday water temperature during handwashing or bathing routines?',
    title:
      'हाथ धोने या नहाने के दौरान पानी के सामान्य तापमान पर आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'तापमान संवेदनशीलता का दैनिक दिनचर्या में अवलोकन।',
    options: [
      {
        value: 'lkg-sen-007_a',
        englishLabel: 'A. Washes hands or bathes comfortably in typical room-temperature or warm water',
        label: 'A. सामान्य गुनगुने या ताज़ा पानी में आराम से हाथ धोता या नहाता है',
      },
      {
        value: 'lkg-sen-007_b',
        englishLabel: 'B. Complains that typical warm or room-temperature water feels “too hot” or “too cold”',
        label: 'B. सामान्य पानी को भी "बहुत गर्म" या "बहुत ठंडा" बताकर शिकायत करता है',
      },
      {
        value: 'lkg-sen-007_c',
        englishLabel: 'C. Seems unbothered by unusually cold or hot water during daily washing',
        label: 'C. धोने के दौरान अत्यधिक ठंडे या गर्म पानी के प्रति भी बेपरवाह लगता है',
      },
      {
        value: 'lkg-sen-007_d',
        englishLabel: 'D. Tests water cautiously with a finger first before washing',
        label: 'D. हाथ धोने से पहले पानी को सावधानी से उंगली डालकर पहले परखता है',
      },
      {
        value: 'lkg-sen-007_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 21. LKG-SEN-008
  {
    questionId: 'LKG-SEN-008',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'Does your child chew or mouth non-food items (such as shirt collars, sleeves, pencils, or plastic toys) during daily activities?',
    title:
      'क्या आपका बच्चा दैनिक गतिविधियों के दौरान गैर-खाद्य वस्तुओं (जैसे कॉलर, आस्तीन, पेंसिल, या प्लास्टिक के खिलौने) को चबाता या मुंह में डालता है?',
    helperText:
      'मुखीय संवेदी आवश्यकता (ओरल सेंसरी सीकिंग) का आकलन।',
    options: [
      {
        value: 'lkg-sen-008_a',
        englishLabel: 'A. Rarely or never chews on non-food items',
        label: 'A. गैर-खाद्य वस्तुओं को कभी या शायद ही कभी चबाता है',
      },
      {
        value: 'lkg-sen-008_b',
        englishLabel: 'B. Chews or nibbles on shirt collars, sleeves, or pencils mainly when concentrating, nervous, or bored',
        label: 'B. मुख्य रूप से ध्यान केंद्रित करते, घबराते या बोर होते समय कॉलर या पेंसिल कुतरता है',
      },
      {
        value: 'lkg-sen-008_c',
        englishLabel: 'C. Frequently puts non-food objects in their mouth throughout the day',
        label: 'C. दिनभर में बार-बार गैर-खाद्य वस्तुओं को मुंह में डालता है',
      },
      {
        value: 'lkg-sen-008_d',
        englishLabel: 'D. Chews on items occasionally, but stops when reminded',
        label: 'D. कभी-कभार मुंह में लेता है, लेकिन याद दिलाने पर तुरंत रोक देता है',
      },
      {
        value: 'lkg-sen-008_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 22. LKG-SEN-009
  {
    questionId: 'LKG-SEN-009',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when in a busy, crowded environment (such as a noisy market, school assembly, or large gathering)?',
    title:
      'भीड़-भाड़ या शोरगुल वाले माहौल (जैसे बाज़ार, स्कूल की प्रार्थना सभा, या बड़ा पारिवारिक उत्सव) में आपका बच्चा कैसी प्रतिक्रिया देता है?',
    helperText:
      'संवेदी अधिभार (सेंसरी ओवरलोड) के प्रति प्रतिक्रिया का मूल्यांकन।',
    options: [
      {
        value: 'lkg-sen-009_a',
        englishLabel: 'A. Remains relatively calm and manages the crowd and environment without distress',
        label: 'A. अपेक्षाकृत शांत रहता है और बिना किसी परेशानी के भीड़ में सहज रहता है',
      },
      {
        value: 'lkg-sen-009_b',
        englishLabel: 'B. Specifically covers ears, complains about the loud noise level, or asks to leave due to sound',
        label: 'B. विशेष रूप से कान ढकता है, तेज़ आवाज़ की शिकायत करता है, या आवाज़ के कारण बाहर जाने को कहता है',
      },
      {
        value: 'lkg-sen-009_c',
        englishLabel: 'C. Becomes overwhelmed primarily due to large groups of unfamiliar people, social interaction, or feeling lost',
        label: 'C. अजनबियों की भीड़, सामाजिक संपर्क या खो जाने के डर से घबरा जाता है',
      },
      {
        value: 'lkg-sen-009_d',
        englishLabel: 'D. Stays close to a parent or holds an adult’s hand for reassurance, but calms down once settled',
        label: 'D. माता-पिता के पास रहता है या हाथ पकड़ता है, लेकिन कुछ देर में शांत हो जाता है',
      },
      {
        value: 'lkg-sen-009_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 23. LKG-SEN-010
  {
    questionId: 'LKG-SEN-010',
    language: 'hi',
    domainId: 'sensory',
    englishTitle:
      'How does your child react specifically when having their hair washed or having water poured over their head?',
    title:
      'सिर धोने या सिर पर पानी डालने पर आपका बच्चा विशेष रूप से कैसी प्रतिक्रिया देता है?',
    helperText:
      'सिर और चेहरे पर पानी आने के प्रति संवेदी सहनशीलता।',
    options: [
      {
        value: 'lkg-sen-010_a',
        englishLabel: 'A. Cooperates or tolerates hair washing with typical minor adjustments (like closing eyes)',
        label: 'A. आँखें बंद करने जैसी सामान्य समझदारी के साथ सिर धोना सहयोग से करा लेता है',
      },
      {
        value: 'lkg-sen-010_b',
        englishLabel: 'B. Shows intense distress, cries, or fights to avoid having water or shampoo touch their face or head',
        label: 'B. चेहरे या सिर पर पानी/शैम्पू लगने से बचने के लिए ज़ोर से रोता है या संघर्ष करता है',
      },
      {
        value: 'lkg-sen-010_c',
        englishLabel: 'C. Does not seem to mind water streaming over their face or head at all',
        label: 'C. सिर या चेहरे पर लगातार पानी बहने पर भी बिल्कुल बेपरवाह रहता है',
      },
      {
        value: 'lkg-sen-010_d',
        englishLabel: 'D. Cooperates comfortably if allowed to hold a dry towel over their face or eyes',
        label: 'D. यदि चेहरे पर सूखा तौलिया रखने दिया जाए तो आराम से सहयोग करता है',
      },
      {
        value: 'lkg-sen-010_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. अवलोकन नहीं किया / निश्चित नहीं',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 24. INF-COM-004
  {
    questionId: 'INF-COM-004',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      '`[Age Sensitivity Flag: Typically emerges between 12–18 months]` How does your child use single words (such as "paani," "milk," "bye," "ball," or family names) in any language spoken at home?',
    title:
      '`[आयु संवेदनशीलता: आमतौर पर 12–18 महीनों के बीच विकसित होती है]` घर पर बोली जाने वाली किसी भी भाषा में आपका बच्चा एक-एक शब्दों (जैसे "पानी", "दूध", "बाय", "बॉल" या परिवार के सदस्यों के नाम) का उपयोग कैसे करता है?',
    helperText:
      'संदर्भ: LEST 0–3; SWYC विकासात्मक मील के पत्थर; C04 वाक् विकास।',
    options: [
      {
        value: 'inf-com-004_a',
        englishLabel: 'A. Spontaneously uses single words to name items or request things',
        label: 'A. वस्तुओं का नाम लेने या चीज़ें मांगने के लिए स्वाभाविक रूप से एक-एक शब्दों का उपयोग करता है',
      },
      {
        value: 'inf-com-004_b',
        englishLabel: 'B. Repeats words after an adult says them, but rarely uses them on their own',
        label: 'B. किसी वयस्क के बोलने पर शब्दों को दोहराता है, लेकिन अपने आप बहुत कम बोलता है',
      },
      {
        value: 'inf-com-004_c',
        englishLabel: 'C. Uses 1 or 2 words occasionally, but relies mostly on crying or pointing',
        label: 'C. कभी-कभार 1 या 2 शब्द बोलता है, लेकिन ज़्यादातर रोने या उंगली दिखाने पर निर्भर रहता है',
      },
      {
        value: 'inf-com-004_d',
        englishLabel: 'D. Does not use any clear single words yet',
        label: 'D. अभी तक कोई स्पष्ट शब्द नहीं बोलता है',
      },
      {
        value: 'inf-com-004_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 25. INF-COM-005
  {
    questionId: 'INF-COM-005',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      '`[Age Sensitivity Flag: Typically emerges between 18–24 months]` How does your child combine words together (such as "more milk," "papa go," "give ball")?',
    title:
      '`[आयु संवेदनशीलता: आमतौर पर 18–24 महीनों के बीच विकसित होती है]` आपका बच्चा शब्दों को एक साथ कैसे जोड़ता है (जैसे "और दूध", "पापा जाओ", "गेंद दो")?',
    helperText:
      'संदर्भ: CDC LTSAE 24-माह; LEST 0–3; C04 वाणी और संवाद।',
    options: [
      {
        value: 'inf-com-005_a',
        englishLabel: 'A. Spontaneously combines 2 or more words to form meaningful phrases',
        label: 'A. अर्थपूर्ण वाक्य या वाक्यांश बनाने के लिए स्वाभाविक रूप से 2 या अधिक शब्दों को जोड़ता है',
      },
      {
        value: 'inf-com-005_b',
        englishLabel: 'B. Uses single words only, without putting two words together',
        label: 'B. केवल एक-एक शब्द बोलता है, दो शब्दों को आपस में नहीं जोड़ता',
      },
      {
        value: 'inf-com-005_c',
        englishLabel: 'C. Repeats full lines from songs, TV, or adult speech without using them to talk to you (scripting/echolalia)',
        label: 'C. गानों, टीवी या वयस्कों की बातों को बिना बातचीत के संदर्भ के हूबहू दोहराता है (इकोलेलिया / स्क्रिप्टिंग)',
      },
      {
        value: 'inf-com-005_d',
        englishLabel: 'D. Does not use words or phrases',
        label: 'D. शब्दों या वाक्यांशों का उपयोग नहीं करता है',
      },
      {
        value: 'inf-com-005_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 26. INF-COM-006
  {
    questionId: 'INF-COM-006',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      '`[Age Sensitivity Flag: Typically emerges between 24–35 months]` When your child wants to tell you something that happened or ask for something, how complete are their spoken thoughts?',
    title:
      '`[आयु संवेदनशीलता: आमतौर पर 24–35 महीनों के बीच विकसित होती है]` जब आपका बच्चा बीती हुई किसी बात को बताना चाहता है या कुछ मांगना चाहता है, तो उसके बोले गए विचार कितने पूरे होते हैं?',
    helperText:
      'संदर्भ: निमहंस (NIMHANS) विकासात्मक चेकलिस्ट (3–4 वर्ष); LEST 3–6; CDC LTSAE 30-माह।',
    options: [
      {
        value: 'inf-com-006_a',
        englishLabel: 'A. Uses short sentences of 3 or more words (e.g., "I want toy")',
        label: 'A. 3 या अधिक शब्दों के छोटे वाक्यों का उपयोग करता है (जैसे, "मुझे खिलौना चाहिए")',
      },
      {
        value: 'inf-com-006_b',
        englishLabel: 'B. Speaks in 1–2 word combinations supplemented by gestures',
        label: 'B. 1–2 शब्दों के संयोजन और इशारों की मदद से अपनी बात कहता है',
      },
      {
        value: 'inf-com-006_c',
        englishLabel: 'C. Relies entirely on non-verbal signals or hand-pulling',
        label: 'C. पूरी तरह से गैर-मौखिक संकेतों या हाथ खींचने पर निर्भर रहता है',
      },
      {
        value: 'inf-com-006_d',
        englishLabel: 'D. Does not attempt to communicate past events or requests verbally',
        label: 'D. बीती घटनाओं या मांगों को बोलकर बताने का प्रयास नहीं करता',
      },
      {
        value: 'inf-com-006_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 27. INF-COM-007
  {
    questionId: 'INF-COM-007',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      'In homes where more than one language is spoken (such as Hindi, English, regional languages), how does your child communicate across languages?',
    title:
      'जिन घरों में एक से अधिक भाषाएँ बोली जाती हैं (जैसे हिंदी, अंग्रेज़ी, क्षेत्रीय भाषाएँ), वहाँ आपका बच्चा विभिन्न भाषाओं में संवाद कैसे करता है?',
    helperText:
      'संदर्भ: पैरेंट ट्रेनिंग अकादमी C04 (मॉड्यूल 5: बहुभाषी विकास)।',
    options: [
      {
        value: 'inf-com-007_a',
        englishLabel: 'A. Communicates thoughts comfortably across home languages (mixing words like "paani give" is typical and healthy)',
        label: 'A. घर की भाषाओं में सहजता से अपनी बात कहता है (शब्दों को मिलाना जैसे "पानी give" सामान्य और स्वस्थ विकास है)',
      },
      {
        value: 'inf-com-007_b',
        englishLabel: 'B. Communicates primarily in one home language, but understands words in others',
        label: 'B. मुख्य रूप से घर की एक भाषा में बात करता है, लेकिन दूसरी भाषाओं के शब्दों को भी समझता है',
      },
      {
        value: 'inf-com-007_c',
        englishLabel: 'C. Shows difficulty communicating basic needs in any language spoken at home',
        label: 'C. घर पर बोली जाने वाली किसी भी भाषा में बुनियादी ज़रूरतों को व्यक्त करने में कठिनाई होती है',
      },
      {
        value: 'inf-com-007_d',
        englishLabel: 'D. Child is not yet speaking words in any language',
        label: 'D. बच्चा अभी तक किसी भी भाषा में शब्द नहीं बोल रहा है',
      },
      {
        value: 'inf-com-007_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 28. INF-COM-008
  {
    questionId: 'INF-COM-008',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      "How clearly do familiar caregivers understand your child's vocal sounds, words, or speech attempts?",
    title:
      'परिचित देखभालकर्ता (माता-पिता/परिवार) आपके बच्चे की आवाज़ों, शब्दों या बोलने के प्रयासों को कितना स्पष्ट समझ पाते हैं?',
    helperText:
      'संदर्भ: LEST 0–3; प्रारंभिक पहचान रेड फ्लैग गाइड।',
    options: [
      {
        value: 'inf-com-008_a',
        englishLabel: 'A. Caregivers understand most of what the child is trying to communicate',
        label: 'A. देखभालकर्ता अधिकांश बातें समझ जाते हैं जो बच्चा कहने की कोशिश कर रहा होता है',
      },
      {
        value: 'inf-com-008_b',
        englishLabel: 'B. Caregivers understand about half of the child\'s speech attempts',
        label: 'B. देखभालकर्ता बच्चे के बोलने के लगभग आधे प्रयासों को ही समझ पाते हैं',
      },
      {
        value: 'inf-com-008_c',
        englishLabel: 'C. Speech attempts are very difficult for even immediate family members to understand',
        label: 'C. परिवार के करीबी सदस्यों के लिए भी बच्चे की बोली समझना बहुत कठिन होता है',
      },
      {
        value: 'inf-com-008_d',
        englishLabel: 'D. Child makes no speech or word attempts',
        label: 'D. बच्चा बोलने या शब्द निकालने का कोई प्रयास नहीं करता',
      },
      {
        value: 'inf-com-008_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 29. INF-COM-009
  {
    questionId: 'INF-COM-009',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      'How does your child take turn-taking vocal turns (back-and-forth sounds, babbling, or talking) when you talk to them?',
    title:
      'जब आप अपने बच्चे से बात करते हैं, तो क्या वह बारी-बारी से आवाज़ें निकालकर या बोलकर (आपस में संवाद की तरह) जवाब देता है?',
    helperText:
      'संदर्भ: CSBS DP इन्फेंट-टॉडलर चेकलिस्ट; CDC LTSAE 4 से 12-माह।',
    options: [
      {
        value: 'inf-com-009_a',
        englishLabel: 'A. Responds back with sounds or words when an adult talks, creating a back-and-forth conversation',
        label: 'A. जब वयस्क बात करते हैं तो आवाज़ों या शब्दों से जवाब देता है, जिससे परस्पर संवाद बनता है',
      },
      {
        value: 'inf-com-009_b',
        englishLabel: 'B. Makes sounds, but does not time them to respond to the adult',
        label: 'B. आवाज़ें निकालता है, लेकिन वयस्क की बात के जवाब में समय पर नहीं',
      },
      {
        value: 'inf-com-009_c',
        englishLabel: 'C. Repeats the exact sound/word the adult just said without conversational turn-taking',
        label: 'C. बातचीत की बारी लिए बिना वयस्क द्वारा कहे गए शब्द/आवाज़ को ही दोहरा देता है',
      },
      {
        value: 'inf-com-009_d',
        englishLabel: 'D. Does not respond or vocalize during face-to-face interaction',
        label: 'D. आमने-सामने बातचीत के दौरान कोई प्रतिक्रिया या आवाज़ नहीं निकालता',
      },
      {
        value: 'inf-com-009_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 30. INF-COM-010
  {
    questionId: 'INF-COM-010',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      'How does your child express a choice or preference (such as between two snacks or two toys)?',
    title:
      'आपका बच्चा अपनी पसंद या चुनाव कैसे व्यक्त करता है (जैसे दो नाश्तों या दो खिलौनों के बीच)?',
    helperText:
      'संदर्भ: C01 बाल विकास की मूल बातें; CDC LTSAE 15 से 24-माह।',
    options: [
      {
        value: 'inf-com-010_a',
        englishLabel: 'A. Indicates choice by naming, pointing, or reaching specifically toward the desired item',
        label: 'A. मनपसंद चीज़ का नाम लेकर, उंगली दिखाकर या उसकी ओर हाथ बढ़ाकर स्पष्ट चुनाव दर्शाता है',
      },
      {
        value: 'inf-com-010_b',
        englishLabel: 'B. Reaches generally toward the area without specifying which item',
        label: 'B. चीज़ों की दिशा में सामान्य रूप से हाथ बढ़ाता है लेकिन किसी खास चीज़ को स्पष्ट नहीं करता',
      },
      {
        value: 'inf-com-010_c',
        englishLabel: 'C. Whines or gets frustrated without signaling a clear choice',
        label: 'C. स्पष्ट चुनाव बताए बिना चिड़चिड़ाता है या हताश हो जाता है',
      },
      {
        value: 'inf-com-010_d',
        englishLabel: 'D. Shows no preference or choice-making behavior',
        label: 'D. कोई पसंद या चुनाव करने का व्यवहार नहीं दिखाता',
      },
      {
        value: 'inf-com-010_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. निश्चित नहीं / अभी तक अवलोकन नहीं किया',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },
];
