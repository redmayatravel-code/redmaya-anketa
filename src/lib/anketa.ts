import { PLACE_GROUPS } from "@/lib/places"

export type FormPath = "driver" | "driverNoCar" | "guide" | "kitchen"

export const PATH_CHOICES = [
  {
    id: "driver" as const,
    name: "Водитель",
    text: "Есть машина: марка, номер, колёса и снаряжение авто. Если вы ещё и гид, это тоже можно отметить.",
  },
  {
    id: "driverNoCar" as const,
    name: "Водитель без авто",
    text: "Без своей машины. Должность водителя, умения и места. Машину и снаряжение авто не спрашиваем.",
  },
  {
    id: "guide" as const,
    name: "Гид",
    text: "Без машины. Для гида и лидера гидов.",
  },
  {
    id: "kitchen" as const,
    name: "Повар или помощник",
    text: "Без машины. Для повара, помощника и мастера лагеря.",
  },
] as const

export function isDriverWithCar(path: FormPath | "") {
  return path === "driver"
}

export function isDriverPath(path: FormPath | "") {
  return path === "driver" || path === "driverNoCar"
}

export const DRIVER_ROLES = [
  {
    name: "Ведущий водитель",
    text: "Ведёт группу, знает все маршруты Мангистау и выезжает сам.",
  },
  {
    name: "Самостоятельный водитель",
    text: "Группу не ведёт. Маршруты знает и едет сам.",
  },
  {
    name: "Водитель второй машины",
    text: "Маршруты знает, едет только дополнительной машиной.",
  },
  {
    name: "Помощник водителя",
    text: "Маршруты не знает, едет только дополнительной машиной.",
  },
  {
    name: "Стажёр",
    text: "Раньше в туры не ездил или ездил немного.",
  },
] as const

export const GUIDE_ROLES = [
  {
    name: "Гид",
    text: "Ведёт туристов на маршруте. Можно вместе с должностью водителя.",
  },
  {
    name: "Лидер гидов",
    text: "Отвечает за гидов в группе. Можно вместе с должностью водителя.",
  },
] as const

export const KITCHEN_ROLES = [
  { name: "Повар", text: "Готовит на туре." },
  { name: "Помощник повара", text: "Помогает повару на туре." },
  { name: "Мастер лагеря", text: "Отвечает за лагерь." },
] as const

/** @deprecated kept for old submissions in the admin cabinet */
export const ROLES = [...DRIVER_ROLES, ...GUIDE_ROLES, ...KITCHEN_ROLES] as const

export const SKILLS = [
  "Могу вести тур",
  "Знаю дорогу",
  "Умею готовить",
  "Только вторая машина",
] as const

export const LANGUAGES = [
  "Казахский",
  "Русский",
  "Английский",
  "Французский",
  "Немецкий",
  "Итальянский",
  "Китайский",
  "Японский",
  "Корейский",
  "Испанский",
  "Турецкий",
] as const

export const LEVELS = ["Родной", "Свободно", "Средний", "Базовый"] as const
export const PILOT_LEVELS = ["Базовый", "Средний", "Хорошо", "Профессиональный"] as const
export const SMOKE_OPTIONS = ["Не курю", "Курю"] as const
export const YES_NO = ["Нет", "Да"] as const
export const TENT_BRANDS = ["Теслин", "Геотек"] as const
export const TENT_CAPS = ["2", "3", "4"] as const
export const TENT_CAP_LABELS: Record<string, string> = {
  "2": "2 места",
  "3": "3 места",
  "4": "4 места",
}
export const SEASONS = ["Лето", "3 сезона", "Зима"] as const
export const PAD_KINDS = ["Самонадувающийся", "Пенный"] as const
export const SHADE_SIZES = [
  "2×2",
  "3×3",
  "3,6×3,6",
  "4×4",
  "4,2×4,2",
  "5×5",
  "6×6",
  "6×3",
] as const
export const CYLINDER_SIZES = ["3 кг", "4 кг", "5 кг", "6 кг", "8 кг", "10 кг", "12 кг"] as const
export const STARLINK_MODELS = ["Мини", "Стандарт"] as const
export const AWNING_SIZES = ["2×2", "2×2,5", "2,5×2,5", "2×3", "3×3"] as const

export const CATALOG = [
  { title: "Кухня", items: ["Посуда", "Казан", "Чайник", "Набор ножей"] },
  { title: "Свет и связь", items: ["Налобный фонарь"] },
  {
    title: "Машина",
    items: [
      "Экспедиционный багажник",
      "MOLLE-панель",
      "Экспедиционный ящик",
      "Лестница на крышу",
      "Домик на крыше",
      "Калитка запаски",
      "Лопата",
      "Сэнд-траки",
      "Трос",
      "Динамическая стропа",
      "Шаклы",
      "Лебёдка",
      "Хай-джек",
      "Домкрат",
      "Фаркоп",
      "Силовой бампер",
      "Запаска",
      "Ремкомплект шин",
      "Шноркель",
      "Люстра",
      "Силовые пороги",
      "Канистра для воды",
      "Канистра для топлива",
      "Насос для матраса",
      "Насос для воды",
      "Насос для шин",
      "Второй аккумулятор",
      "Солнечная панель",
    ],
  },
  { title: "Душ и туалет", items: ["Душ-палатка боковая", "Туалет-шатер", "Унитаз", "Биотуалет"] },
] as const

const CAR_GEAR = new Set((CATALOG.find((group) => group.title === "Машина")?.items ?? []) as string[])

export type LangPick = { name: string; level: string }
export type Tent = { brand: string; brandOther: string; capacity: string; qty: number }
export type Bag = { season: string; qty: number }
export type Pad = { kind: string; qty: number }
export type Shade = { brand: string; size: string; qty: number }
export type Kitchen = { people: string; qty: number }
export type Cylinder = { size: string; qty: number }
export type Thermos = { liters: string; qty: number }
export type Power = { brand: string; watts: string; qty: number }
export type Gen = { type: string; kw: string; qty: number }
export type Inverter = { kw: string; qty: number }
export type Box = { liters: string; length: string; width: string; qty: number }
export type Fridge = { brand: string; liters: string; qty: number }
export type Dated = { date: string; qty: number }
export type Radio = { brand: string; model: string; qty: number }
export type Starlink = { model: string; modelOther: string; qty: number }
export type Awning = { size: string; qty: number }
export type GearItem = { name: string; qty: number }
export type Drone = { brand: string; model: string; qty: number }
export type Camera = { brand: string; model: string }

export type Answers = {
  path: FormPath | ""
  first: string
  last: string
  phone: string
  urgent: string
  email: string
  car: string
  year: string
  color: string
  plate: string
  tire: string
  started: string
  /** legacy single role from older submissions */
  role: string
  roleDriver: string
  roleGuide: string
  roleKitchen: string
  skills: string[]
  langs: LangPick[]
  tourLangs: string[]
  places: string[]
  aidCourse: string
  aidWhen: string
  groupFrom: string
  groupTo: string
  guideCert: string
  smoke: string
  smokeCar: string
  vape: string
  winter: string
  drones: Drone[]
  cameras: Camera[]
  droneLevel: string
  cameraLevel: string
  tents: Tent[]
  bags: Bag[]
  pads: Pad[]
  shades: Shade[]
  kitchens: Kitchen[]
  cylinders: Cylinder[]
  thermoses: Thermos[]
  powers: Power[]
  gens: Gen[]
  inverters: Inverter[]
  boxes: Box[]
  fridges: Fridge[]
  aids: Dated[]
  extinguishers: Dated[]
  radios: Radio[]
  starlinks: Starlink[]
  awnings: Awning[]
  tableQty: number
  chairQty: number
  stoveQty: number
  cordQty: number
  thurayaQty: number
  spotQty: number
  blowerQty: number
  gear: GearItem[]
}

export type RowKey = {
  [K in keyof Answers]: Answers[K] extends ReadonlyArray<{ qty: number }> ? K : never
}[keyof Answers]

export type RowItem<K extends RowKey> = Answers[K][number]

export type CountKey =
  | "tableQty"
  | "chairQty"
  | "stoveQty"
  | "cordQty"
  | "thurayaQty"
  | "spotQty"
  | "blowerQty"

export type Problem = { id: string; message: string }

export function initialAnswers(): Answers {
  return {
    path: "",
    first: "",
    last: "",
    phone: "",
    urgent: "",
    email: "",
    car: "",
    year: "",
    color: "",
    plate: "",
    tire: "",
    started: "",
    role: "",
    roleDriver: "",
    roleGuide: "",
    roleKitchen: "",
    skills: [],
    langs: [],
    tourLangs: [],
    places: [],
    aidCourse: "",
    aidWhen: "",
    groupFrom: "",
    groupTo: "",
    guideCert: "",
    smoke: "",
    smokeCar: "",
    vape: "",
    winter: "",
    drones: [],
    cameras: [],
    droneLevel: "",
    cameraLevel: "",
    tents: [],
    bags: [],
    pads: [],
    shades: [],
    kitchens: [],
    cylinders: [],
    thermoses: [],
    powers: [],
    gens: [],
    inverters: [],
    boxes: [],
    fridges: [],
    aids: [],
    extinguishers: [],
    radios: [],
    starlinks: [],
    awnings: [],
    tableQty: 0,
    chairQty: 0,
    stoveQty: 0,
    cordQty: 0,
    thurayaQty: 0,
    spotQty: 0,
    blowerQty: 0,
    gear: [],
  }
}

export function roleSummary(answers: Pick<Answers, "role" | "roleDriver" | "roleGuide" | "roleKitchen">) {
  const parts = [answers.roleDriver, answers.roleGuide, answers.roleKitchen].filter(Boolean)
  if (parts.length) return parts.join("; ")
  return answers.role || ""
}

function joinParts(parts: Array<string | false | "">): string {
  return parts.filter(Boolean).join(", ")
}

function showDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "")
  return match ? `${match[3]}.${match[2]}.${match[1]}` : String(iso || "").trim()
}

export type Tr = (text: string) => string
export type LocaleCode = "ru" | "kk" | "en"

const identity: Tr = (text) => text

function fill(tr: Tr, template: string, value: string) {
  return tr(template).replaceAll("{n}", value).replaceAll("{date}", value)
}

function tentLine(item: Tent, tr: Tr = identity): string {
  const brand = item.brand ? tr(item.brand) : item.brandOther.trim()
  const parts = [brand, item.capacity ? fill(tr, "{n} места", item.capacity) : ""].filter(Boolean)
  return parts.length ? `${parts.join(", ")} × ${item.qty}` : ""
}

function bagLine(item: Bag, tr: Tr = identity): string {
  return item.season ? `${tr(item.season)} × ${item.qty}` : ""
}

function padLine(item: Pad, tr: Tr = identity): string {
  return item.kind ? `${tr(item.kind)} × ${item.qty}` : ""
}

function shadeLine(item: Shade): string {
  if (!item.brand.trim() && !item.size) return ""
  return `${joinParts([item.brand.trim(), item.size])} × ${item.qty}`
}

function kitchenLine(item: Kitchen, tr: Tr = identity, locale: LocaleCode = "ru"): string {
  if (!item.people.trim()) return ""
  const n = item.people.trim()
  const who =
    locale === "en" ? `for ${n} people` : locale === "kk" ? `${n} адамға` : fill(tr, "на {n} чел", n)
  return `${who} × ${item.qty}`
}

function cylinderLine(item: Cylinder, tr: Tr = identity): string {
  return item.size ? `${tr(item.size)} × ${item.qty}` : ""
}

function thermosLine(item: Thermos, tr: Tr = identity): string {
  return item.liters.trim() ? `${item.liters.trim()} ${tr("л")} × ${item.qty}` : ""
}

function powerLine(item: Power, tr: Tr = identity): string {
  if (!item.brand.trim() && !item.watts.trim()) return ""
  return `${joinParts([item.brand.trim(), item.watts.trim() ? `${item.watts.trim()} ${tr("Вт")}` : ""])} × ${item.qty}`
}

function genLine(item: Gen, tr: Tr = identity): string {
  if (!item.type.trim() && !item.kw.trim()) return ""
  return `${joinParts([item.type.trim(), item.kw.trim() ? `${item.kw.trim()} ${tr("кВт")}` : ""])} × ${item.qty}`
}

function inverterLine(item: Inverter, tr: Tr = identity): string {
  return item.kw.trim() ? `${item.kw.trim()} ${tr("кВт")} × ${item.qty}` : ""
}

function boxLine(item: Box, tr: Tr = identity): string {
  if (!item.liters.trim() && !item.length.trim() && !item.width.trim()) return ""
  return `${joinParts([
    item.liters.trim() ? `${item.liters.trim()} ${tr("л")}` : "",
    item.length.trim() ? `${tr("длина")} ${item.length.trim()} ${tr("см")}` : "",
    item.width.trim() ? `${tr("ширина")} ${item.width.trim()} ${tr("см")}` : "",
  ])} × ${item.qty}`
}

function fridgeLine(item: Fridge, tr: Tr = identity): string {
  if (!item.brand.trim() && !item.liters.trim()) return ""
  return `${joinParts([item.brand.trim(), item.liters.trim() ? `${item.liters.trim()} ${tr("л")}` : ""])} × ${item.qty}`
}

function datedLine(item: Dated, tr: Tr = identity): string {
  return item.date ? `${tr("годен до")} ${showDate(item.date)} × ${item.qty}` : ""
}

function radioLine(item: Radio): string {
  if (!item.brand.trim() && !item.model.trim()) return ""
  return `${joinParts([item.brand.trim(), item.model.trim()])} × ${item.qty}`
}

function starLine(item: Starlink, tr: Tr = identity): string {
  const model = item.model ? tr(item.model) : item.modelOther.trim()
  return model ? `${model} × ${item.qty}` : ""
}

function awningLine(item: Awning): string {
  return item.size ? `${item.size} × ${item.qty}` : ""
}

function pushGroup(blocks: string[], title: string, lines: string[]) {
  if (!lines.length) return
  blocks.push(title, ...lines.map((line) => `• ${line}`))
}

function groupSizeText(from: string, to: string, locale: LocaleCode) {
  if (!from && !to) return "—"
  if (locale === "en") return `from ${from || "—"} to ${to || "—"}`
  if (locale === "kk") return `${from || "—"}–${to || "—"}`
  return `от ${from || "—"} до ${to || "—"}`
}

function roleLine(answers: Answers, tr: Tr) {
  const parts = [
    answers.roleDriver
      ? `${tr(answers.roleDriver)} — ${tr(DRIVER_ROLES.find((item) => item.name === answers.roleDriver)?.text ?? "")}`
      : "",
    answers.roleGuide
      ? `${tr(answers.roleGuide)} — ${tr(GUIDE_ROLES.find((item) => item.name === answers.roleGuide)?.text ?? "")}`
      : "",
    answers.roleKitchen
      ? `${tr(answers.roleKitchen)} — ${tr(KITCHEN_ROLES.find((item) => item.name === answers.roleKitchen)?.text ?? "")}`
      : "",
  ].filter(Boolean)
  if (parts.length) return parts.join("; ")
  const legacy = ROLES.find((item) => item.name === answers.role)
  return legacy ? `${tr(legacy.name)} — ${tr(legacy.text)}` : "—"
}

export function formatAnswers(answers: Answers, tr: Tr = identity, locale: LocaleCode = "ru"): string {
  const path = answers.path
  const car = [answers.car, answers.year, answers.color, answers.plate]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(", ")
  const pathLabel = PATH_CHOICES.find((item) => item.id === path)?.name ?? "—"
  const blocks: string[] = []
  const withCar = isDriverWithCar(path)
  const driverLike = isDriverPath(path)
  const showGuideExtra = path === "guide" || (driverLike && Boolean(answers.roleGuide))
  const showPlaces = driverLike || path === "guide"

  if (withCar) {
    pushGroup(blocks, `${tr("Палатки")}:`, answers.tents.map((item) => tentLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Спальники")}:`, answers.bags.map((item) => bagLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Карематы")}:`, answers.pads.map((item) => padLine(item, tr)).filter(Boolean))
    if (answers.tableQty) blocks.push(`${tr("Стол стандартный")}: × ${answers.tableQty}`)
    if (answers.chairQty) blocks.push(`${tr("Стул-кресло")}: × ${answers.chairQty}`)
    pushGroup(blocks, `${tr("Шатры")}:`, answers.shades.map(shadeLine).filter(Boolean))
    pushGroup(
      blocks,
      `${tr("Кухонный набор для полевой готовки")}:`,
      answers.kitchens.map((item) => kitchenLine(item, tr, locale)).filter(Boolean),
    )
    if (answers.stoveQty) blocks.push(`${tr("Газовая плита")}: × ${answers.stoveQty}`)
    pushGroup(blocks, `${tr("Газовый баллон")}:`, answers.cylinders.map((item) => cylinderLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Термос")}:`, answers.thermoses.map((item) => thermosLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Пауэрбанк")}:`, answers.powers.map((item) => powerLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Генератор")}:`, answers.gens.map((item) => genLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Инвертор")}:`, answers.inverters.map((item) => inverterLine(item, tr)).filter(Boolean))
    if (answers.cordQty) blocks.push(`${tr("Удлинитель")}: × ${answers.cordQty}`)
    pushGroup(blocks, `${tr("Автобокс")}:`, answers.boxes.map((item) => boxLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Холодильник")}:`, answers.fridges.map((item) => fridgeLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Аптечка")}:`, answers.aids.map((item) => datedLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Огнетушитель")}:`, answers.extinguishers.map((item) => datedLine(item, tr)).filter(Boolean))
    pushGroup(blocks, `${tr("Рация")}:`, answers.radios.map(radioLine).filter(Boolean))
    pushGroup(blocks, "Starlink:", answers.starlinks.map((item) => starLine(item, tr)).filter(Boolean))
    if (answers.thurayaQty) blocks.push(`${tr("Турая, спутниковый телефон")}: × ${answers.thurayaQty}`)
    if (answers.spotQty) blocks.push(`${tr("Прожектор с кронштейном-присоской")}: × ${answers.spotQty}`)
    pushGroup(blocks, `${tr("Маркиза, размер")}:`, answers.awnings.map(awningLine).filter(Boolean))
    if (answers.blowerQty) blocks.push(`${tr("Ветроотдув (пыль / фильтр)")}: × ${answers.blowerQty}`)
  }

  const gearShown = answers.gear.filter((item) => withCar || !CAR_GEAR.has(item.name))
  const knownLines: string[] = []
  if (showPlaces) {
    for (const group of PLACE_GROUPS) {
      const hit = group.items.filter((name) => answers.places.includes(name))
      if (hit.length) knownLines.push(`${tr(group.title)}: ${hit.join(", ")}`)
    }
  }

  const lines = [
    tr("Анкета RedMaya"),
    `${tr("Форма")}: ${tr(pathLabel)}`,
    `${tr("Имя")}: ${answers.first.trim() || "—"}`,
    `${tr("Фамилия")}: ${answers.last.trim() || "—"}`,
    `${tr("Телефон")}: ${answers.phone.trim() || "—"}`,
    `${tr("Срочный телефон (конфиденциально)")}: ${answers.urgent.trim() || tr("нет")}`,
    `Email: ${answers.email.trim() || tr("нет")}`,
    `${tr("Должность")}: ${roleLine(answers, tr)}`,
    `${tr("В туризме с")}: ${answers.started.trim() || "—"}`,
  ]

  if (withCar) {
    lines.push(
      `${tr("Машина")}: ${car || "—"}`,
      `${tr("Размер колеса")}: ${answers.tire.trim() || "—"}`,
      `${tr("Зимние шины")}: ${answers.winter ? tr(answers.winter) : "—"}`,
      `${tr("Умения")}: ${answers.skills.map((item) => tr(item)).join(", ") || "—"}`,
      `${tr("Курение в машине")}: ${answers.smokeCar ? tr(answers.smokeCar) : "—"}`,
    )
  } else if (driverLike) {
    lines.push(`${tr("Умения")}: ${answers.skills.map((item) => tr(item)).join(", ") || "—"}`)
  }

  if (showPlaces) {
    lines.push(`${tr("Был в местах")}:`, ...(knownLines.length ? knownLines : ["—"]))
  }

  if (showGuideExtra) {
    const aid =
      answers.aidCourse === "Да"
        ? tr("проходил") + (answers.aidWhen.trim() ? `, ${answers.aidWhen.trim()}` : "")
        : answers.aidCourse
          ? tr(answers.aidCourse)
          : "—"
    lines.push(
      `${tr("Экскурсию проводит на")}: ${answers.tourLangs.map((item) => tr(item)).join(", ") || "—"}`,
      `${tr("Первая помощь")}: ${aid}`,
      `${tr("Размер группы")}: ${groupSizeText(answers.groupFrom.trim(), answers.groupTo.trim(), locale)}`,
      `${tr("Удостоверение гида")}: ${answers.guideCert ? tr(answers.guideCert) : "—"}`,
    )
  }

  const drones = answers.drones ?? []
  const cameras = answers.cameras ?? []
  const droneLines = drones
    .filter((item) => item.brand.trim() || item.model.trim())
    .map((item) => `${joinParts([item.brand.trim(), item.model.trim()])} × ${item.qty}`)
  const cameraLines = cameras
    .filter((item) => item.brand.trim() || item.model.trim())
    .map((item) => joinParts([item.brand.trim(), item.model.trim()]))

  lines.push(
    `${tr("Какие языки знаете")}: ${
      answers.langs.map((item) => tr(item.name) + (item.level ? ` — ${tr(item.level)}` : "")).join(", ") || "—"
    }`,
    `${tr("Курение")}: ${answers.smoke ? tr(answers.smoke) : "—"}`,
    `${tr("Вейп / электронная сигарета")}: ${answers.vape ? tr(answers.vape) : "—"}`,
    `${tr("Есть дрон")}:`,
    ...(droneLines.length ? droneLines.map((line) => `• ${line}`) : [`• ${tr("нет")}`]),
    `${tr("Умею управлять дроном")}: ${answers.droneLevel ? tr(answers.droneLevel) : "—"}`,
    `${tr("Фотоаппарат")}:`,
    ...(cameraLines.length ? cameraLines.map((line) => `• ${line}`) : [`• ${tr("нет")}`]),
    `${tr("Умею пользоваться фотоаппаратом")}: ${answers.cameraLevel ? tr(answers.cameraLevel) : "—"}`,
  )

  if (withCar) {
    lines.push(
      ...blocks,
      `${tr("Другое снаряжение")}:`,
      ...(gearShown.length ? gearShown.map((item) => `• ${tr(item.name)} × ${item.qty}`) : [`• ${tr("нет")}`]),
    )
  }

  return lines.join("\n")
}

function missingRows<T>(
  items: T[],
  idPrefix: string,
  line: (item: T) => string,
  message: (index: number) => string,
): Problem[] {
  return items.flatMap((item, index) =>
    line(item) ? [] : [{ id: `${idPrefix}-${index}`, message: message(index) }],
  )
}

function rowMessage(tr: Tr, template: string, index: number) {
  return tr(template).replaceAll("{n}", String(index + 1))
}

export function validate(answers: Answers, tr: Tr = identity): Problem[] {
  const problems: Problem[] = []
  if (!answers.path) problems.push({ id: "paths", message: tr("Сначала выберите форму") })
  if (!answers.first.trim()) problems.push({ id: "first", message: tr("Напишите имя") })
  if (!answers.last.trim()) problems.push({ id: "last", message: tr("Напишите фамилию") })
  if (answers.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email.trim())) {
    problems.push({ id: "email", message: tr("Проверьте email — похоже, в адресе ошибка") })
  }

  if (answers.path !== "driver") return problems

  problems.push(
    ...missingRows(answers.tents, "tent", (item) => tentLine(item), (index) =>
      rowMessage(tr, "Палатка {n}: выберите марку или напишите другую", index),
    ),
    ...missingRows(answers.bags, "bag", (item) => bagLine(item), (index) =>
      rowMessage(tr, "Спальник {n}: выберите сезон", index),
    ),
    ...missingRows(answers.pads, "pad", (item) => padLine(item), (index) =>
      rowMessage(tr, "Каремат {n}: выберите тип", index),
    ),
    ...missingRows(answers.shades, "shade", shadeLine, (index) =>
      rowMessage(tr, "Шатер {n}: напишите бренд или выберите размер", index),
    ),
    ...missingRows(answers.kitchens, "kitchen", (item) => kitchenLine(item), (index) =>
      rowMessage(tr, "Кухонный набор {n}: напишите, на сколько человек", index),
    ),
    ...missingRows(answers.cylinders, "cylinder", (item) => cylinderLine(item), (index) =>
      rowMessage(tr, "Газовый баллон {n}: выберите объём", index),
    ),
    ...missingRows(answers.thermoses, "thermos", (item) => thermosLine(item), (index) =>
      rowMessage(tr, "Термос {n}: напишите объём в литрах", index),
    ),
    ...missingRows(answers.powers, "power", (item) => powerLine(item), (index) =>
      rowMessage(tr, "Пауэрбанк {n}: напишите марку или мощность", index),
    ),
    ...missingRows(answers.gens, "gen", (item) => genLine(item), (index) =>
      rowMessage(tr, "Генератор {n}: напишите тип или мощность", index),
    ),
    ...missingRows(answers.inverters, "inverter", (item) => inverterLine(item), (index) =>
      rowMessage(tr, "Инвертор {n}: напишите мощность в кВт", index),
    ),
    ...missingRows(answers.boxes, "box", (item) => boxLine(item), (index) =>
      rowMessage(tr, "Автобокс {n}: напишите объём, длину или ширину", index),
    ),
    ...missingRows(answers.fridges, "fridge", (item) => fridgeLine(item), (index) =>
      rowMessage(tr, "Холодильник {n}: напишите бренд или литры", index),
    ),
    ...missingRows(answers.aids, "aid", (item) => datedLine(item), (index) =>
      rowMessage(tr, "Аптечка {n}: укажите дату, до которой она годна", index),
    ),
    ...missingRows(answers.extinguishers, "extinguisher", (item) => datedLine(item), (index) =>
      rowMessage(tr, "Огнетушитель {n}: укажите дату, до которой он годен", index),
    ),
    ...missingRows(answers.radios, "radio", radioLine, (index) =>
      rowMessage(tr, "Рация {n}: напишите бренд или модель", index),
    ),
    ...missingRows(answers.starlinks, "starlink", (item) => starLine(item), (index) =>
      rowMessage(tr, "Starlink {n}: выберите модель или напишите другую", index),
    ),
    ...missingRows(answers.awnings, "awning", awningLine, (index) =>
      rowMessage(tr, "Маркиза {n}: выберите размер", index),
    ),
  )

  return problems
}
