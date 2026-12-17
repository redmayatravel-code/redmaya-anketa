import { useEffect, useRef, useState } from "react"
import { AdminCabinet } from "@/components/admin-cabinet"
import { AnketaForm } from "@/components/anketa-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Toaster } from "@/components/ui/sonner"
import { I18nProvider, useI18n } from "@/i18n"

function PasswordDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}) {
  const { t } = useI18n()
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) {
      setPassword("")
      setError("")
      setBusy(false)
    }
  }, [open])

  async function login() {
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (response.status === 503) {
        setError(t("Пароль ещё не задан на сервере"))
        return
      }
      if (!response.ok) {
        setError(t("Неверный пароль"))
        return
      }
      onSuccess()
      onOpenChange(false)
    } catch {
      setError(t("Неверный пароль"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Пароль")}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void login()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="admin-password">{t("Пароль")}</Label>
            <Input
              id="admin-password"
              type="password"
              autoFocus
              autoComplete="current-password"
              className="h-10 text-base"
              value={password}
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                setPassword(event.target.value)
                setError("")
              }}
            />
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="submit" className="h-10" disabled={busy || !password}>
              {busy ? t("Входим…") : t("Войти")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Shell() {
  const [admin, setAdmin] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const shortcutTicket = useRef(0)

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return
      const shortcut = (event.ctrlKey || event.metaKey) && (event.code === "KeyU" || event.key.toLowerCase() === "u")
      if (!shortcut) return
      event.preventDefault()
      event.stopPropagation()
      if (admin || passwordOpen) return
      const ticket = ++shortcutTicket.current
      void fetch("/api/submissions", { credentials: "same-origin" }).then((response) => {
        if (ticket !== shortcutTicket.current) return
        if (response.ok) setAdmin(true)
        else setPasswordOpen(true)
      }).catch(() => {
        if (ticket !== shortcutTicket.current) return
        setPasswordOpen(true)
      })
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [admin, passwordOpen])

  return (
    <>
      <div className={admin ? "hidden" : undefined} aria-hidden={admin}>
        <AnketaForm />
      </div>
      {admin ? (
        <AdminCabinet
          onClose={() => {
            setAdmin(false)
            setPasswordOpen(false)
          }}
          onUnauthorized={() => {
            shortcutTicket.current += 1
            setAdmin(false)
            setPasswordOpen(true)
          }}
        />
      ) : null}
      {!admin ? (
        <PasswordDialog
          open={passwordOpen}
          onOpenChange={setPasswordOpen}
          onSuccess={() => {
            shortcutTicket.current += 1
            setPasswordOpen(false)
            setAdmin(true)
          }}
        />
      ) : null}
    </>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <Shell />
      <Toaster />
    </I18nProvider>
  )
}
