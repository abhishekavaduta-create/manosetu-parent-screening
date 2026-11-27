import { TranslatedQuestion } from '../types';

export const SAFETY_QUESTION_TRANSLATIONS: TranslatedQuestion[] = [
  // 1. Hindi (hi)
  {
    questionId: 'safety_skill_loss',
    language: 'hi',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'क्या आपके चैंपियन ने कोई ऐसा कौशल खो दिया है जिसका वे पहले नियमित रूप से उपयोग करते थे, जैसे कि शब्द, इशारे, शारीरिक गति, खेल, या सामाजिक संपर्क?',
    helperText:
      'विचार करें कि क्या आपका चैंपियन अतीत में लगातार कुछ ऐसा करता था (जैसे कई शब्द बोलना, उंगली से इशारा करना, चलना, या खेलों में भाग लेना) जो वे अब नहीं करते हैं।',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'नहीं, कौशल लगातार बढ़ रहे हैं या स्थिर हैं',
        subLabel: 'पिछले कौशलों का उपयोग जारी है और समय के साथ नए कौशल सीख रहे हैं',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'निश्चित नहीं / हो सकता है कुछ समय के लिए रुका हो',
        subLabel: 'कुछ कौशल हाल ही में कम दिख रहे हैं, या पक्का नहीं कि वे पूरी तरह स्थापित थे',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'हाँ, पहले से स्थापित किसी कौशल में कमी या ठहराव देखा गया है',
        subLabel: 'पहले नियमित रूप से बोलते थे, इशारा करते थे, चलते थे, या खेलते थे जो अब नहीं करते',
      },
    ],
    conditionalFollowUp: {
      title: 'आपने किस क्षेत्र में कौशल का बदलाव या कमी देखी?',
      helperText: 'उन सभी क्षेत्रों का चयन करें जहाँ कौशल पहले देखा गया था और अब कम या बंद हो गया है।',
      options: [
        {
          value: 'words_speech',
          englishLabel: 'Words, spoken sounds, or naming objects',
          label: 'शब्द, बोली जाने वाली ध्वनियाँ, या वस्तुओं के नाम बताना',
        },
        {
          value: 'gestures_pointing',
          englishLabel: 'Gestures (such as pointing, waving, or showing)',
          label: 'इशारे (जैसे उंगली दिखाना, हाथ हिलाना, या वस्तुएं दिखाना)',
        },
        {
          value: 'social_connection',
          englishLabel: 'Eye contact, smiling, or responding to name',
          label: 'आंखों का संपर्क, मुस्कुराना, या नाम पुकारने पर ध्यान देना',
        },
        {
          value: 'play_skills',
          englishLabel: 'Pretend play, toy exploration, or interactive games',
          label: 'काल्पनिक खेल, खिलौनों से खेलना, या सहभागिता वाले खेल',
        },
        {
          value: 'movement_balance',
          englishLabel: 'Walking, balance, climbing, or physical coordination',
          label: 'चलना, संतुलन, सीढ़ियाँ चढ़ना, या शारीरिक समन्वय',
        },
        {
          value: 'hand_use',
          englishLabel: 'Using fingers to grasp, hold utensils, or manipulate objects',
          label: 'उंगलियों से पकड़ना, चम्मच पकड़ना, या छोटी वस्तुएं संभालना',
        },
      ],
    },
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 2. Urdu (ur)
  {
    questionId: 'safety_skill_loss',
    language: 'ur',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'کیا آپ کے چیمپئن نے کوئی ایسی مہارت کھو دی ہے جس کا وہ پہلے باقاعدگی سے استعمال کرتے تھے، جیسے الفاظ، اشارے، حرکت، کھیل یا سماجی رابطہ؟',
    helperText:
      'غور کریں کہ کیا آپ کا چیمپئن ماضی میں مستقل طور پر کچھ ایسا کرتا تھا (جیسے متعدد الفاظ بولنا، اشارہ کرنا، چلنا، یا کھیلوں میں حصہ لینا) جو وہ اب نہیں کرتا۔',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'نہیں، مہارتیں مسلسل بڑھ رہی ہیں یا مستحکم ہیں',
        subLabel: 'پچھلی مہارتوں کا استعمال جاری ہے اور وقت کے ساتھ نئی مہارتیں سیکھ رہے ہیں',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'یقین نہیں / شاید کچھ عرصے کے لیے رک گیا ہو',
        subLabel: 'کچھ مہارتیں حال ہی میں کم نظر آ رہی ہیں، یا یقین نہیں کہ وہ مکمل طور پر قائم تھیں',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'ہاں، پہلے سے قائم کسی مہارت میں کمی یا رکاوٹ دیکھی گئی ہے',
        subLabel: 'پہلے باقاعدگی سے بولتے تھے، اشارہ کرتے تھے، چلتے تھے یا کھیلتے تھے جو اب نہیں کرتے',
      },
    ],
    conditionalFollowUp: {
      title: 'آپ نے کس شعبے میں مہارت کی تبدیلی یا کمی دیکھی؟',
      helperText: 'ان تمام شعبوں کا انتخاب کریں جہاں مہارت پہلے استعمال ہوتی تھی اور اب کم یا بند ہو گئی ہے۔',
      options: [
        {
          value: 'words_speech',
          englishLabel: 'Words, spoken sounds, or naming objects',
          label: 'الفاظ، بولی جانے والی آوازیں، یا اشیاء کے نام لینا',
        },
        {
          value: 'gestures_pointing',
          englishLabel: 'Gestures (such as pointing, waving, or showing)',
          label: 'اشارے (جیسے انگلی اٹھانا، ہاتھ ہلانا، یا اشیاء دکھانا)',
        },
        {
          value: 'social_connection',
          englishLabel: 'Eye contact, smiling, or responding to name',
          label: 'آنکھوں کا رابطہ، مسکرانا، یا نام پکارنے پر متوجہ ہونا',
        },
        {
          value: 'play_skills',
          englishLabel: 'Pretend play, toy exploration, or interactive games',
          label: 'خیالی کھیل، کھلونوں سے کھیلنا، یا باہمی کھیل',
        },
        {
          value: 'movement_balance',
          englishLabel: 'Walking, balance, climbing, or physical coordination',
          label: 'چلنا، توازن، سیڑھیاں چڑھنا، یا جسمانی ہم آہنگی',
        },
        {
          value: 'hand_use',
          englishLabel: 'Using fingers to grasp, hold utensils, or manipulate objects',
          label: 'انگلیوں سے پکڑنا، چمچ استعمال کرنا، یا چھوٹی اشیاء سنبھالنا',
        },
      ],
    },
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 3. Telugu (te)
  {
    questionId: 'safety_skill_loss',
    language: 'te',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'మీ ఛాంపియన్ గతంలో క్రమం తప్పకుండా ఉపయోగించిన ఏదైనా నైపుణ్యాన్ని (ఉదాహరణకు పదాలు, సైగలు, నడక, ఆటలు లేదా సామాజిక సంభాషణ) కోల్పోయారా?',
    helperText:
      'మీ ఛాంపియన్ గతంలో స్థిరంగా చేసిన పనులను (పదాలు పలకడం, వేలితో చూపించడం, నడవడం లేదా ఆటల్లో పాల్గొనడం వంటివి) ప్రస్తుతం చేయడం మానేశారా అని గమనించండి.',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'లేదు, నైపుణ్యాలు స్థిరంగా పెరుగుతున్నాయి లేదా కొనసాగుతున్నాయి',
        subLabel: 'గత నైపుణ్యాలు ఉపయోగిస్తూనే కాలక్రమేణా కొత్తవి నేర్చుకుంటున్నారు',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'ఖచ్చితంగా తెలియదు / కాసేపు ఆగిపోయి ఉండవచ్చు',
        subLabel: 'కొన్ని నైపుణ్యాలు ఇటీవల తక్కువగా కనిపిస్తున్నాయి, లేదా పూర్తిగా అలవడ్డాయో లేదో సందేహం',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'అవును, గతంలో ఉన్న నైపుణ్యం తగ్గడం లేదా ఆగిపోవడం గమనించాము',
        subLabel: 'గతంలో క్రమంగా మాట్లాడటం, చూపించడం లేదా ఆడటం చేసేవారు, ఇప్పుడు చేయడం లేదు',
      },
    ],
    conditionalFollowUp: {
      title: 'ఏ విభాగంలో నైపుణ్యం తగ్గడం లేదా మార్పును గమనించారు?',
      helperText: 'గతంలో స్థిరంగా కనిపించి ఇప్పుడు తగ్గిన లేదా ఆగిపోయిన అన్ని విభాగాలను ఎంచుకోండి.',
      options: [
        {
          value: 'words_speech',
          englishLabel: 'Words, spoken sounds, or naming objects',
          label: 'పదాలు, మాట్లాడే శబ్దాలు లేదా వస్తువుల పేర్లు చెప్పడం',
        },
        {
          value: 'gestures_pointing',
          englishLabel: 'Gestures (such as pointing, waving, or showing)',
          label: 'సైగలు (వేలితో చూపించడం, బై చెప్పడం లేదా వస్తువులు చూపించడం)',
        },
        {
          value: 'social_connection',
          englishLabel: 'Eye contact, smiling, or responding to name',
          label: 'కంటి చూపు కలపడం, నవ్వడం లేదా పేరు పిలిచినప్పుడు స్పందించడం',
        },
        {
          value: 'play_skills',
          englishLabel: 'Pretend play, toy exploration, or interactive games',
          label: 'ఊహాత్మక ఆటలు, బొమ్మలతో ఆడటం లేదా కలిసి ఆడే ఆటలు',
        },
        {
          value: 'movement_balance',
          englishLabel: 'Walking, balance, climbing, or physical coordination',
          label: 'నడక, సమతుల్యత, మెట్లు ఎక్కడం లేదా శారీరక సమన్వయం',
        },
        {
          value: 'hand_use',
          englishLabel: 'Using fingers to grasp, hold utensils, or manipulate objects',
          label: 'వేళ్లతో పట్టుకోవడం, స్పూన్ ఉపయోగించడం లేదా చిన్న వస్తువులు పట్టుకోవడం',
        },
      ],
    },
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 4. Tamil (ta)
  {
    questionId: 'safety_skill_loss',
    language: 'ta',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'உங்கள் சாம்பியன் முன்பு வழக்கமாகப் பயன்படுத்திய வார்த்தைகள், சைகைகள், அசைவுகள், விளையாட்டு அல்லது சமூக தொடர்பு போன்ற ஏதேனும் ஒரு திறனை இழந்துவிட்டாரா?',
    helperText:
      'உங்கள் சாம்பியன் கடந்த காலத்தில் தொடர்ந்து செய்த சில செயல்களை (வார்த்தைகள் பேசுதல், விரல் காட்டுதல், நடப்பது அல்லது விளையாடுவது) இப்போது செய்வதை நிறுத்திவிட்டாரா என்று கவனியுங்கள்.',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'இல்லை, திறன்கள் சீராக வளர்ந்து வருகின்றன அல்லது நிலையாக உள்ளன',
        subLabel: 'முந்தைய திறன்களை தொடர்ந்து பயன்படுத்துவதோடு புதியவற்றையும் கற்றுக்கொள்கிறார்',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'உறுதியாகத் தெரியவில்லை / சற்று இடைநிறுத்தப்பட்டிருக்கலாம்',
        subLabel: 'சில திறன்கள் சமீபத்தில் குறைவாகத் தெரிகின்றன, அல்லது முழுமையாக அமைந்திருந்ததா என்பதில் சந்தேகம்',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'ஆம், முன்பு இருந்த ஒரு திறன் குறைந்தது அல்லது நின்றுவிட்டதை கவனித்தேன்',
        subLabel: 'முன்பு வழக்கமாகப் பேசியது, காட்டியது அல்லது விளையாடியது போல இப்போது செய்வதில்லை',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 5. Kannada (kn)
  {
    questionId: 'safety_skill_loss',
    language: 'kn',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'ನಿಮ್ಮ ಚಾಂಪಿಯನ್ ಈ ಹಿಂದೆ ನಿಯಮಿತವಾಗಿ ಬಳಸುತ್ತಿದ್ದ ಮಾತು, ಸನ್ನೆಗಳು, ಚಲನೆ, ಆಟ ಅಥವಾ ಸಾಮಾಜಿಕ ಸಂವಹನದಂತಹ ಯಾವುದೇ ಕೌಶಲ್ಯವನ್ನು ಕಳೆದುಕೊಂಡಿದ್ದಾರೆಯೇ?',
    helperText:
      'ನಿಮ್ಮ ಚಾಂಪಿಯನ್ ಈ ಹಿಂದೆ ಸತತವಾಗಿ ಮಾಡುತ್ತಿದ್ದ ಕೆಲಸಗಳನ್ನು (ಹಲವು ಪದಗಳನ್ನು ಬಳಸುವುದು, ಬೆರಳು ತೋರಿಸುವುದು, ನಡೆಯುವುದು ಅಥವಾ ಆಟವಾಡುವುದು) ಈಗ ಮಾಡುವುದನ್ನು ನಿಲ್ಲಿಸಿದ್ದಾರೆಯೇ ಎಂದು ಯೋಚಿಸಿ.',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'ಇಲ್ಲ, ಕೌಶಲ್ಯಗಳು ನಿರಂತರವಾಗಿ ಬೆಳೆಯುತ್ತಿವೆ ಅಥವಾ ಸ್ಥಿರವಾಗಿವೆ',
        subLabel: 'ಹಳೆಯ ಕೌಶಲ್ಯಗಳನ್ನು ಬಳಸುತ್ತಲೇ ಸಮಯದೊಂದಿಗೆ ಹೊಸದನ್ನು ಕಲಿಯುತ್ತಿದ್ದಾರೆ',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'ಖಚಿತವಿಲ್ಲ / ಸ್ವಲ್ಪ ಸಮಯ ನಿಂತಿರಬಹುದು',
        subLabel: 'ಕೆಲವು ಕೌಶಲ್ಯಗಳು ಇತ್ತೀಚೆಗೆ ಕಡಿಮೆಯಾಗಿ ಕಾಣುತ್ತಿವೆ, ಅಥವಾ ಸಂಪೂರ್ಣವಾಗಿ ಬಂದಿತ್ತೇ ಎಂಬ ಸಂಶಯವಿದೆ',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'ಹೌದು, ಈ ಹಿಂದೆ ಇದ್ದ ಕೌಶಲ್ಯದಲ್ಲಿ ಇಳಿಕೆ ಅಥವಾ ನಷ್ಟವನ್ನು ಗಮನಿಸಿದ್ದೇವೆ',
        subLabel: 'ಹಿಂದೆ ನಿಯಮಿತವಾಗಿ ಮಾತನಾಡುತ್ತಿದ್ದ, ಬೆರಳು ಮಾಡುತ್ತಿದ್ದ ಅಥವಾ ಆಡುತ್ತಿದ್ದ ರೀತಿಯಲ್ಲಿ ಈಗ ಮಾಡುತ್ತಿಲ್ಲ',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 6. Malayalam (ml)
  {
    questionId: 'safety_skill_loss',
    language: 'ml',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'നിങ്ങളുടെ ചാമ്പ്യൻ മുൻപ് പതിവായി ഉപയോഗിച്ചിരുന്ന വാക്കുകൾ, ആംഗ്യങ്ങൾ, ചലനങ്ങൾ, കളി അല്ലെങ്കിൽ സാമൂഹിക ഇടപെടലുകൾ പോലുള്ള ഏതെങ്കിലും കഴിവ് നഷ്ടപ്പെട്ടതായി തോന്നിയിട്ടുണ്ടോ?',
    helperText:
      'നിങ്ങളുടെ ചാമ്പ്യൻ മുൻപ് സ്ഥിരമായി ചെയ്തിരുന്ന കാര്യങ്ങൾ (വാക്കുകൾ പറയുക, വിരൽ ചൂണ്ടുക, നടക്കുക അല്ലെങ്കിൽ കളിക്കുക) ഇപ്പോൾ ചെയ്യാതിരിക്കുന്നുണ്ടോ എന്ന് ശ്രദ്ധിക്കുക.',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'ഇല്ല, കഴിവുകൾ സ്ഥിരമായി വളരുകയോ നിലനിൽക്കുകയോ ചെയ്യുന്നു',
        subLabel: 'മുൻപത്തെ കഴിവുകൾ ഉപയോഗിക്കുന്നതിനൊപ്പം പുതിയവ പഠിക്കുകയും ചെയ്യുന്നു',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'ഉറപ്പില്ല / താൽക്കാലികമായി നിലച്ചതാകാം',
        subLabel: 'ചില കഴിവുകൾ ഈയിടെയായി കുറഞ്ഞതായി തോന്നുന്നു, അല്ലെങ്കിൽ അത് പൂർണ്ണമായി ഉറച്ചിരുന്നോ എന്ന് ഉറപ്പില്ല',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'അതെ, മുൻപുണ്ടായിരുന്ന കഴിവ് നഷ്ടപ്പെട്ടതായി ശ്രദ്ധയിൽപ്പെട്ടു',
        subLabel: 'പതിവായി സംസാരിക്കുകയോ ചൂണ്ടിക്കാണിക്കുകയോ കളിക്കുകയോ ചെയ്തിരുന്നത് ഇപ്പോൾ ചെയ്യുന്നില്ല',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 7. Bengali (bn)
  {
    questionId: 'safety_skill_loss',
    language: 'bn',
    domainId: 'communication',
    englishTitle:
      'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
    title:
      'আপনার চ্যাম্পিয়ন কি এমন কোনো দক্ষতা হারিয়ে ফেলেছে যা সে আগে নিয়মিত ব্যবহার করত, যেমন কথা, অঙ্গভঙ্গি, হাঁটাচলা, খেলা বা সামাজিক মেলামেশা?',
    helperText:
      'আপনার চ্যাম্পিয়ন অতীতে ধারাবাহিকভাবে যা করত (যেমন কথা বলা, আঙুল দিয়ে নির্দেশ করা, হাঁটা বা খেলায় অংশ নেওয়া) এখন তা করা বন্ধ করেছে কিনা লক্ষ্য করুন।',
    options: [
      {
        value: 'no',
        englishLabel: 'No, skills continue to grow or stay steady',
        label: 'না, দক্ষতাগুলি ক্রমাগত বৃদ্ধি পাচ্ছে বা স্থির রয়েছে',
        subLabel: 'আগের দক্ষতাগুলি ব্যবহার করার পাশাপাশি সময়ের সাথে নতুন দক্ষতা শিখছে',
      },
      {
        value: 'unsure',
        englishLabel: 'Not sure / might have paused',
        label: 'নিশ্চিত নই / কিছু সময়ের জন্য থেমে থাকতে পারে',
        subLabel: 'কিছু দক্ষতা সম্প্রতি কম দেখা যাচ্ছে, বা সেগুলি স্থায়ী ছিল কিনা নিশ্চিত নই',
      },
      {
        value: 'yes',
        englishLabel: 'Yes, noticed a loss of a previously established skill',
        label: 'হ্যাঁ, আগে অর্জিত কোনো দক্ষতা কমে যাওয়া বা বন্ধ হওয়া লক্ষ্য করেছি',
        subLabel: 'আগে নিয়মিত কথা বলত, নির্দেশ করত বা খেলত কিন্তু এখন আর তা করছে না',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Initial developmental translation; pending qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },
];
