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

export const SafetyGateScreen: React.FC<Props> = ({
  initialAnswer = '',
  initialDetails = [],
  onContinue,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const question = getEffectiveQuestion(UNIVERSAL_SAFETY_QUESTION, language, 36);
  const [answer, setAnswer] = useState(initialAnswer);
  const [details, setDetails] = useState<string[]>(initialDetails);
  const [showError, setShowError] = useState(false);

  const followUp = question.conditionalFollowUp || UNIVERSAL_SAFETY_QUESTION.conditionalFollowUp;
  const needsDetails = answer === 'yes' || answer === 'unsure';

  const toggleDetail = (value: string) => {
    setDetails((old) =>
      old.includes(value) ? old.filter((x) => x !== value) : [...old, value]
    );
  };

  const handleContinue = () => {
    if (!answer) {
      setShowError(true);
      return;
    }
    setShowError(false);
    onContinue(answer, needsDetails ? details : []);
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-7 pb-28 animate-fadeIn">
      <section className="bg-white rounded-3xl border border-[#FCCD9C] p-5 sm:p-8 space-y-5 shadow-[0_6px_28px_rgba(29,178,199,0.08)]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8e4e14] bg-[#FCCD9C]/45 px-3 py-1 rounded-full">
            <span className="material-symbols-outlined text-sm">verified_user</span>
            {t('safety.badge')}
          </span>
        </div>

        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c] leading-snug mb-2">
            {question.title}
          </h1>
          {question.helperText && (
            <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
              {question.helperText}
            </p>
          )}
          <p className="text-xs text-[#556063] mt-2">{t('safety.select_one_hint')}</p>
        </div>

        {/* Single-Select Radio Options */}
        <div role="radiogroup" aria-label={question.title} className="space-y-3">
          {question.options.map((option) => {
            const isSelected = answer === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  setAnswer(option.value);
                  setShowError(false);
                }}
                className={`w-full min-h-[56px] text-left px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#1DB2C7] bg-[#1DB2C7]/10 shadow-[0_3px_14px_rgba(29,178,199,0.14)]'
                    : 'border-[#DCE3E5] bg-white hover:border-[#1DB2C7]/70 hover:bg-[#fffaf5]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border-2 ${
                      isSelected ? 'border-[#006879] bg-[#006879]' : 'border-[#9fb1b5] bg-white'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                  <div>
                    <span
                      className={`font-display font-semibold text-sm sm:text-base block ${
                        isSelected ? 'text-[#004e5c]' : 'text-[#1b1c1c]'
                      }`}
                    >
                      {option.label}
                    </span>
                    {option.subLabel && (
                      <span className="block text-xs mt-0.5 text-[#3d494c]">
                        {option.subLabel}
                      </span>
                    )}
                  </div>
                </div>
                {isSelected && (
                  <span className="material-symbols-outlined text-lg text-[#006879] shrink-0">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Conditional Safety Follow-up Details (only if skill loss reported/unsure) */}
        {needsDetails && followUp && (
          <div className="space-y-3 border-t border-[#FCCD9C]/70 pt-4 animate-fadeIn bg-[#fff8f4] p-4 rounded-2xl">
            <h2 className="font-display font-bold text-sm sm:text-base text-[#006879]">
              {followUp.title}
            </h2>
            {followUp.helperText && (
              <p className="text-xs text-[#3d494c]">{followUp.helperText}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(followUp.options || []).map((option) => {
                const checked = details.includes(option.value);
                return (
                  <label
                    key={option.value}
                    className={`min-h-[44px] flex gap-2.5 items-center text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border cursor-pointer transition-all ${
                      checked
                        ? 'border-[#1DB2C7] bg-[#1DB2C7]/12 text-[#004e5c] font-semibold'
                        : 'border-[#DCE3E5] bg-white text-[#1b1c1c]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDetail(option.value)}
                      className="accent-[#006879] w-4 h-4 shrink-0"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {showError && !answer && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/40 text-xs sm:text-sm text-[#93000a] font-semibold flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <span>{t('safety.select_required')}</span>
          </div>
        )}

        <p className="text-xs text-[#783d01] bg-[#fff8f4] border border-[#FCCD9C]/70 rounded-xl p-3.5 leading-relaxed">
          {t('safety.disclaimer')}
        </p>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-5 py-3 rounded-full border border-[#bcc9cc] text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            aria-disabled={!answer}
            className={`min-h-[48px] px-7 py-3 rounded-full font-display font-semibold text-sm flex items-center gap-2 transition-all ${
              answer
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] shadow-sm cursor-pointer'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
            }`}
          >
            <span>{t('safety.continue_btn')}</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
      </section>
    </main>
  );
};
