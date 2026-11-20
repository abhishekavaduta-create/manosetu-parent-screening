import { TranslatedQuestion } from '../types';

export const URDU_QUESTION_TRANSLATIONS: TranslatedQuestion[] = [
  // 1. INF-SEN-001
  {
    questionId: 'INF-SEN-001',
    language: 'ur',
    domainId: 'sensory',
    englishTitle:
      'How does your baby or toddler react when there is a sudden, loud sound nearby (such as a door slamming, a pressure cooker whistle, or a dropped utensil)?',
    title:
      'جب قریب میں کوئی اچانک تیز آواز ہوتی ہے (جیسے دروازہ زور سے بند ہونا، پریشر ککر کی سیٹی، یا برتن گرنا)، تو آپ کا بچہ کیسا ردعمل دیتا ہے؟',
    helperText:
      'حوالہ: سی ڈی سی 2 ماہ کا سنگ میل؛ ایس ڈبلیو وائی سی 9 ماہ کی سماعت کی جانچ۔',
    options: [
      {
        value: 'inf-sen-001_a',
        englishLabel: 'A. Startles, blinks, stops moving, or turns toward the sound',
        label: 'A. چونکتا ہے، پلکیں جھپکتا ہے، حرکت روکتا ہے، یا آواز کی طرف مڑتا ہے',
      },
      {
        value: 'inf-sen-001_b',
        englishLabel: 'B. Seems bothered or cries briefly, but calms down with comfort',
        label: 'B. پریشان لگتا ہے یا تھوڑی دیر روتا ہے، لیکن دلاسہ دینے پر پرسکون ہو جاتا ہے',
      },
      {
        value: 'inf-sen-001_c',
        englishLabel: 'C. Shows extreme distress, covers ears, or stays upset for a long time',
        label: 'C. شدید اضطراب دکھاتا ہے، کان ڈھانپتا ہے، یا طویل عرصے تک پریشان رہتا ہے',
      },
      {
        value: 'inf-sen-001_d',
        englishLabel: 'D. Does not seem to notice or react to loud sounds nearby',
        label: 'D. قریب میں ہونے والی تیز آوازوں کو نوٹس نہیں کرتا یا کوئی ردعمل نہیں دیتا',
      },
      {
        value: 'inf-sen-001_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. یقین نہیں / ابھی تک مشاہدہ نہیں کیا',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 2. INF-SEN-002
  {
    questionId: 'INF-SEN-002',
    language: 'ur',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when their face or hands are wiped with a damp cloth or during routine daily bathing?',
    title:
      'جب آپ کے بچے کا چہرہ یا ہاتھ گیلے کپڑے سے پونچھے جائیں یا روزمرہ نہانے کے دوران ان کا کیا ردعمل ہوتا ہے؟',
    helperText:
      'حوالہ: پیرنٹ ٹریننگ اکیڈمی C05 (آکیوپیشنل تھراپی اور حسی تفہیم)۔',
    options: [
      {
        value: 'inf-sen-002_a',
        englishLabel: 'A. Tolerates wiping and bathing with typical or minimal fussing',
        label: 'A. معمولی یا بغیر کسی ہنگامے کے صاف کرنا اور نہانا برداشت کر لیتا ہے',
      },
      {
        value: 'inf-sen-002_b',
        englishLabel: 'B. Pulls away or complains briefly, but allows the routine to finish',
        label: 'B. تھوڑا پیچھے ہٹتا ہے یا ہلکی شکایت کرتا ہے، لیکن کام مکمل کرنے دیتا ہے',
      },
      {
        value: 'inf-sen-002_c',
        englishLabel: 'C. Cries intensely, fights, or shows severe distress every time water/cloth touches them',
        label: 'C. پانی یا کپڑا چھونے پر ہر بار شدت سے روتا ہے، مزاحمت کرتا ہے یا شدید اضطراب دکھاتا ہے',
      },
      {
        value: 'inf-sen-002_d',
        englishLabel: 'D. Appears completely unaware or indifferent to water and temperature changes',
        label: 'D. پانی اور درجہ حرارت کی تبدیلیوں سے مکمل طور پر بے خبر یا لاتعلق نظر آتا ہے',
      },
      {
        value: 'inf-sen-002_e',
        englishLabel: "E. Not sure / Haven't observed",
        label: 'E. یقین نہیں / ابھی تک مشاہدہ نہیں کیا',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 3. LKG-SEN-001
  {
    questionId: 'LKG-SEN-001',
    language: 'ur',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when there is a sudden loud noise nearby (such as a pressure cooker whistle, a blender, or loud crackers)?',
    title:
      'جب قریب میں کوئی اچانک تیز آواز ہوتی ہے (جیسے پریشر ککر کی سیٹی، بلینڈر، یا پٹاخے)، تو آپ کا بچہ کیسا ردعمل دیتا ہے؟',
    helperText:
      'مشاہدہ کریں کہ آیا وہ معمول کے مطابق چونکتے ہیں یا دیر تک شدید پریشان رہتے ہیں۔',
    options: [
      {
        value: 'lkg-sen-001_a',
        englishLabel: 'A. Briefly looks or turns toward the sound and resumes what they were doing',
        label: 'A. مختصر طور پر آواز کی طرف دیکھتا یا مڑتا ہے اور پھر اپنا کام جاری رکھتا ہے',
      },
      {
        value: 'lkg-sen-001_b',
        englishLabel: 'B. Covers their ears, winces, or moves away from the sound',
        label: 'B. اپنے کان ڈھانپتا ہے، سہم جاتا ہے، یا آواز سے دور ہٹ جاتا ہے',
      },
      {
        value: 'lkg-sen-001_c',
        englishLabel: 'C. Does not appear to notice or turn toward loud sounds nearby',
        label: 'C. قریب میں تیز آوازوں کو نوٹس کرتا یا ان کی طرف مڑتا ہوا محسوس نہیں ہوتا',
      },
      {
        value: 'lkg-sen-001_d',
        englishLabel: 'D. Notices the sound and asks what it was, without showing distress',
        label: 'D. آواز پر دھیان دیتا ہے اور پریشان ہوئے بغیر پوچھتا ہے کہ وہ کیا تھا',
      },
      {
        value: 'lkg-sen-001_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. مشاہدہ نہیں کیا / یقین نہیں',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },

  // 4. LKG-SEN-002
  {
    questionId: 'LKG-SEN-002',
    language: 'ur',
    domainId: 'sensory',
    englishTitle:
      'How does your child react when wearing clothes with tags, stiff seams, or socks with tight elastic?',
    title:
      'کپڑوں کے ٹیگز، سخت سلائی، یا تنگ لچکدار موزے پہننے پر آپ کا بچہ کیسا ردعمل دیتا ہے؟',
    helperText:
      'روزمرہ کپڑے پہننے کے معمولات میں حسی سکون کا جائزہ۔',
    options: [
      {
        value: 'lkg-sen-002_a',
        englishLabel: 'A. Wears most clothes comfortably without complaining about seams or tags',
        label: 'A. سلائی یا ٹیگز کی شکایت کیے بغیر زیادہ تر کپڑے آرام سے پہنتا ہے',
      },
      {
        value: 'lkg-sen-002_b',
        englishLabel: 'B. Occasionally mentions a scratchy tag, but wears the clothing once adjusted',
        label: 'B. کبھی کبھار چبھنے والے ٹیگ کا ذکر کرتا ہے، لیکن درست کرنے کے بعد پہن لیتا ہے',
      },
      {
        value: 'lkg-sen-002_c',
        englishLabel: 'C. Strongly refuses certain textures, insists on removing tags, or shows severe distress',
        label: 'C. بعض کپڑے پہننے سے سختی سے انکار کرتا ہے، ٹیگ ہٹانے پر بضد رہتا ہے، یا شدید اضطراب دکھاتا ہے',
      },
      {
        value: 'lkg-sen-002_d',
        englishLabel: 'D. Prefers tight or compression-like clothing and seeks deep pressure',
        label: 'D. تنگ یا دباؤ والے کپڑے ترجیح دیتا ہے اور گہرے حسی دباؤ کی تلاش کرتا ہے',
      },
      {
        value: 'lkg-sen-002_e',
        englishLabel: "E. Haven’t observed / Not sure",
        label: 'E. مشاہدہ نہیں کیا / یقین نہیں',
      },
    ],
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Developmental translation drafted for qualified pediatric clinical and linguistic review. Standardized English remains authoritative baseline.',
  },
];
