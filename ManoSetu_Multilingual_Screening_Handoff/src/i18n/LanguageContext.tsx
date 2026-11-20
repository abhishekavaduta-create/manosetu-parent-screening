import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  LanguageCode,
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  TextDirection,
  translations,
} from './translations';

interface LanguageContextType {
  language: LanguageCode;
  currentLanguage: SupportedLanguage;
  direction: TextDirection;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  supportedLanguages: SupportedLanguage[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'manosetu_active_language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
      if (
        saved &&
        SUPPORTED_LANGUAGES.some((l) => l.code === saved && l.status === 'available')
      ) {
        return saved;
      }
    } catch {
      // Fallback if localStorage is inaccessible
    }
    return 'en';
  });

  const currentLanguage: SupportedLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];
  const direction: TextDirection = currentLanguage.direction;

  useEffect(() => {
    try {
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('dir', direction);
        document.documentElement.setAttribute('lang', currentLanguage.code);
      }
    } catch {
      // In case running in non-DOM environment
    }
  }, [language, direction, currentLanguage.code]);

  const setLanguage = (newLang: LanguageCode) => {
    const target = SUPPORTED_LANGUAGES.find((l) => l.code === newLang);
    // Only switch to languages whose translations are available
    if (target && target.status === 'coming_soon') {
      return;
    }

    setLanguageState(newLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch {
      // Ignore storage errors in sandbox
    }
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const langDict = translations[language];
    let text = (langDict && langDict[key]) || translations.en[key] || key;

    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
      });
    }

    return text;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        currentLanguage,
        direction,
        setLanguage,
        t,
        supportedLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
