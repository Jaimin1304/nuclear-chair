'use client';
import { GAME_TITLE } from '../game/presentation';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  resolveLocale,
  translator,
  type Locale,
  type Translate,
} from './index';
const LANGUAGE_KEY = 'nuclear-chair-language';
const LocaleContext = createContext<{
  locale: Locale;
  tr: Translate;
  setLocale: (locale: Locale) => void;
}>({
  locale: 'zh',
  tr: translator('zh'),
  setLocale: () => {},
});
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLanguage] = useState<Locale>('zh');
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(LANGUAGE_KEY);
    } catch {
      /* Storage is optional. */
    }
    const resolved = resolveLocale(
      navigator.languages.length ? navigator.languages : [navigator.language],
      stored,
    );
    const timer = setTimeout(() => setLanguage(resolved), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = GAME_TITLE[locale];
  }, [locale]);
  const value = useMemo(
    () => ({
      locale,
      tr: translator(locale),
      setLocale(next: Locale) {
        setLanguage(next);
        try {
          localStorage.setItem(LANGUAGE_KEY, next);
        } catch {
          /* Keep playing without persistence. */
        }
      },
    }),
    [locale],
  );
  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}
export const useI18n = () => useContext(LocaleContext);
export function LanguageSwitch() {
  const { locale, setLocale } = useI18n();
  return (
    <button
      className="language-switch"
      type="button"
      aria-label={locale === 'zh' ? 'Switch to English' : '切换为中文'}
      onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
    >
      <span lang="zh-CN" className={locale === 'zh' ? 'active' : ''}>
        中
      </span>
      <span aria-hidden="true"> / </span>
      <span lang="en" className={locale === 'en' ? 'active' : ''}>
        EN
      </span>
    </button>
  );
}
