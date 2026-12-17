import { type ComponentProps, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

export function Hint({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const text = typeof children === "string" ? t(children.trim()) : children
  return <p className="text-sm text-muted-foreground">{text}</p>
}

export function describedBy(id: string, hint: boolean, error: boolean) {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean)
  return ids.length ? ids.join(" ") : undefined
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>
        {t(label)}
        {required ? (
          <>
            <span className="text-destructive" aria-hidden="true">
              {" "}
              *
            </span>
            <span className="sr-only"> {t("обязательно")}</span>
          </>
        ) : null}
      </Label>
      {hint ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {t(hint)}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          {t(error)}
        </p>
      ) : null}
    </div>
  )
}

export function TextField({ className, ...props }: ComponentProps<typeof Input>) {
  return <Input className={cn("h-10 text-base md:text-base", className)} {...props} />
}

export function Chip({
  pressed,
  onClick,
  children,
  className,
}: {
  pressed: boolean
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <Button
      type="button"
      variant={pressed ? "default" : "outline"}
      aria-pressed={pressed}
      className={cn("h-10 px-3", className)}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

export function ChipRow({
  label,
  hint,
  ariaLabel,
  children,
}: {
  label?: string
  hint?: string
  ariaLabel: string
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="space-y-2">
      {label ? <p className="text-sm font-medium">{t(label)}</p> : null}
      {hint ? <p className="text-sm text-muted-foreground">{t(hint)}</p> : null}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t(ariaLabel)}>
        {children}
      </div>
    </div>
  )
}

export function ChipGroup({
  label,
  hint,
  ariaLabel,
  options,
  value,
  values,
  labels,
  onChange,
  onToggle,
}: {
  label?: string
  hint?: string
  ariaLabel: string
  options: readonly string[]
  value?: string
  values?: readonly string[]
  labels?: Record<string, string>
  onChange?: (value: string) => void
  onToggle?: (value: string) => void
}) {
  const { t } = useI18n()
  const multi = Boolean(onToggle)
  return (
    <ChipRow label={label} hint={hint} ariaLabel={ariaLabel}>
      {options.map((option) => (
        <Chip
          key={option}
          pressed={multi ? Boolean(values?.includes(option)) : value === option}
          onClick={() => {
            if (multi) onToggle?.(option)
            else onChange?.(value === option ? "" : option)
          }}
        >
          {t(labels?.[option] ?? option)}
        </Chip>
      ))}
    </ChipRow>
  )
}

export function CountControl({
  value,
  onChange,
  min = 0,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
}) {
  const { t } = useI18n()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium">{t("Количество")}</span>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-10 px-0"
        aria-label={t("Меньше")}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </Button>
      <span className="min-w-6 text-center text-sm font-medium tabular-nums">{value}</span>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-10 px-0"
        aria-label={t("Больше")}
        onClick={() => onChange(value + 1)}
      >
        +
      </Button>
    </div>
  )
}

export function QtyRow({
  qty,
  onQty,
  onRemove,
}: {
  qty: number
  onQty: (qty: number) => void
  onRemove: () => void
}) {
  const { t } = useI18n()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium">{t("Количество")}</span>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-10 px-0"
        aria-label={t("Меньше")}
        disabled={qty <= 1}
        onClick={() => onQty(qty - 1)}
      >
        −
      </Button>
      <span className="min-w-6 text-center text-sm font-medium tabular-nums">{qty}</span>
      <Button
        type="button"
        variant="outline"
        className="h-10 w-10 px-0"
        aria-label={t("Больше")}
        onClick={() => onQty(qty + 1)}
      >
        +
      </Button>
      <Button type="button" variant="ghost" className="h-10 px-3" onClick={onRemove}>
        {t("Убрать")}
      </Button>
    </div>
  )
}
