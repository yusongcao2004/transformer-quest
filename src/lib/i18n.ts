import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Localized } from '../types';

export type Lang = 'en' | 'zh';

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

function langFromUrl(): Lang | null {
  if (typeof window === 'undefined') return null;
  const value = new URLSearchParams(window.location.search).get('lang');
  return value === 'en' || value === 'zh' ? value : null;
}

export function syncDocumentLang(lang: Lang) {
  if (typeof document !== 'undefined') document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
}

export const useLangStore = create<LangState>()(
  persist((set) => ({ lang: 'en', setLang: (lang) => set({ lang }) }), {
    name: 'transformer-quest-lang',
    // A ?lang= link wins over whatever this browser saved last time.
    merge: (persisted, current) => ({ ...current, ...(persisted as Partial<LangState>), ...(langFromUrl() ? { lang: langFromUrl()! } : {}) })
  })
);

export function useI18n() {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const t = (en: string, zh: string) => (lang === 'zh' ? zh : en);
  const tl = (text: Localized) => text[lang];
  return { lang, setLang, t, tl };
}
