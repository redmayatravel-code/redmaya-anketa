import { Button } from "@/components/ui/button"
import { useI18n, type Locale } from "@/i18n"
import { cn } from "@/lib/utils"

function LangButton({
  locale,
  current,
  onSelect,
  children,
}: {
  locale: Locale
  current: Locale
  onSelect: (locale: Locale) => void
  children: string
}) {
  const selected = current === locale
  return (
    <Button
      type="button"
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      className={cn(
        "h-10 px-3",
        !selected && "border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white",
      )}
      onClick={() => onSelect(locale)}
    >
      {children}
    </Button>
  )
}

export function LangSwitch() {
  const { locale, setLocale, t } = useI18n()
  return (
    <div className="flex shrink-0 flex-wrap justify-end gap-2" role="group" aria-label={t("Язык")}>
      <LangButton locale="ru" current={locale} onSelect={setLocale}>
        Рус
      </LangButton>
      <LangButton locale="kk" current={locale} onSelect={setLocale}>
        Қаз
      </LangButton>
      <LangButton locale="en" current={locale} onSelect={setLocale}>
        EN
      </LangButton>
    </div>
  )
}
