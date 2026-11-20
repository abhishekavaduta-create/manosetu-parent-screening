import React, { useState } from 'react';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/domains';
import { getEffectiveQuestion } from '../i18n/questions/registry';
import { useLanguage } from '../i18n/LanguageContext';

interface Props {
  initialAnswer?: string;
  initialDetails?: string[];
  onContinue: (answer: string, details: string[]) => void;
  onBack: () => void;
}

export const SafetyGateScreen: React.FC<Props> = ({ initialAnswer = '', initialDetails = [], onContinue, onBack }) => {
  const { language } = useLanguage();
  const question = getEffectiveQuestion(UNIVERSAL_SAFETY_QUESTION, language, 36);
  const [answer, setAnswer] = useState(initialAnswer);
  const [details, setDetails] = useState<string[]>(initialDetails);
  const followUp = question.conditionalFollowUp || UNIVERSAL_SAFETY_QUESTION.conditionalFollowUp;
  const needsDetails = answer === 'yes' || answer === 'unsure';
  const toggle = (value: string) => setDetails(old => old.includes(value) ? old.filter(x => x !== value) : [...old, value]);

  return <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-28">
    <section className="bg-white rounded-3xl border border-[#f9dec0] p-5 sm:p-8 space-y-5 shadow-sm">
      <div className="text-xs font-bold uppercase tracking-wider text-[#8e4e14]">Important first check</div>
      <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c]">{question.title}</h1>
      {question.helperText && <p className="text-sm text-[#3d494c]">{question.helperText}</p>}
      <div className="space-y-3">{question.options.map(option => <button key={option.value} type="button" onClick={() => setAnswer(option.value)} className={`w-full text-left p-4 rounded-xl border-2 ${answer === option.value ? 'border-[#006879] bg-[#abedff]/20' : 'border-[#bcc9cc]/70'}`}>
        <span className="font-semibold text-sm">{option.label}</span>{option.subLabel && <span className="block text-xs mt-1 text-[#3d494c]">{option.subLabel}</span>}
      </button>)}</div>
      {needsDetails && followUp && <div className="space-y-3 border-t pt-4"><h2 className="font-semibold text-sm">{followUp.title}</h2><p className="text-xs text-[#3d494c]">{followUp.helperText}</p>{(followUp.options || []).map(option => <label key={option.value} className="flex gap-3 items-center text-sm"><input type="checkbox" checked={details.includes(option.value)} onChange={() => toggle(option.value)} />{option.label}</label>)}</div>}
      <p className="text-xs text-[#783d01] bg-[#fff8f4] rounded-xl p-3">If you report a possible loss of a previously acquired skill, ManoSetu will highlight the need for prompt discussion with a qualified healthcare professional. This is not a diagnosis.</p>
      <div className="flex justify-between pt-2"><button onClick={onBack} className="px-5 py-3 rounded-full border text-[#006879]">Back</button><button disabled={!answer} onClick={() => onContinue(answer, details)} className="px-6 py-3 rounded-full bg-[#006879] text-white disabled:opacity-40">Continue to questions</button></div>
    </section>
  </main>;
};
