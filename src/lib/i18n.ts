import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Localized } from '../types';

export type Lang = 'en' | 'zh';

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: 'en', setLang: (lang) => set({ lang }) }), {
    name: 'transformer-quest-lang'
  })
);

export function useI18n() {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const t = (en: string, zh: string) => (lang === 'zh' ? zh : en);
  const tl = (text: Localized) => text[lang];
  return { lang, setLang, t, tl };
}
