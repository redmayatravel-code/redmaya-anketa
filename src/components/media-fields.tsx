import { Button } from "@/components/ui/button"
import { ChipGroup, CountControl, Hint, TextField } from "@/components/form-bits"
import { useI18n } from "@/i18n"
import { PILOT_LEVELS, type Camera, type Drone } from "@/lib/anketa"

type MediaFieldsProps = {
  drones: Drone[]
  cameras: Camera[]
  droneLevel: string
  cameraLevel: string
  onDrones: (drones: Drone[]) => void
  onCameras: (cameras: Camera[]) => void
  onDroneLevel: (level: string) => void
  onCameraLevel: (level: string) => void
}

export function MediaFields({
  drones,
  cameras,
  droneLevel,
  cameraLevel,
  onDrones,
  onCameras,
  onDroneLevel,
  onCameraLevel,
}: MediaFieldsProps) {
  const { t } = useI18n()

  function patchDrone(index: number, patch: Partial<Drone>) {
    onDrones(drones.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)))
  }

  function patchCamera(index: number, patch: Partial<Camera>) {
    onCameras(cameras.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)))
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-base font-medium leading-snug">{t("Есть дрон")}</h2>
        <Hint>{t("Марка, модель и количество. Если дроны разные, добавьте ещё строку.")}</Hint>
        {drones.map((item, index) => (
          <div key={`drone-${index}`} id={`drone-${index}`} className="scroll-mt-16 space-y-3 rounded-lg bg-muted p-3">
            <TextField
              id={`drone-brand-${index}`}
              aria-label={t("Марка")}
              placeholder={t("Марка")}
              value={item.brand}
              onChange={(event) => patchDrone(index, { brand: event.target.value })}
            />
            <TextField
              id={`drone-model-${index}`}
              aria-label={t("Модель")}
              placeholder={t("Модель")}
              value={item.model}
              onChange={(event) => patchDrone(index, { model: event.target.value })}
            />
            <div className="flex flex-wrap items-center gap-2">
              <CountControl
                value={item.qty}
                min={1}
                onChange={(qty) => patchDrone(index, { qty })}
              />
              <Button
                type="button"
                variant="ghost"
                className="h-10 px-3"
                onClick={() => onDrones(drones.filter((_, itemIndex) => itemIndex !== index))}
              >
                {t("Убрать")}
              </Button>
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full md:w-auto"
          onClick={() => onDrones([...drones, { brand: "", model: "", qty: 1 }])}
        >
          {t("+ Добавить дрон")}
        </Button>
        <ChipGroup
          label={t("Умею управлять дроном")}
          hint={t("Одна кнопка в строке. Нажмите ещё раз, чтобы снять.")}
          ariaLabel={t("Умею управлять дроном")}
          options={PILOT_LEVELS}
          value={droneLevel}
          onChange={onDroneLevel}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-medium leading-snug">{t("Фотоаппарат")}</h2>
        <Hint>{t("Если фотоаппарат есть, укажите марку и модель. Если аппараты разные, добавьте ещё строку.")}</Hint>
        {cameras.map((item, index) => (
          <div key={`camera-${index}`} id={`camera-${index}`} className="scroll-mt-16 space-y-3 rounded-lg bg-muted p-3">
            <TextField
              id={`camera-brand-${index}`}
              aria-label={t("Марка")}
              placeholder={t("Марка")}
              value={item.brand}
              onChange={(event) => patchCamera(index, { brand: event.target.value })}
            />
            <TextField
              id={`camera-model-${index}`}
              aria-label={t("Модель")}
              placeholder={t("Модель")}
              value={item.model}
              onChange={(event) => patchCamera(index, { model: event.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              className="h-10 px-3"
              onClick={() => onCameras(cameras.filter((_, itemIndex) => itemIndex !== index))}
            >
              {t("Убрать")}
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full md:w-auto"
          onClick={() => onCameras([...cameras, { brand: "", model: "" }])}
        >
          {t("+ Добавить фотоаппарат")}
        </Button>
        <ChipGroup
          label={t("Умею пользоваться фотоаппаратом")}
          hint={t("Одна кнопка в строке. Нажмите ещё раз, чтобы снять.")}
          ariaLabel={t("Умею пользоваться фотоаппаратом")}
          options={PILOT_LEVELS}
          value={cameraLevel}
          onChange={onCameraLevel}
        />
      </section>
    </div>
  )
}
