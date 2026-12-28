import en from '@/locales/en.json'
import vi from '@/locales/vi.json'
import i18n from 'i18next'

export const LANGUAGES = ['vi', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

const STORAGE_KEY = 'admin-language'

function detectLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored && (LANGUAGES as readonly string[]).includes(stored)) {
    return stored as Language
  }
  return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

// Initialised synchronously (resources are bundled) so that modules calling
// `t()` at load time — sidebar data, zod schemas, option lists — already get
// the active language. See main.tsx for the load order this relies on.
void i18n.init({
  resources: { en: { translation: en }, vi: { translation: vi } },
  lng: detectLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initAsync: false,
})

document.documentElement.lang = i18n.language

export function getLanguage(): Language {
  return i18n.language as Language
}

/**
 * Persists the language and reloads, because many labels are computed once
 * at module load and would otherwise stay in the previous language.
 */
export function setLanguage(language: Language) {
  if (language === getLanguage()) return
  localStorage.setItem(STORAGE_KEY, language)
  window.location.reload()
}

export default i18n
