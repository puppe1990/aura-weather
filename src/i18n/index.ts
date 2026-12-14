import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { resources } from './resources'

export const LANGUAGE_STORAGE_KEY = 'aura_weather_lang'

function detectLanguage(): string {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (saved === 'en' || saved === 'pt-BR') {
      return saved
    }
  } catch {
    // ignore storage errors
  }
  const browser = typeof navigator !== 'undefined' ? navigator.language : 'en'
  return browser.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en'
}

const TITLES: Record<string, string> = {
  en: 'Aura Weather — Atmospheric Forecast & Radar',
  'pt-BR': 'Aura Weather — Previsão e radar',
}

function applyDocumentLanguage(language: string): void {
  if (typeof document === 'undefined') {
    return
  }
  document.documentElement.lang = language
  document.title = TITLES[language] ?? document.title
}

i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['en', 'pt-BR'],
  nsSeparator: false,
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (language) => {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // ignore storage errors
  }
  applyDocumentLanguage(language)
})

applyDocumentLanguage(i18n.language)

export default i18n
