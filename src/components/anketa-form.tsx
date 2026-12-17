import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { EquipmentFields } from "@/components/equipment-fields"
import { ChipGroup, describedBy, Field, Hint, TextField } from "@/components/form-bits"
import { LangSwitch } from "@/components/lang-switch"
import { MediaFields } from "@/components/media-fields"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"
import {
  CATALOG,
  DRIVER_ROLES,
  GUIDE_ROLES,
  KITCHEN_ROLES,
  LANGUAGES,
  LEVELS,
  PATH_CHOICES,
  SKILLS,
  SMOKE_OPTIONS,
  YES_NO,
  formatAnswers,
  initialAnswers,
  isDriverPath,
  isDriverWithCar,
  validate,
  type Answers,
  type CountKey,
  type FormPath,
  type Problem,
  type RowItem,
  type RowKey,
} from "@/lib/anketa"
import { PLACE_GROUPS } from "@/lib/places"

function problemMessage(problems: Problem[], id: string) {
  return problems.find((problem) => problem.id === id)?.message
}

function RoleButtons({
  items,
  current,
  onPick,
}: {
  items: ReadonlyArray<{ name: string; text: string }>
  current: string
  onPick: (name: string) => void
}) {
  const { t } = useI18n()
  return (
    <div className="space-y-2">
      {items.map((role) => {
        const selected = current === role.name
        return (
          <Button
            key={role.name}
            type="button"
            variant={selected ? "default" : "secondary"}
            aria-pressed={selected}
            className="h-auto min-h-10 w-full justify-start px-3 py-3 text-left whitespace-normal"
            onClick={() => onPick(role.name)}
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-medium">{t(role.name)}</span>
              <span className={cn("text-sm font-normal", selected ? "text-primary-foreground/85" : "text-muted-foreground")}>
                {t(role.text)}
              </span>
            </span>
          </Button>
        )
      })}
    </div>
  )
}

export function AnketaForm() {
  const [answers, setAnswers] = useState<Answers>(initialAnswers)
  const [custom, setCustom] = useState("")
  const [placeQuery, setPlaceQuery] = useState("")
  const [problems, setProblems] = useState<Problem[]>([])
  const [sending, setSending] = useState(false)
  const [cooldown, setCooldown] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const { t, locale } = useI18n()
  const pendingScroll = useRef<{ id: string; block: ScrollLogicalPosition } | null>(null)
  const cooldownTimer = useRef<number | null>(null)
  const [scrollTick, setScrollTick] = useState(0)

  useEffect(() => {
    return () => {
      if (cooldownTimer.current !== null) window.clearTimeout(cooldownTimer.current)
    }
  }, [])

  const path = answers.path
  const showRest = Boolean(path)
  const withCar = isDriverWithCar(path)
  const driverLike = isDriverPath(path)
  const isGuide = path === "guide"
  const isKitchen = path === "kitchen"
  const showGuideJobs = driverLike || isGuide
  const showGuideExtra = isGuide || (driverLike && Boolean(answers.roleGuide))
  const showPlaces = driverLike || isGuide

  const nav = useMemo(() => {
    const items: Array<[string, string]> = [["path", "Выберите форму"]]
    if (!showRest) return items
    items.push(["who", "Кто вы"])
    if (withCar) items.push(["vehicle", "Машина"])
    items.push(["skills", "Что умеете"])
    items.push(["media", "Есть дрон"])
    if (showGuideExtra) items.push(["tour", "Экскурсия"])
    if (showPlaces) items.push(["places", "В какие места были"])
    if (withCar) {
      items.push(["gear", "Снаряжение"])
      items.push(["extra", "Другое"])
    }
    items.push(["result", "Отправить"])
    return items
  }, [showRest, withCar, showGuideExtra, showPlaces])

  useEffect(() => {
    const request = pendingScroll.current
    if (!request) return
    pendingScroll.current = null
    document.getElementById(request.id)?.scrollIntoView({ behavior: "smooth", block: request.block })
  }, [scrollTick])

  useEffect(() => {
    setProblems((current) => (current.length ? validate(answers, t) : current))
  }, [locale, answers, t])

  function rememberScroll(id: string, block: ScrollLogicalPosition = "center") {
    pendingScroll.current = { id, block }
    setScrollTick((tick) => tick + 1)
  }

  function clearProblem(id: string) {
    setProblems((current) => current.filter((problem) => problem.id !== id))
  }

  function setPath(next: FormPath) {
    setAnswers((current) => {
      const pathNext = current.path === next ? "" : next
      return {
        ...current,
        path: pathNext,
        roleDriver: isDriverPath(pathNext) ? current.roleDriver : "",
        roleGuide: isDriverPath(pathNext) || pathNext === "guide" ? current.roleGuide : "",
        roleKitchen: pathNext === "kitchen" ? current.roleKitchen : "",
      }
    })
    clearProblem("paths")
  }

  function setText(
    key:
      | "first"
      | "last"
      | "phone"
      | "urgent"
      | "email"
      | "car"
      | "year"
      | "color"
      | "plate"
      | "tire"
      | "started"
      | "aidWhen"
      | "groupFrom"
      | "groupTo",
    value: string,
  ) {
    setAnswers((current) => ({ ...current, [key]: value }))
    if (key === "first" || key === "last" || key === "email") clearProblem(key)
  }

  function patchRow<K extends RowKey>(key: K, index: number, patch: Partial<RowItem<K>>, problemId: string) {
    setAnswers((current) => {
      const next = current[key].map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
      return { ...current, [key]: next } as Answers
    })
    clearProblem(problemId)
  }

  function addRow<K extends RowKey>(key: K, row: RowItem<K>, idPrefix: string) {
    const index = answers[key].length
    setAnswers((current) => ({ ...current, [key]: [...current[key], row] }) as Answers)
    setProblems([])
    rememberScroll(`${idPrefix}-${index}`)
  }

  function removeRow<K extends RowKey>(key: K, index: number) {
    setAnswers((current) => ({ ...current, [key]: current[key].filter((_, itemIndex) => itemIndex !== index) }) as Answers)
    setProblems([])
  }

  function setCount(key: CountKey, value: number) {
    setAnswers((current) => ({ ...current, [key]: value }))
  }

  function toggleSkill(name: string) {
    setAnswers((current) => ({
      ...current,
      skills: current.skills.includes(name)
        ? current.skills.filter((item) => item !== name)
        : [...current.skills, name],
    }))
  }

  function toggleTourLang(name: string) {
    setAnswers((current) => ({
      ...current,
      tourLangs: current.tourLangs.includes(name)
        ? current.tourLangs.filter((item) => item !== name)
        : [...current.tourLangs, name],
    }))
  }

  function togglePlace(name: string) {
    setAnswers((current) => ({
      ...current,
      places: current.places.includes(name)
        ? current.places.filter((item) => item !== name)
        : [...current.places, name],
    }))
  }

  function addLanguage(name: string) {
    let added = false
    setAnswers((current) => {
      if (current.langs.some((item) => item.name === name)) return current
      added = true
      return { ...current, langs: [...current.langs, { name, level: "" }] }
    })
    if (!added) {
      document.getElementById(`lang-${name}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    rememberScroll(`lang-${name}`)
  }

  function setLevel(index: number, level: string) {
    setAnswers((current) => ({
      ...current,
      langs: current.langs.map((item, itemIndex) => (itemIndex === index ? { ...item, level } : item)),
    }))
  }

  function removeLanguage(index: number) {
    setAnswers((current) => ({
      ...current,
      langs: current.langs.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  function addGear(name: string, source: "custom" | "catalog") {
    const trimmed = name.trim()
    if (!trimmed) return
    setAnswers((current) => {
      const index = current.gear.findIndex((item) => item.name.toLowerCase() === trimmed.toLowerCase())
      const gear =
        index >= 0
          ? current.gear.map((item, itemIndex) => (itemIndex === index ? { ...item, qty: item.qty + 1 } : item))
          : [...current.gear, { name: trimmed, qty: 1 }]
      return { ...current, gear }
    })
    if (source === "custom") setCustom("")
    rememberScroll("added", "nearest")
    if (source === "custom") window.setTimeout(() => document.getElementById("custom")?.focus(), 0)
  }

  function changeGear(index: number, delta: number) {
    setAnswers((current) => ({
      ...current,
      gear: current.gear.flatMap((item, itemIndex) => {
        if (itemIndex !== index) return [item]
        const qty = item.qty + delta
        return qty < 1 ? [] : [{ ...item, qty }]
      }),
    }))
  }

  function showProblems(nextProblems: Problem[]) {
    setProblems(nextProblems)
    toast.error(nextProblems[0]?.message ?? t("Заполните обязательные поля"))
    window.setTimeout(() => {
      const node = document.getElementById(nextProblems[0]?.id ?? "")
      node?.scrollIntoView({ behavior: "smooth", block: "center" })
      const field = node instanceof HTMLInputElement ? node : node?.querySelector("input, textarea, button")
      if (field instanceof HTMLElement) field.focus()
    }, 0)
  }

  function prepare() {
    const nextProblems = validate(answers, t)
    if (nextProblems.length) {
      showProblems(nextProblems)
      return null
    }
    setProblems([])
    return formatAnswers(answers, t, locale)
  }

  function startCooldown() {
    setCooldown(true)
    if (cooldownTimer.current !== null) window.clearTimeout(cooldownTimer.current)
    cooldownTimer.current = window.setTimeout(() => {
      setCooldown(false)
      cooldownTimer.current = null
    }, 2000)
  }

  async function submitAnswers() {
    if (sending || cooldown) return
    const text = prepare()
    if (!text) return
    setSending(true)
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers, lang: locale, text }),
      })
      if (!response.ok) {
        let code = ""
        try {
          const body = (await response.json()) as { error?: string }
          code = body.error ?? ""
        } catch {
          /* ignore */
        }
        if (response.status === 503 || code === "storage" || code === "unconfigured") {
          throw new Error("storage")
        }
        throw new Error("save")
      }
      setSuccessOpen(true)
      startCooldown()
    } catch (error) {
      toast.error(
        t(
          error instanceof Error && error.message === "storage"
            ? "На сервере не настроено сохранение. Проверьте ADMIN_PASSWORD и GitHub в Vercel."
            : "Не удалось сохранить. Проверьте сеть и попробуйте ещё раз.",
        ),
      )
    } finally {
      setSending(false)
    }
  }

  function gearQty(name: string) {
    return answers.gear.find((item) => item.name.toLowerCase() === name.toLowerCase())?.qty ?? 0
  }

  const placeQueryLower = placeQuery.trim().toLowerCase()

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="bg-header text-white">
        <div className="mx-auto flex max-w-3xl items-start justify-between gap-4 px-4 py-6 md:px-6">
          <div className="min-w-0">
            <h1 className="text-lg font-medium leading-tight">{t("RedMaya · Анкета команды")}</h1>
            <p className="mt-2 text-sm text-header-muted">
              {t("Сначала выберите свою форму. В конце нажмите «Отправить».")}
            </p>
          </div>
          <LangSwitch />
        </div>
      </header>

      <nav className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-2 px-4 py-2 md:px-6">
          {nav.map(([id, label]) => (
            <Button
              key={id}
              type="button"
              variant="ghost"
              className="h-10 px-3"
              onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              {t(label)}
            </Button>
          ))}
        </div>
      </nav>

      <main className="anketa-main mx-auto max-w-3xl space-y-4 px-4 py-4 md:px-6 md:py-6">
        <Card id="path" className="scroll-mt-16 overflow-visible">
          <CardHeader>
            <h2 className="text-base font-medium leading-snug">{t("Выберите форму")}</h2>
            <CardDescription>
              {t("Четыре разные анкеты. У водителя без авто, гида и повара нет вопросов про машину.")}
            </CardDescription>
          </CardHeader>
          <CardContent id="paths" className="space-y-2">
            {PATH_CHOICES.map((choice) => {
              const selected = path === choice.id
              return (
                <Button
                  key={choice.id}
                  type="button"
                  variant={selected ? "default" : "secondary"}
                  aria-pressed={selected}
                  className="h-auto min-h-10 w-full justify-start px-3 py-3 text-left whitespace-normal"
                  onClick={() => setPath(choice.id)}
                >
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="font-medium">{t(choice.name)}</span>
                    <span className={cn("text-sm font-normal", selected ? "text-primary-foreground/85" : "text-muted-foreground")}>
                      {t(choice.text)}
                    </span>
                  </span>
                </Button>
              )
            })}
            {problemMessage(problems, "paths") ? (
              <p className="text-sm text-destructive" role="alert">
                {problemMessage(problems, "paths")}
              </p>
            ) : null}
          </CardContent>
        </Card>

        {showRest ? (
          <>
            <Card id="who" className="scroll-mt-16 overflow-visible">
              <CardHeader>
                <h2 className="text-base font-medium leading-snug">{t("Кто вы")}</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field id="first" label={t("Имя")} required error={problemMessage(problems, "first")}>
                    <TextField
                      id="first"
                      name="given-name"
                      autoComplete="given-name"
                      placeholder={t("Как в паспорте")}
                      value={answers.first}
                      aria-invalid={Boolean(problemMessage(problems, "first"))}
                      aria-describedby={describedBy("first", false, Boolean(problemMessage(problems, "first")))}
                      onChange={(event) => setText("first", event.target.value)}
                    />
                  </Field>
                  <Field id="last" label={t("Фамилия")} required error={problemMessage(problems, "last")}>
                    <TextField
                      id="last"
                      name="family-name"
                      autoComplete="family-name"
                      placeholder={t("Как в паспорте")}
                      value={answers.last}
                      aria-invalid={Boolean(problemMessage(problems, "last"))}
                      aria-describedby={describedBy("last", false, Boolean(problemMessage(problems, "last")))}
                      onChange={(event) => setText("last", event.target.value)}
                    />
                  </Field>
                </div>

                <Field id="phone" label={t("Телефон WhatsApp")}>
                  <TextField
                    id="phone"
                    name="tel"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+7"
                    value={answers.phone}
                    onChange={(event) => setText("phone", event.target.value)}
                  />
                </Field>

                <Field
                  id="urgent"
                  label={t("Дополнительный телефон для срочной связи")}
                  hint={t(
                    "Если основной телефон выключен. Можно указать близкого человека. Этот номер конфиденциальный: RedMaya его не публикует.",
                  )}
                >
                  <TextField
                    id="urgent"
                    name="urgent-tel"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    placeholder="+7"
                    aria-describedby={describedBy("urgent", true, false)}
                    value={answers.urgent}
                    onChange={(event) => setText("urgent", event.target.value)}
                  />
                </Field>

                <Field id="email" label={t("Email, если есть")} error={problemMessage(problems, "email")}>
                  <TextField
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={t("можно оставить пустым")}
                    value={answers.email}
                    aria-invalid={Boolean(problemMessage(problems, "email"))}
                    aria-describedby={describedBy("email", false, Boolean(problemMessage(problems, "email")))}
                    onChange={(event) => setText("email", event.target.value)}
                  />
                </Field>

                <Field id="started" label={t("В туризме с какого года")}>
                  <TextField
                    id="started"
                    inputMode="numeric"
                    placeholder="2020"
                    value={answers.started}
                    onChange={(event) => setText("started", event.target.value)}
                  />
                </Field>

                {driverLike ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t("Должность водителя")}</h3>
                    <Hint>{t("Одна должность. Прочитайте описание и нажмите свою.")}</Hint>
                    <RoleButtons
                      items={DRIVER_ROLES}
                      current={answers.roleDriver}
                      onPick={(name) =>
                        setAnswers((current) => ({
                          ...current,
                          roleDriver: current.roleDriver === name ? "" : name,
                        }))
                      }
                    />
                  </div>
                ) : null}

                {showGuideJobs ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t("Должность гида")}</h3>
                    <Hint>
                      {driverLike
                        ? t("Если вы ещё и гид по туру, отметьте это здесь.")
                        : t("Выберите должность гида.")}
                    </Hint>
                    <RoleButtons
                      items={GUIDE_ROLES}
                      current={answers.roleGuide}
                      onPick={(name) =>
                        setAnswers((current) => ({
                          ...current,
                          roleGuide: current.roleGuide === name ? "" : name,
                        }))
                      }
                    />
                  </div>
                ) : null}

                {isKitchen ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium">{t("Должность")}</h3>
                    <Hint>{t("Повар, помощник или мастер лагеря.")}</Hint>
                    <RoleButtons
                      items={KITCHEN_ROLES}
                      current={answers.roleKitchen}
                      onPick={(name) =>
                        setAnswers((current) => ({
                          ...current,
                          roleKitchen: current.roleKitchen === name ? "" : name,
                        }))
                      }
                    />
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {withCar ? (
              <Card id="vehicle" className="scroll-mt-16 overflow-visible">
                <CardHeader>
                  <h2 className="text-base font-medium leading-snug">{t("Машина")}</h2>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field id="car" label={t("Марка")}>
                      <TextField id="car" placeholder="Toyota Fortuner" value={answers.car} onChange={(event) => setText("car", event.target.value)} />
                    </Field>
                    <Field id="year" label={t("Год")}>
                      <TextField id="year" inputMode="numeric" placeholder="2014" value={answers.year} onChange={(event) => setText("year", event.target.value)} />
                    </Field>
                    <Field id="color" label={t("Цвет")}>
                      <TextField id="color" placeholder={t("Белый")} value={answers.color} onChange={(event) => setText("color", event.target.value)} />
                    </Field>
                    <Field id="plate" label={t("Номер")}>
                      <TextField id="plate" placeholder="012 BER 12" value={answers.plate} onChange={(event) => setText("plate", event.target.value)} />
                    </Field>
                    <Field id="tire" label={t("Размер колеса")}>
                      <TextField id="tire" placeholder="265/70/17" value={answers.tire} onChange={(event) => setText("tire", event.target.value)} />
                    </Field>
                  </div>
                  <ChipGroup
                    label={t("Зимние шины")}
                    ariaLabel={t("Зимние шины")}
                    options={YES_NO}
                    value={answers.winter}
                    onChange={(winter) => setAnswers((current) => ({ ...current, winter }))}
                  />
                </CardContent>
              </Card>
            ) : null}

            <Card id="skills" className="scroll-mt-16 overflow-visible">
              <CardHeader>
                <h2 className="text-base font-medium leading-snug">{t("Что умеете")}</h2>
                <CardDescription>{t("Одна кнопка в строке. Нажмите ещё раз, чтобы снять.")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {driverLike ? (
                  <ChipGroup
                    label={t("Умения")}
                    ariaLabel={t("Умения")}
                    options={SKILLS}
                    values={answers.skills}
                    onToggle={toggleSkill}
                  />
                ) : null}

                <div className="space-y-2">
                  <ChipGroup
                    label={t("Какие языки знаете")}
                    hint={t("Это отдельно от языка экскурсии. У каждого языка выберите уровень.")}
                    ariaLabel={t("Какие языки знаете")}
                    options={LANGUAGES}
                    values={answers.langs.map((item) => item.name)}
                    onToggle={addLanguage}
                  />
                  <div className="space-y-3">
                    {answers.langs.map((item, index) => (
                      <div key={item.name} id={`lang-${item.name}`} className="space-y-2 rounded-lg bg-muted/60 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium">{t(item.name)}</p>
                          <Button type="button" variant="ghost" className="h-10" onClick={() => removeLanguage(index)}>
                            {t("Убрать")}
                          </Button>
                        </div>
                        <ChipGroup
                          label={t("Выберите уровень")}
                          ariaLabel={t("Выберите уровень")}
                          options={LEVELS}
                          value={item.level}
                          onChange={(level) => setLevel(index, level)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <ChipGroup
                  label={t("Курение")}
                  ariaLabel={t("Курение")}
                  options={SMOKE_OPTIONS}
                  value={answers.smoke}
                  onChange={(smoke) => setAnswers((current) => ({ ...current, smoke }))}
                />

                {withCar ? (
                  <ChipGroup
                    label={t("Курение в машине")}
                    ariaLabel={t("Курение в машине")}
                    options={YES_NO}
                    value={answers.smokeCar}
                    onChange={(smokeCar) => setAnswers((current) => ({ ...current, smokeCar }))}
                  />
                ) : null}

                <ChipGroup
                  label={t("Вейп / электронная сигарета")}
                  ariaLabel={t("Вейп / электронная сигарета")}
                  options={YES_NO}
                  value={answers.vape}
                  onChange={(vape) => setAnswers((current) => ({ ...current, vape }))}
                />
              </CardContent>
            </Card>

            <Card id="media" className="scroll-mt-16 overflow-visible">
              <CardContent>
                <MediaFields
                  drones={answers.drones ?? []}
                  cameras={answers.cameras ?? []}
                  droneLevel={answers.droneLevel ?? ""}
                  cameraLevel={answers.cameraLevel ?? ""}
                  onDrones={(drones) => setAnswers((current) => ({ ...current, drones }))}
                  onCameras={(cameras) => setAnswers((current) => ({ ...current, cameras }))}
                  onDroneLevel={(droneLevel) => setAnswers((current) => ({ ...current, droneLevel }))}
                  onCameraLevel={(cameraLevel) => setAnswers((current) => ({ ...current, cameraLevel }))}
                />
              </CardContent>
            </Card>

            {showGuideExtra ? (
              <Card id="tour" className="scroll-mt-16 overflow-visible">
                <CardHeader>
                  <h2 className="text-base font-medium leading-snug">{t("Экскурсия")}</h2>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ChipGroup
                    label={t("На каком языке реально проводите экскурсию")}
                    hint={t("Можно несколько. Это язык, на котором вы ведёте группу, а не уровень знания.")}
                    ariaLabel={t("На каком языке реально проводите экскурсию")}
                    options={LANGUAGES}
                    values={answers.tourLangs}
                    onToggle={toggleTourLang}
                  />

                  <div className="space-y-2">
                    <ChipGroup
                      label={t("Первая помощь")}
                      hint={t("Проходили курс? Если да, напишите когда.")}
                      ariaLabel={t("Первая помощь")}
                      options={YES_NO}
                      value={answers.aidCourse}
                      onChange={(aidCourse) =>
                        setAnswers((current) => ({
                          ...current,
                          aidCourse,
                          aidWhen: aidCourse === "Да" ? current.aidWhen : "",
                        }))
                      }
                    />
                    {answers.aidCourse === "Да" ? (
                      <TextField
                        id="aidWhen"
                        placeholder={t("Когда, например 2024")}
                        value={answers.aidWhen}
                        onChange={(event) => setText("aidWhen", event.target.value)}
                      />
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">{t("С каким размером группы спокойно работаете")}</p>
                    <Hint>{t("Напишите сами: от скольких и до скольких человек. Например от 4 до 12.")}</Hint>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <Field id="groupFrom" label={t("От")}>
                        <TextField
                          id="groupFrom"
                          inputMode="numeric"
                          placeholder="4"
                          value={answers.groupFrom}
                          onChange={(event) => setText("groupFrom", event.target.value)}
                        />
                      </Field>
                      <Field id="groupTo" label={t("До")}>
                        <TextField
                          id="groupTo"
                          inputMode="numeric"
                          placeholder="12"
                          value={answers.groupTo}
                          onChange={(event) => setText("groupTo", event.target.value)}
                        />
                      </Field>
                    </div>
                  </div>

                  <ChipGroup
                    label={t("Есть удостоверение гида")}
                    ariaLabel={t("Есть удостоверение гида")}
                    options={YES_NO}
                    value={answers.guideCert}
                    onChange={(guideCert) => setAnswers((current) => ({ ...current, guideCert }))}
                  />
                </CardContent>
              </Card>
            ) : null}

            {showPlaces ? (
              <Card id="places" className="scroll-mt-16 overflow-visible">
                <CardHeader>
                  <h2 className="text-base font-medium leading-snug">
                    {t("В какие места были")}
                    {answers.places.length ? ` · ${answers.places.length}` : ""}
                  </h2>
                  <CardDescription>
                    {t("Список закрыт. Откройте его и отметьте галочкой места, в которых были.")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <TextField
                    id="placeFind"
                    placeholder={t("Найти место")}
                    value={placeQuery}
                    onChange={(event) => setPlaceQuery(event.target.value)}
                  />
                  <div className="max-h-[28rem] space-y-4 overflow-y-auto rounded-lg border p-3">
                    {PLACE_GROUPS.map((group) => {
                      const items = group.items.filter(
                        (name) => !placeQueryLower || name.toLowerCase().includes(placeQueryLower) || t(group.title).toLowerCase().includes(placeQueryLower),
                      )
                      if (!items.length) return null
                      return (
                        <section key={group.title} className="space-y-2">
                          <h3 className="text-sm font-medium">{t(group.title)}</h3>
                          <div className="space-y-1">
                            {items.map((name) => {
                              const checked = answers.places.includes(name)
                              const id = `place-${name}`
                              return (
                                <label key={name} htmlFor={id} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-muted/60">
                                  <input
                                    id={id}
                                    type="checkbox"
                                    className="size-4 accent-[var(--color-primary)]"
                                    checked={checked}
                                    onChange={() => togglePlace(name)}
                                  />
                                  <span className="text-sm">{name}</span>
                                </label>
                              )
                            })}
                          </div>
                        </section>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {withCar ? (
              <>
                <Card id="gear" className="scroll-mt-16 overflow-visible">
                  <CardHeader>
                    <h2 className="text-base font-medium leading-snug">{t("Снаряжение")}</h2>
                    <CardDescription>
                      {t("Если вещи разные, нажмите «Добавить ещё». Одинаковые считайте кнопками − и +.")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <EquipmentFields
                      answers={answers}
                      problems={problems}
                      patchRow={patchRow}
                      addRow={addRow}
                      removeRow={removeRow}
                      setCount={setCount}
                    />
                  </CardContent>
                </Card>

                <Card id="extra" className="scroll-mt-16 overflow-visible">
                  <CardHeader>
                    <h2 className="text-base font-medium leading-snug">{t("Другое снаряжение")}</h2>
                    <CardDescription>
                      {t("Кнопка только добавляет. Список сверху: «−» убирает лишнее нажатие, «+» добавляет ещё одну штуку.")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <section id="added" className="space-y-2">
                      <h3 className="text-sm font-medium">{t("Добавлено")}</h3>
                      {answers.gear.length ? (
                        <div className="space-y-2">
                          {answers.gear.map((item, index) => (
                            <div key={`${item.name}-${index}`} className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                              <p className="min-w-0 flex-1 text-sm font-medium break-words">{t(item.name)}</p>
                              <Button type="button" variant="outline" className="h-10 w-10 shrink-0" aria-label={t("Меньше")} onClick={() => changeGear(index, -1)}>
                                −
                              </Button>
                              <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                              <Button type="button" variant="outline" className="h-10 w-10 shrink-0" aria-label={t("Больше")} onClick={() => changeGear(index, 1)}>
                                +
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">{t("Пока пусто. Нажмите кнопку ниже.")}</p>
                      )}
                    </section>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <TextField
                        id="custom"
                        className="flex-1"
                        placeholder={t("Если этого нет в списке")}
                        value={custom}
                        onChange={(event) => setCustom(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault()
                            addGear(custom, "custom")
                          }
                        }}
                      />
                      <Button type="button" className="h-10 shrink-0" disabled={!custom.trim()} onClick={() => addGear(custom, "custom")}>
                        {t("Добавить")}
                      </Button>
                    </div>

                    {CATALOG.map((group) => (
                      <section key={group.title} className="space-y-2">
                        <h3 className="text-sm font-medium">{t(group.title)}</h3>
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((name) => {
                            const qty = gearQty(name)
                            return (
                              <Button
                                key={name}
                                type="button"
                                variant={qty ? "default" : "outline"}
                                className="h-10 max-w-full gap-2 px-3 whitespace-normal"
                                onClick={() => addGear(name, "catalog")}
                              >
                                <span className="min-w-0 break-words">{t(name)}</span>
                                {qty > 0 ? <Badge>{qty}</Badge> : null}
                              </Button>
                            )
                          })}
                        </div>
                      </section>
                    ))}
                  </CardContent>
                </Card>
              </>
            ) : null}

            <Card id="result" className="scroll-mt-16 overflow-visible">
              <CardHeader>
                <h2 className="text-base font-medium leading-snug">{t("Отправить")}</h2>
                <CardDescription>{t("Заявка сохранится у RedMaya.")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {problems.length ? (
                  <div className="space-y-2 rounded-lg bg-destructive/10 p-3" role="alert">
                    <p className="text-sm font-medium text-destructive">{t("Чтобы отправить, исправьте:")}</p>
                    <ul className="space-y-1">
                      {problems.map((problem) => (
                        <li key={problem.id}>
                          <Button
                            type="button"
                            variant="link"
                            className="h-auto px-0 text-sm text-destructive"
                            onClick={() => document.getElementById(problem.id)?.scrollIntoView({ behavior: "smooth", block: "center" })}
                          >
                            {problem.message}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="hidden md:block">
                  <Button
                    type="button"
                    className="h-11 w-full text-base"
                    disabled={sending || cooldown}
                    onClick={() => void submitAnswers()}
                  >
                    {sending ? t("Отправляем…") : t("Отправить")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </main>

      {showRest ? (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur md:hidden"
          style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto max-w-3xl">
            <Button
              type="button"
              className="h-11 w-full text-base"
              disabled={sending || cooldown}
              onClick={() => void submitAnswers()}
            >
              {sending ? t("Отправляем…") : t("Отправить")}
            </Button>
          </div>
        </div>
      ) : null}

      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Отправлено успешно")}</DialogTitle>
            <DialogDescription>{t("Заявка сохранена у RedMaya.")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" className="h-10" onClick={() => setSuccessOpen(false)}>
              {t("Понятно")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
