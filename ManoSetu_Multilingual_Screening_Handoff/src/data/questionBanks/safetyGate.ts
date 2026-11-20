import { QuestionDefinition } from '../../types';

export const UNIVERSAL_SAFETY_QUESTION: QuestionDefinition = {
  id: 'safety_skill_loss',
  title: 'Has your Champion lost a skill they previously used regularly, such as words, gestures, movement, play, or social interaction?',
  helperText: 'Think about whether your Champion used to do something consistently in the past (such as using multiple words, pointing, walking, or engaging in games) that they no longer do.',
  categoryTag: 'Universal Developmental Safety Gate',
  type: 'single_choice',
  isSafetyGate: true,
  ageBand: '0–72+ months',
  minAgeMonths: 0,
  maxAgeMonths: 120,
  everydayBehaviour: 'Caregiver observation of any noticeable regression or loss of previously established developmental milestones.',
  professionalUtility: 'Crucial clinical flag for ruling out neurological, medical, or developmental regression requiring priority multidisciplinary evaluation.',
  safetyNote: 'Parent reported possible loss of a previously established skill — professional review required.',
  courseMappings: ['C01', 'C02', 'C04', 'C05'],
  options: [
    {
      value: 'no',
      label: 'No, skills continue to grow or stay steady',
      subLabel: 'Continues using previous skills and acquiring new ones over time',
      icon: 'verified_user',
    },
    {
      value: 'unsure',
      label: 'Not sure / might have paused',
      subLabel: 'Some skills seem less frequent lately, or unsure if it was firmly established',
      icon: 'help_outline',
    },
    {
      value: 'yes',
      label: 'Yes, noticed a loss of a previously established skill',
      subLabel: 'Used to regularly speak words, point, walk, or play in ways they no longer do',
      icon: 'flag',
    },
  ],
  conditionalFollowUp: {
    triggerValues: ['yes', 'unsure'],
    questionId: 'safety_skill_loss_detail',
    title: 'Which area did you notice a change or loss in?',
    helperText: 'Select all areas where you noticed a skill was previously used and has decreased or stopped.',
    type: 'multi_choice',
    options: [
      { value: 'words_speech', label: 'Words, spoken sounds, or naming objects' },
      { value: 'gestures_pointing', label: 'Gestures (such as pointing, waving, or showing)' },
      { value: 'social_connection', label: 'Eye contact, smiling, or responding to name' },
      { value: 'play_skills', label: 'Pretend play, toy exploration, or interactive games' },
      { value: 'movement_balance', label: 'Walking, balance, climbing, or physical coordination' },
      { value: 'hand_use', label: 'Using fingers to grasp, hold utensils, or manipulate objects' },
    ],
  },
};
