import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { translateEn } from "@/i18n/en"
import { translateKk } from "@/i18n/kk"

export type Locale = "ru" | "kk" | "en"

type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (text: string) => string
}

const I18nContext = createContext<I18nValue | null>(null)
const STORAGE_KEY = "anketa-lang"

function readLocale(): Locale {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === "kk" || value === "en" || value === "ru") return value
  } catch {
    /* private mode */
  }
  return "ru"
}

function translate(locale: Locale, text: string) {
  if (locale === "kk") return translateKk(text)
  if (locale === "en") return translateEn(text)
  return text
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = translate(locale, "RedMaya · Анкета команды")
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      /* private mode */
    }
  }, [locale])

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale: setLocaleState,
      t: (text) => translate(locale, text),
    }),
    [locale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error("useI18n must be used inside I18nProvider")
  return value
}
