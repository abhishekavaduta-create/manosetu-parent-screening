import React from 'react';
import { HomeHeroIllustration } from './HomeHeroIllustration';
import { PlayStoreButton } from './PlayStoreButton';
import { useLanguage } from '../i18n/LanguageContext';

interface WelcomeScreenProps {
  onStart: () => void;
  onUseDemo: () => void;
  onLoadScenario?: (scenarioId: 1 | 2 | 3) => void;
  onViewPreviousAssessments?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  onUseDemo,
  onLoadScenario,
  onViewPreviousAssessments,
}) => {
  const { t, language } = useLanguage();

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-28 md:pb-16 animate-fadeIn relative z-10">
      {/* Mobile Top Brand Centered Header */}
      <div className="md:hidden flex flex-col items-center justify-center mb-6 text-center transition-all duration-300">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBRPgh3YoZTbZ8Q_uBkHGANl0e0YVPCDbx2oOj-DSm_tyZSWjKYHiMYfpUJeWGzb67aw6p8tifdrQzao7-5T2z7el_ME8uA8VLB0_cN_ZfuBvaOLec1_1vDZatgD71FPPxUU3V6yvvRFO1sHRdK8h0P86b0fpf5iRQdzAdnuGGzI1BC3UZpT0qutNyWQfjs1qavDJQl-EAlYq1QzP78pTIxYSoYxax3e32aeIp852JRAKqgxuV4TQYipB6yW1dksU8t"
          alt="ManoSetu Brand Identity"
          className="h-14 object-contain mb-2 drop-shadow-xs"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <span className="font-display font-extrabold text-2xl text-[#006879] tracking-tight">
          {t('app.brand')}
        </span>
        <span className="text-xs text-[#6d797d] font-medium tracking-wide uppercase mt-0.5">
          {t('app.tagline')}
        </span>
      </div>

      {/* Prominent Anonymity Reassurance Banner */}
      <div className="mb-6 bg-[#fff1e5] border-2 border-[#ffab69] rounded-2xl p-4 sm:p-5 flex items-center justify-center gap-3 text-center shadow-xs transition-all hover:shadow-sm">
        <div className="w-10 h-10 rounded-full bg-[#ffab69]/30 text-[#783d01] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-2xl fill">shield_person</span>
        </div>
        <div className="text-left sm:text-center">
          <p className="font-display font-extrabold text-sm sm:text-base text-[#783d01] tracking-wide uppercase">
            {language === 'hi'
              ? "बच्चे के नाम की आवश्यकता नहीं • 100% निजी एवं अनाम"
              : "No Child's Name Required • 100% Private & Anonymous"}
          </p>
          <p className="text-xs sm:text-sm text-[#3d494c] mt-0.5">
            {language === 'hi'
              ? 'आपको एक सुरक्षित अनाम आईडी दी जाती है। बिना व्यक्तिगत डेटा साझा किए स्वतंत्र रूप से अवलोकन पूरा करें।'
              : 'You are assigned a secure anonymous ID. Complete the observation freely without personal data barriers.'}
          </p>
        </div>
      </div>

      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto mb-10 bg-gradient-to-br from-[#20a7c1]/10 via-white to-[#ffab69]/10 p-6 sm:p-10 rounded-3xl shadow-[0_8px_32px_-8px_rgba(29,166,194,0.12)] border border-[#f9dec0] relative overflow-hidden transition-all duration-300">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#abedff]/40 text-[#004e5c] text-xs font-bold font-display uppercase tracking-wider mb-4 border border-[#20a7c1]/30 shadow-xs">
          <span className="material-symbols-outlined text-sm text-[#006879]">family_restroom</span>
          {language === 'hi' ? 'अभिभावक-आधारित विकासात्मक अवलोकन' : 'Parent-Led Developmental Observation'}
        </span>

        <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#1b1c1c] tracking-tight mb-4 leading-tight">
          {language === 'hi'
            ? 'अपने चैंपियन के विकास को समझें, एक समय में एक अवलोकन।'
            : "Understand your Champion's development, one observation at a time."}
        </h1>
        <p className="font-sans text-base sm:text-lg text-[#3d494c] mb-6 leading-relaxed max-w-2xl mx-auto">
          {language === 'hi'
            ? 'प्रत्येक माता-पिता अपने बच्चे के बोलने, खेलने, चलने और जुड़ने में छोटी-छोटी बातें देखते हैं। मनोसेतु आपके रोज़मर्रा के अवलोकनों को एक संरचित विकासात्मक विवरण में बदलता है जिसकी समीक्षा योग्य बाल विकास विशेषज्ञों द्वारा की जाती है।'
            : 'Every parent notices little nuances in how their child speaks, plays, moves, and connects. ManoSetu translates your everyday observations into a structured developmental brief reviewed by qualified child development professionals.'}
        </p>

        {/* Parent-Facing Journey Illustration */}
        <HomeHeroIllustration />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-6">
          <button
            onClick={onStart}
            className="w-full sm:w-auto bg-[#006879] text-white font-display font-semibold text-base px-8 py-4 rounded-full hover:bg-[#004e5c] active:scale-95 transition-all shadow-md shadow-[#006879]/25 hover:shadow-lg hover:shadow-[#006879]/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{language === 'hi' ? 'चैंपियन का अवलोकन शुरू करें' : "Start Champion's Observation"}</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>

          <button
            onClick={onUseDemo}
            className="w-full sm:w-auto bg-[#fff1e5] hover:bg-[#ffe4c6] text-[#783d01] font-display font-semibold text-sm px-6 py-4 rounded-full border border-[#ffab69]/60 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs hover:shadow-sm"
          >
            <span className="material-symbols-outlined text-base text-[#8e4e14]">auto_fix_high</span>
            <span>{t('nav.load_demo')}</span>
          </button>

          {onViewPreviousAssessments && (
            <button
              onClick={onViewPreviousAssessments}
              className="w-full sm:w-auto bg-white hover:bg-[#fff8f4] text-[#006879] font-display font-semibold text-sm px-6 py-4 rounded-full border border-[#bcc9cc] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-base">history_edu</span>
              <span>{t('nav.previous_assessments')}</span>
            </button>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-[#f9dec0]/60 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#6d797d]">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[#69a58a] text-sm">schedule</span>
            {language === 'hi' ? 'लगभग 5–8 मिनट' : 'Takes ~5–8 minutes'}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[#20a7c1] text-sm">verified</span>
            {language === 'hi' ? 'कोई डायग्नोसिस स्कोर नहीं' : 'No diagnosis scores'}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[#8e4e14] text-sm">lock</span>
            {language === 'hi' ? 'गोपनीय एवं सुरक्षित' : 'Private by default'}
          </span>
        </div>
      </section>

      {/* Demonstration Scenarios Card (Adaptive Engine Showcase) */}
      {onLoadScenario && (
        <section className="mb-10 bg-gradient-to-r from-[#006879]/5 via-[#fff8f4] to-[#ffab69]/10 rounded-3xl p-5 sm:p-7 border border-[#20a7c1]/30 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/40 px-2.5 py-0.5 rounded-full border border-[#20a7c1]/20">
                  <span className="material-symbols-outlined text-xs">science</span>
                  Adaptive Screening Demonstration
                </span>
                <span className="text-[10px] text-[#8e4e14] font-medium bg-[#fff1e5] px-2 py-0.5 rounded-full border border-[#ffab69]/30">
                  Illustrative Synthetic Data
                </span>
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl text-[#1b1c1c] mt-1.5">
                {language === 'hi'
                  ? '3 अनुकूली परीक्षण परिदृश्य एक्सप्लोर करें'
                  : 'Explore 3 Adaptive Screening Verification Scenarios'}
              </h2>
            </div>
            <p className="text-xs text-[#6d797d] sm:max-w-xs">
              {language === 'hi'
                ? 'विभिन्न नैदानिक परिदृश्यों में शाखाओं, अनुकूली जांचों और विशेषज्ञ रेफरल की समीक्षा करें।'
                : 'Instantly view how anchor milestones, probe branching, safety alerts, and CDC referrals function.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Scenario 1 */}
            <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs hover:border-emerald-400 hover:shadow-sm transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Scenario 1
                  </span>
                  <span className="text-[11px] text-[#6d797d] font-medium">Aarav • 24m</span>
                </div>
                <h3 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                  All Expected Milestones
                </h3>
                <p className="text-xs text-[#556063] leading-relaxed">
                  All 3 domains report core milestones as strengths. Early completion is triggered after 2 anchor questions per domain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLoadScenario(1)}
                className="mt-3.5 w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs py-2 px-3 rounded-xl border border-emerald-300 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-sm">visibility</span>
                <span>Load Scenario 1</span>
              </button>
            </div>

            {/* Scenario 2 */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs hover:border-amber-400 hover:shadow-sm transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Scenario 2
                  </span>
                  <span className="text-[11px] text-[#6d797d] font-medium">Ananya • 36m</span>
                </div>
                <h3 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                  Single-Domain Signals
                </h3>
                <p className="text-xs text-[#556063] leading-relaxed">
                  Speech & language signals detected. Triggers 3 adaptive probe follow-ups (5 questions) while motor is cleared as strength.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLoadScenario(2)}
                className="mt-3.5 w-full bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs py-2 px-3 rounded-xl border border-amber-300 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-sm">visibility</span>
                <span>Load Scenario 2</span>
              </button>
            </div>

            {/* Scenario 3 */}
            <div className="bg-white rounded-2xl p-4 border border-rose-200 shadow-xs hover:border-rose-400 hover:shadow-sm transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    Scenario 3
                  </span>
                  <span className="text-[11px] text-[#6d797d] font-medium">Kabir • 42m Preterm</span>
                </div>
                <h3 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                  Multi-Domain & Skill Loss
                </h3>
                <p className="text-xs text-[#556063] leading-relaxed">
                  Sensory & communication signals plus milestone regression trigger immediate priority clinical referral slip generation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLoadScenario(3)}
                className="mt-3.5 w-full bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold text-xs py-2 px-3 rounded-xl border border-rose-300 transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span className="material-symbols-outlined text-sm">visibility</span>
                <span>Load Scenario 3</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* "What will your professional see?" Educational / Process Section */}
      <section className="mb-10 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#006879] bg-[#fff1e5] px-3 py-1 rounded-full border border-[#f9dec0]">
            {language === 'hi' ? 'मनोसेतु सेतु' : 'The ManoSetu Bridge'}
          </span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c] mt-2 mb-2">
            {language === 'hi' ? 'आपके विशेषज्ञ क्या देखेंगे?' : 'What will your professional see?'}
          </h2>
          <p className="text-sm text-[#3d494c]">
            {language === 'hi'
              ? 'मनोसेतु आपके अभिभावकीय अवलोकनों को बिना किसी भ्रामक लेबल या चिंता के सीधे नैदानिक विशेषज्ञों से जोड़ता है।'
              : 'ManoSetu connects your parenting insights directly with clinical experts without confusing labels or clinical anxiety.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#fff8f4] p-4 sm:p-5 rounded-2xl border border-[#f9dec0] relative flex flex-col justify-between hover:border-[#20a7c1] transition-all group">
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#20a7c1] text-white font-bold flex items-center justify-center mb-3 shadow-xs text-sm group-hover:scale-105 transition-transform">
                1
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c] mb-1">
                {language === 'hi' ? 'रोज़मर्रा के पल' : 'Everyday Moments'}
              </h3>
              <p className="text-xs text-[#3d494c] leading-relaxed">
                {language === 'hi'
                  ? 'आप चुनते हैं कि आपने घर पर क्या देखा है — शब्द, आँख का संपर्क, खेल के तरीके या भोजन का समय।'
                  : "You select what you've noticed at home — words, eye contact, movement, play patterns, or mealtimes."}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#006879] mt-3 pt-2 border-t border-[#f9dec0]/60 block">
              {language === 'hi' ? 'अभिभावक-रिपोर्टेड' : 'Parent-Reported'}
            </span>
          </div>

          <div className="bg-[#fff8f4] p-4 sm:p-5 rounded-2xl border border-[#f9dec0] relative flex flex-col justify-between hover:border-[#20a7c1] transition-all group">
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#20a7c1] text-white font-bold flex items-center justify-center mb-3 shadow-xs text-sm group-hover:scale-105 transition-transform">
                2
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c] mb-1">
                {language === 'hi' ? 'संरचित अंतर्दृष्टि' : 'Structured Insights'}
              </h3>
              <p className="text-xs text-[#3d494c] leading-relaxed">
                {language === 'hi'
                  ? 'मनोसेतु आपके उत्तरों को निष्पक्ष और स्पष्ट विकासात्मक क्षेत्रों में समूहीकृत करता है।'
                  : 'ManoSetu groups your answers into clear developmental domains, completely unweighted and unbiased.'}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#006879] mt-3 pt-2 border-t border-[#f9dec0]/60 block">
              {language === 'hi' ? 'व्यवस्थित मील के पत्थर' : 'Organized Milestones'}
            </span>
          </div>

          <div className="bg-[#fff8f4] p-4 sm:p-5 rounded-2xl border border-[#f9dec0] relative flex flex-col justify-between hover:border-[#006879] transition-all group">
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#006879] text-white font-bold flex items-center justify-center mb-3 shadow-xs text-sm group-hover:scale-105 transition-transform">
                3
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c] mb-1">
                {language === 'hi' ? 'विशेषज्ञ समीक्षा' : 'Licensed Review'}
              </h3>
              <p className="text-xs text-[#3d494c] leading-relaxed">
                {language === 'hi'
                  ? 'एक योग्य बाल विकास विशेषज्ञ संरचित विवरण और आपके मुख्य प्रश्न की समीक्षा करता है।'
                  : 'A qualified child development specialist reviews the structured brief and your primary question.'}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#006879] mt-3 pt-2 border-t border-[#f9dec0]/60 block">
              {language === 'hi' ? 'प्रमाणित विशेषज्ञ' : 'Qualified Therapist'}
            </span>
          </div>

          <div className="bg-[#fff8f4] p-4 sm:p-5 rounded-2xl border border-[#f9dec0] relative flex flex-col justify-between hover:border-[#ffab69] transition-all group">
            <div>
              <div className="w-9 h-9 rounded-xl bg-[#ffab69] text-[#783d01] font-bold flex items-center justify-center mb-3 shadow-xs text-sm group-hover:scale-105 transition-transform">
                4
              </div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c] mb-1">
                {language === 'hi' ? 'सशक्तिकरण रिपोर्ट' : 'Empowering Report'}
              </h3>
              <p className="text-xs text-[#3d494c] leading-relaxed">
                {language === 'hi'
                  ? 'आप स्पष्ट, सकारात्मक मार्गदर्शन, घरेलू संवर्धन गतिविधियाँ और अगले कदम प्राप्त करते हैं।'
                  : 'You receive clear, affirmative guidance, home enrichment activities, and recommended next steps.'}
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#8e4e14] mt-3 pt-2 border-t border-[#f9dec0]/60 block">
              {language === 'hi' ? '24–48 घंटों के भीतर' : 'Within 24–48 Hours'}
            </span>
          </div>
        </div>
      </section>

      {/* Bento Grid: Core Value & Expectations */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 mb-8">
        {/* Why Parents Trust ManoSetu */}
        <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]/70 flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[#006879] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#20a7c1]">favorite</span>
              {language === 'hi' ? 'अभिभावक मनोसेतु क्यों चुनते हैं' : 'Why Parents Choose ManoSetu'}
            </h2>
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#006879] text-lg mt-0.5">check_circle</span>
                <div>
                  <p className="text-sm font-semibold text-[#1b1c1c]">
                    {language === 'hi' ? 'कोई एल्गोरिदमिक लेबलिंग या डराने की रणनीति नहीं' : 'No algorithmic labeling or scare tactics'}
                  </p>
                  <p className="text-xs text-[#6d797d]">
                    {language === 'hi' ? 'हम कोई रोबोटिक डायग्नोस्टिक स्कोर या हाई-रिस्क चेतावनियां उत्पन्न नहीं करते हैं।' : 'We do not generate robotic diagnostic scores or high-risk warnings.'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#006879] text-lg mt-0.5">check_circle</span>
                <div>
                  <p className="text-sm font-semibold text-[#1b1c1c]">
                    {language === 'hi' ? 'आपके एक महत्वपूर्ण प्रश्न को प्राथमिकता दी जाती है' : 'Your One Important Question is prioritized'}
                  </p>
                  <p className="text-xs text-[#6d797d]">
                    {language === 'hi' ? 'आपकी मुख्य चिंता या प्राथमिकता को विशेषज्ञ संक्षिप्त विवरण में शीर्ष स्थान मिलता है।' : 'Your main worry or priority gets top placement in the specialist brief.'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#006879] text-lg mt-0.5">check_circle</span>
                <div>
                  <p className="text-sm font-semibold text-[#1b1c1c]">
                    {language === 'hi' ? 'सत्यापित विशेषज्ञों द्वारा सीधी समीक्षा' : 'Seamless review directly by verified therapists'}
                  </p>
                  <p className="text-xs text-[#6d797d]">
                    {language === 'hi' ? 'योग्य ऑक्यूपेशनल थेरेपिस्ट, स्पीच थेरेपिस्ट और बाल विकास विशेषज्ञ।' : 'Licensed occupational therapists, speech therapists, and developmental pediatricians.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reassurance Guardrails */}
        <div className="md:col-span-5 bg-[#fff1e5] rounded-3xl p-6 sm:p-7 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0] flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[#8e4e14] mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ffab69] fill">verified_user</span>
              {language === 'hi' ? 'सुरक्षित एवं गोपनीय' : 'Safe & Confidential'}
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#3d494c]">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006879] text-base">lock</span>
                {language === 'hi' ? '100% अनाम अवलोकन का विकल्प' : '100% Anonymous observation option'}
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006879] text-base">privacy_tip</span>
                {language === 'hi' ? 'कड़े डेटा गोपनीयता मानक' : 'Strict data privacy standards'}
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006879] text-base">description</span>
                {language === 'hi' ? 'संरचित गैर-चिकित्सकीय रिपोर्ट' : 'Structured non-clinical report'}
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006879] text-base">forum</span>
                {language === 'hi' ? 'व्हाट्सएप या मोबाइल ऐप पर रिपोर्ट वितरण' : 'WhatsApp or mobile app report delivery'}
              </li>
            </ul>
          </div>

          <div className="mt-4 pt-3 border-t border-[#f9dec0]/60">
            <span className="text-[11px] font-semibold text-[#783d01] flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">info</span>
              {language === 'hi' ? 'चिकित्सीय सलाह के लिए हमेशा अपने बाल रोग विशेषज्ञ से परामर्श लें' : 'Always consult your pediatrician for medical advice'}
            </span>
          </div>
        </div>
      </div>

      {/* Download ManoSetu Mobile App CTA */}
      <div className="mb-8">
        <PlayStoreButton variant="card" />
      </div>
    </main>
  );
};
