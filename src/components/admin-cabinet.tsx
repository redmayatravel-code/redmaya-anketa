import { useCallback, useEffect, useState } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { LangSwitch } from "@/components/lang-switch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useI18n } from "@/i18n"
import { roleSummary, type Answers } from "@/lib/anketa"

type Submission = {
  id: string
  submittedAt: string
  lang: "ru" | "kk" | "en"
  answers: Answers
  text: string
}

function langLabel(lang: Submission["lang"]) {
  if (lang === "kk") return "Қаз"
  if (lang === "en") return "EN"
  return "Рус"
}

async function copyText(value: string) {
  await navigator.clipboard.writeText(value)
}

export function AdminCabinet({ onClose, onUnauthorized }: { onClose: () => void; onUnauthorized: () => void }) {
  const { t, locale } = useI18n()
  const [items, setItems] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Submission | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/submissions", { credentials: "same-origin" })
      if (response.status === 401) {
        onUnauthorized()
        return
      }
      if (!response.ok) throw new Error("load")
      const body = (await response.json()) as { submissions?: Submission[] }
      setItems(Array.isArray(body.submissions) ? body.submissions : [])
    } catch {
      toast.error(t("Не удалось открыть заявки"))
    } finally {
      setLoading(false)
    }
  }, [onUnauthorized, t])

  useEffect(() => {
    void load()
  }, [load])

  async function copy(value: string) {
    try {
      await copyText(value)
      toast.success(t("Скопировано"))
    } catch {
      toast.error(t("Не удалось скопировать"))
    }
  }

  function downloadJson() {
    if (!items.length) return
    try {
      const stamp = new Date().toISOString().slice(0, 10)
      const blob = new Blob([`${JSON.stringify(items, null, 2)}\n`], { type: "application/json;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `redmaya-submissions-${stamp}.json`
      link.click()
      URL.revokeObjectURL(url)
      toast.success(t("Файл скачан"))
    } catch {
      toast.error(t("Не удалось скачать"))
    }
  }

  function when(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso
    return date.toLocaleString(locale === "kk" ? "kk-KZ" : locale === "en" ? "en-GB" : "ru-RU", {
      dateStyle: "short",
      timeStyle: "short",
    })
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="bg-header text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="text-lg font-medium">{t("Кабинет заявок")}</h1>
            <Badge variant="secondary">{items.length}</Badge>
          </div>
          <LangSwitch />
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 md:px-6 md:py-6">
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="h-10 gap-2" disabled={!items.length} onClick={downloadJson}>
            <Download className="size-4" aria-hidden="true" />
            {t("Скачать JSON")}
          </Button>
          <Button type="button" variant="outline" className="h-10" disabled={!items.length} onClick={() => void copy(JSON.stringify(items, null, 2))}>
            {t("Скопировать все")}
          </Button>
          <Button type="button" variant="outline" className="h-10" onClick={() => void load()}>
            {t("Обновить")}
          </Button>
          <Button type="button" variant="ghost" className="h-10" onClick={onClose}>
            {t("Закрыть кабинет")}
          </Button>
        </div>

        {loading ? null : items.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Дата")}</TableHead>
                <TableHead>{t("Имя")}</TableHead>
                <TableHead>{t("Телефон")}</TableHead>
                <TableHead>{t("Должность")}</TableHead>
                <TableHead>{t("Язык")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...items].reverse().map((item) => {
                const name = `${item.answers?.first ?? ""} ${item.answers?.last ?? ""}`.trim()
                const roles = roleSummary(item.answers ?? { role: "", roleDriver: "", roleGuide: "", roleKitchen: "" })
                return (
                  <TableRow
                    key={item.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => setSelected(item)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        setSelected(item)
                      }
                    }}
                  >
                    <TableCell className="py-3 whitespace-nowrap">{when(item.submittedAt)}</TableCell>
                    <TableCell className="py-3">{name || "—"}</TableCell>
                    <TableCell className="py-3 whitespace-nowrap">{item.answers?.phone || "—"}</TableCell>
                    <TableCell className="py-3">
                      {roles
                        ? roles
                            .split("; ")
                            .map((part) => t(part))
                            .join("; ")
                        : "—"}
                    </TableCell>
                    <TableCell className="py-3">{langLabel(item.lang)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="text-sm text-muted-foreground">{t("Нет заявок")}</p>
        )}
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null) }}>
        <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("Подробности")}</DialogTitle>
            <DialogDescription>
              {selected ? `${selected.answers?.first ?? ""} ${selected.answers?.last ?? ""}`.trim() : ""}
            </DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="space-y-3">
              <p className="text-sm font-medium">{t("Текст анкеты")}</p>
              <pre className="max-h-48 overflow-auto rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap break-words">
                {selected.text || "—"}
              </pre>
              <p className="text-sm font-medium">{t("Все данные")}</p>
              <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap break-words">
                {JSON.stringify(selected, null, 2)}
              </pre>
            </div>
          ) : null}
          <DialogFooter className="flex-wrap gap-2">
            <Button
              type="button"
              className="h-10"
              disabled={!selected}
              onClick={() => selected && void copy(JSON.stringify(selected, null, 2))}
            >
              {t("Скопировать JSON")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={!selected?.text}
              onClick={() => selected && void copy(selected.text)}
            >
              {t("Скопировать текст")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
