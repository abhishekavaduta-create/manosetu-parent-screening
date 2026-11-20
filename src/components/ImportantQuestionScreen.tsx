import React, { useState } from 'react';
import { DomainId } from '../types';
import { getDomainById } from '../data/domains';
import { useLanguage } from '../i18n/LanguageContext';

interface ImportantQuestionScreenProps {
  selectedDomainIds: DomainId[];
  initialAnswer: string;
  onSave: (answer: string) => void;
  onBack: () => void;
}

export const ImportantQuestionScreen: React.FC<ImportantQuestionScreenProps> = ({
  selectedDomainIds,
  initialAnswer,
  onSave,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const [answer, setAnswer] = useState<string>(initialAnswer || '');

  const isSingleDomain = selectedDomainIds.length === 1;
  const singleDomainTitle = isSingleDomain
    ? (t(`domain.${selectedDomainIds[0]}`) !== `domain.${selectedDomainIds[0]}`
        ? t(`domain.${selectedDomainIds[0]}`)
        : (getDomainById(selectedDomainIds[0])?.title || 'development'))
    : '';

  const dynamicPromptQuestion = isSingleDomain
    ? t('concern.single_domain_prompt', { domain: singleDomainTitle })
    : t('concern.multi_domain_prompt');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(answer);
  };

  const handleInsertTip = (tip: string) => {
    if (!answer.trim()) {
      setAnswer(tip);
    } else {
      setAnswer((prev) => `${prev} ${tip}`);
    }
  };

  const tips = [
    t('concern.tip1'),
    t('concern.tip2'),
    t('concern.tip3'),
    t('concern.tip4'),
  ];

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 animate-fadeIn">
      {/* Context Badge */}
      <div className="mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffebd5] text-[#783d01] border border-[#ffab69]/40 text-xs font-bold uppercase tracking-wider">
          <span className="material-symbols-outlined text-sm text-[#ffab69] fill">star</span>
          {t('concern.badge')}
        </div>
      </div>

      {/* Main Question Heading */}
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-3 leading-snug tracking-tight">
        {dynamicPromptQuestion}
      </h1>

      <p className="text-sm sm:text-base text-[#3d494c] mb-6 leading-relaxed">
        {t('concern.subtitle')}
      </p>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border-2 border-[#ffab69]/40 relative">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="important-question-input"
              className="text-xs font-bold text-[#8e4e14] uppercase tracking-wider flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base text-[#ffab69]">rate_review</span>
              {t('concern.label')}
            </label>
            <span className="text-xs text-[#6d797d]">
              {t('concern.char_count', { count: answer.length })}
            </span>
          </div>

          <textarea
            id="important-question-input"
            rows={6}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={t('concern.placeholder')}
            className="w-full rounded-xl border border-[#bcc9cc] bg-[#fff8f4] p-4 text-sm sm:text-base text-[#1b1c1c] leading-relaxed focus:border-[#006879] focus:ring-2 focus:ring-[#20a7c1]/20 outline-none transition-all resize-y"
          />

          {/* Quick inspiration chips */}
          <div className="mt-4 pt-3 border-t border-[#f9dec0]/60">
            <p className="text-xs font-semibold text-[#6d797d] mb-2">
              {t('concern.tips_title')}
            </p>
            <div className="flex flex-wrap gap-2">
              {tips.map((tip) => (
                <button
                  key={tip}
                  type="button"
                  onClick={() => handleInsertTip(tip)}
                  className="text-xs px-2.5 py-1 rounded-lg bg-[#fff1e5] hover:bg-[#ffebd5] text-[#783d01] border border-[#f9dec0] transition-colors cursor-pointer"
                >
                  + {tip}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="submit"
            className="px-8 py-3.5 rounded-full bg-[#006879] text-white font-display font-semibold text-base shadow-md shadow-[#006879]/20 hover:bg-[#004e5c] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>{t('btn.review_observations')}</span>
            <span className="material-symbols-outlined text-lg">fact_check</span>
          </button>
        </div>
      </form>
    </main>
  );
};
