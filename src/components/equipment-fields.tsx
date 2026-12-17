import { type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n"
import { Label } from "@/components/ui/label"
import { ChipGroup, CountControl, Hint, QtyRow, TextField } from "@/components/form-bits"
import { cn } from "@/lib/utils"
import {
  AWNING_SIZES,
  CYLINDER_SIZES,
  PAD_KINDS,
  SEASONS,
  SHADE_SIZES,
  STARLINK_MODELS,
  TENT_BRANDS,
  TENT_CAP_LABELS,
  TENT_CAPS,
  type Answers,
  type CountKey,
  type Problem,
  type RowItem,
  type RowKey,
} from "@/lib/anketa"

type EquipmentProps = {
  answers: Answers
  problems: Problem[]
  patchRow: <K extends RowKey>(key: K, index: number, patch: Partial<RowItem<K>>, problemId: string) => void
  addRow: <K extends RowKey>(key: K, row: RowItem<K>, idPrefix: string) => void
  removeRow: <K extends RowKey>(key: K, index: number) => void
  setCount: (key: CountKey, value: number) => void
}

function SpecList<T extends { qty: number }>({
  title,
  hint,
  addLabel,
  idPrefix,
  items,
  problems,
  onAdd,
  onRemove,
  onChange,
  render,
}: {
  title?: string
  hint?: string
  addLabel: string
  idPrefix: string
  items: T[]
  problems: Problem[]
  onAdd: () => void
  onRemove: (index: number) => void
  onChange: (index: number, patch: Partial<T>) => void
  render: (item: T, index: number, onChange: (patch: Partial<T>) => void) => ReactNode
}) {
  const { t } = useI18n()
  return (
    <section className="space-y-3">
      {title ? <h3 className="text-base font-medium">{t(title)}</h3> : null}
      {hint ? <Hint>{hint}</Hint> : null}
      {items.map((item, index) => {
        const problem = problems.find((entry) => entry.id === `${idPrefix}-${index}`)
        return (
          <div
            key={`${idPrefix}-${index}`}
            id={`${idPrefix}-${index}`}
            className={cn("scroll-mt-16 space-y-3 rounded-lg bg-muted p-3", problem && "ring-2 ring-destructive")}
          >
            {render(item, index, (patch) => onChange(index, patch))}
            <QtyRow qty={item.qty} onQty={(qty) => onChange(index, { qty } as Partial<T>)} onRemove={() => onRemove(index)} />
            {problem ? (
              <p className="text-sm text-destructive" role="alert">
                {problem.message}
              </p>
            ) : null}
          </div>
        )
      })}
      <Button type="button" variant="outline" className="h-10 w-full md:w-auto" onClick={onAdd}>
        {t(addLabel)}
      </Button>
    </section>
  )
}

function CountBlock({
  title,
  hint,
  value,
  onChange,
}: {
  title: string
  hint?: string
  value: number
  onChange: (value: number) => void
}) {
  const { t } = useI18n()
  return (
    <section className="space-y-2">
      <h3 className="text-base font-medium">{t(title)}</h3>
      {hint ? <Hint>{hint}</Hint> : null}
      <CountControl value={value} onChange={onChange} />
    </section>
  )
}

export function EquipmentFields({ answers, problems, patchRow, addRow, removeRow, setCount }: EquipmentProps) {
  const { t } = useI18n()
  return (
    <div className="space-y-6">
      <SpecList
        title={t("Палатка")}
        hint={t("Только Теслин или Геотек. Другую марку напишите.")}
        addLabel={t("+ Добавить палатку")}
        idPrefix="tent"
        items={answers.tents}
        problems={problems}
        onAdd={() => addRow("tents", { brand: "", brandOther: "", capacity: "", qty: 1 }, "tent")}
        onRemove={(index) => removeRow("tents", index)}
        onChange={(index, patch) => patchRow("tents", index, patch, `tent-${index}`)}
        render={(item, index, onChange) => (
          <>
            <ChipGroup
              ariaLabel={t("Марка палатки")}
              options={TENT_BRANDS}
              value={item.brand}
              onChange={(brand) => onChange({ brand, brandOther: "" })}
            />
            <TextField
              id={`tent-brand-${index}`}
              aria-label={t("Другая марка")}
              placeholder={t("Другая марка")}
              value={item.brandOther}
              onChange={(event) =>
                onChange({
                  brandOther: event.target.value,
                  brand: event.target.value.trim() ? "" : item.brand,
                })
              }
            />
            <ChipGroup
              label={t("Вместимость")}
              ariaLabel={t("Вместимость")}
              options={TENT_CAPS}
              labels={TENT_CAP_LABELS}
              value={item.capacity}
              onChange={(capacity) => onChange({ capacity })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Спальный мешок")}
        hint={t("Подходящий для тура. Укажите сезон.")}
        addLabel={t("+ Добавить спальник")}
        idPrefix="bag"
        items={answers.bags}
        problems={problems}
        onAdd={() => addRow("bags", { season: "", qty: 1 }, "bag")}
        onRemove={(index) => removeRow("bags", index)}
        onChange={(index, patch) => patchRow("bags", index, patch, `bag-${index}`)}
        render={(item, _index, onChange) => (
          <ChipGroup
            ariaLabel={t("Сезон спальника")}
            options={SEASONS}
            value={item.season}
            onChange={(season) => onChange({ season })}
          />
        )}
      />

      <SpecList
        title={t("Каремат")}
        hint={t("Это не коврик для разминки.")}
        addLabel={t("+ Добавить каремат")}
        idPrefix="pad"
        items={answers.pads}
        problems={problems}
        onAdd={() => addRow("pads", { kind: "", qty: 1 }, "pad")}
        onRemove={(index) => removeRow("pads", index)}
        onChange={(index, patch) => patchRow("pads", index, patch, `pad-${index}`)}
        render={(item, _index, onChange) => (
          <ChipGroup
            ariaLabel={t("Тип каремата")}
            options={PAD_KINDS}
            value={item.kind}
            onChange={(kind) => onChange({ kind })}
          />
        )}
      />

      <CountBlock
        title={t("Стол")}
        hint={t("Только стандартный размер.")}
        value={answers.tableQty}
        onChange={(value) => setCount("tableQty", value)}
      />
      <CountBlock
        title={t("Стул-кресло")}
        hint={t("Кресло, не табурет.")}
        value={answers.chairQty}
        onChange={(value) => setCount("chairQty", value)}
      />

      <SpecList
        title={t("Шатер")}
        hint={t("Бренд, размер и количество. Если шатры разные, добавьте ещё строку.")}
        addLabel={t("+ Добавить шатер")}
        idPrefix="shade"
        items={answers.shades}
        problems={problems}
        onAdd={() => addRow("shades", { brand: "", size: "", qty: 1 }, "shade")}
        onRemove={(index) => removeRow("shades", index)}
        onChange={(index, patch) => patchRow("shades", index, patch, `shade-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`shade-brand-${index}`}
              aria-label={t("Бренд шатра")}
              placeholder={t("Бренд")}
              value={item.brand}
              onChange={(event) => onChange({ brand: event.target.value })}
            />
            <ChipGroup
              ariaLabel={t("Размер шатра")}
              options={SHADE_SIZES}
              value={item.size}
              onChange={(size) => onChange({ size })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Кухонный набор")}
        hint={t("Для приготовления пищи в поле. Напишите, на сколько человек набор. Например, на 10 чел.")}
        addLabel={t("+ Добавить кухонный набор")}
        idPrefix="kitchen"
        items={answers.kitchens}
        problems={problems}
        onAdd={() => addRow("kitchens", { people: "", qty: 1 }, "kitchen")}
        onRemove={(index) => removeRow("kitchens", index)}
        onChange={(index, patch) => patchRow("kitchens", index, patch, `kitchen-${index}`)}
        render={(item, index, onChange) => (
          <TextField
            id={`kitchen-people-${index}`}
            aria-label={t("На сколько человек")}
            inputMode="numeric"
            placeholder={t("На сколько человек, например 10")}
            value={item.people}
            onChange={(event) => onChange({ people: event.target.value })}
          />
        )}
      />

      <CountBlock title={t("Газовая плита")} value={answers.stoveQty} onChange={(value) => setCount("stoveQty", value)} />

      <SpecList
        title={t("Газовый баллон")}
        hint={t("Если баллоны разного объёма, добавьте ещё строку.")}
        addLabel={t("+ Добавить баллон")}
        idPrefix="cylinder"
        items={answers.cylinders}
        problems={problems}
        onAdd={() => addRow("cylinders", { size: "", qty: 1 }, "cylinder")}
        onRemove={(index) => removeRow("cylinders", index)}
        onChange={(index, patch) => patchRow("cylinders", index, patch, `cylinder-${index}`)}
        render={(item, _index, onChange) => (
          <ChipGroup
            ariaLabel={t("Объём баллона")}
            options={CYLINDER_SIZES}
            value={item.size}
            onChange={(size) => onChange({ size })}
          />
        )}
      />

      <SpecList
        title={t("Термос")}
        hint={t("Объём в литрах и количество.")}
        addLabel={t("+ Добавить термос")}
        idPrefix="thermos"
        items={answers.thermoses}
        problems={problems}
        onAdd={() => addRow("thermoses", { liters: "", qty: 1 }, "thermos")}
        onRemove={(index) => removeRow("thermoses", index)}
        onChange={(index, patch) => patchRow("thermoses", index, patch, `thermos-${index}`)}
        render={(item, index, onChange) => (
          <TextField
            id={`thermos-liters-${index}`}
            aria-label={t("Объём термоса в литрах")}
            inputMode="decimal"
            placeholder={t("Литры, например 1")}
            value={item.liters}
            onChange={(event) => onChange({ liters: event.target.value })}
          />
        )}
      />

      <SpecList
        title={t("Пауэрбанк")}
        hint={t("Марка, модель и мощность в ваттах.")}
        addLabel={t("+ Добавить пауэрбанк")}
        idPrefix="power"
        items={answers.powers}
        problems={problems}
        onAdd={() => addRow("powers", { brand: "", watts: "", qty: 1 }, "power")}
        onRemove={(index) => removeRow("powers", index)}
        onChange={(index, patch) => patchRow("powers", index, patch, `power-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`power-brand-${index}`}
              aria-label={t("Марка и модель пауэрбанка")}
              placeholder={t("Марка и модель")}
              value={item.brand}
              onChange={(event) => onChange({ brand: event.target.value })}
            />
            <TextField
              id={`power-watts-${index}`}
              aria-label={t("Мощность в ваттах")}
              inputMode="decimal"
              placeholder={t("Ватт, например 600")}
              value={item.watts}
              onChange={(event) => onChange({ watts: event.target.value })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Генератор")}
        hint={t("Тип: бензиновый, дизельный или инверторный. Мощность в киловаттах.")}
        addLabel={t("+ Добавить генератор")}
        idPrefix="gen"
        items={answers.gens}
        problems={problems}
        onAdd={() => addRow("gens", { type: "", kw: "", qty: 1 }, "gen")}
        onRemove={(index) => removeRow("gens", index)}
        onChange={(index, patch) => patchRow("gens", index, patch, `gen-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`gen-type-${index}`}
              aria-label={t("Тип генератора")}
              placeholder={t("Тип")}
              value={item.type}
              onChange={(event) => onChange({ type: event.target.value })}
            />
            <TextField
              id={`gen-kw-${index}`}
              aria-label={t("Мощность в киловаттах")}
              inputMode="decimal"
              placeholder={t("Киловатт, например 2")}
              value={item.kw}
              onChange={(event) => onChange({ kw: event.target.value })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Инвертор")}
        hint={t("Мощность пишется в киловаттах (кВт). Если на корпусе ватты: 1000 Вт = 1 кВт.")}
        addLabel={t("+ Добавить инвертор")}
        idPrefix="inverter"
        items={answers.inverters}
        problems={problems}
        onAdd={() => addRow("inverters", { kw: "", qty: 1 }, "inverter")}
        onRemove={(index) => removeRow("inverters", index)}
        onChange={(index, patch) => patchRow("inverters", index, patch, `inverter-${index}`)}
        render={(item, index, onChange) => (
          <TextField
            id={`inverter-kw-${index}`}
            aria-label={t("Мощность инвертора в киловаттах")}
            inputMode="decimal"
            placeholder={t("кВт, например 1")}
            value={item.kw}
            onChange={(event) => onChange({ kw: event.target.value })}
          />
        )}
      />

      <CountBlock title={t("Удлинитель")} value={answers.cordQty} onChange={(value) => setCount("cordQty", value)} />

      <SpecList
        title={t("Автобокс")}
        hint={t("Объём в литрах, затем длина и ширина.")}
        addLabel={t("+ Добавить автобокс")}
        idPrefix="box"
        items={answers.boxes}
        problems={problems}
        onAdd={() => addRow("boxes", { liters: "", length: "", width: "", qty: 1 }, "box")}
        onRemove={(index) => removeRow("boxes", index)}
        onChange={(index, patch) => patchRow("boxes", index, patch, `box-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`box-liters-${index}`}
              aria-label={t("Объём автобокса в литрах")}
              inputMode="decimal"
              placeholder={t("Литры, например 400")}
              value={item.liters}
              onChange={(event) => onChange({ liters: event.target.value })}
            />
            <TextField
              id={`box-length-${index}`}
              aria-label={t("Длина автобокса в сантиметрах")}
              inputMode="decimal"
              placeholder={t("Длина, см")}
              value={item.length}
              onChange={(event) => onChange({ length: event.target.value })}
            />
            <TextField
              id={`box-width-${index}`}
              aria-label={t("Ширина автобокса в сантиметрах")}
              inputMode="decimal"
              placeholder={t("Ширина, см")}
              value={item.width}
              onChange={(event) => onChange({ width: event.target.value })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Холодильник")}
        addLabel={t("+ Добавить холодильник")}
        idPrefix="fridge"
        items={answers.fridges}
        problems={problems}
        onAdd={() => addRow("fridges", { brand: "", liters: "", qty: 1 }, "fridge")}
        onRemove={(index) => removeRow("fridges", index)}
        onChange={(index, patch) => patchRow("fridges", index, patch, `fridge-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`fridge-brand-${index}`}
              aria-label={t("Бренд холодильника")}
              placeholder={t("Бренд")}
              value={item.brand}
              onChange={(event) => onChange({ brand: event.target.value })}
            />
            <TextField
              id={`fridge-liters-${index}`}
              aria-label={t("Объём холодильника в литрах")}
              inputMode="decimal"
              placeholder={t("Литры")}
              value={item.liters}
              onChange={(event) => onChange({ liters: event.target.value })}
            />
          </>
        )}
      />

      <SpecList
        title={t("Аптечка")}
        hint={t("Дата, до которой аптечка годна.")}
        addLabel={t("+ Добавить аптечку")}
        idPrefix="aid"
        items={answers.aids}
        problems={problems}
        onAdd={() => addRow("aids", { date: "", qty: 1 }, "aid")}
        onRemove={(index) => removeRow("aids", index)}
        onChange={(index, patch) => patchRow("aids", index, patch, `aid-${index}`)}
        render={(item, index, onChange) => (
          <div className="space-y-2">
            <Label htmlFor={`aid-date-${index}`}>{t("Годен до")}</Label>
            <TextField
              id={`aid-date-${index}`}
              type="date"
              value={item.date}
              onChange={(event) => onChange({ date: event.target.value })}
            />
          </div>
        )}
      />

      <SpecList
        title={t("Огнетушитель")}
        hint={t("Дата, до которой огнетушитель годен.")}
        addLabel={t("+ Добавить огнетушитель")}
        idPrefix="extinguisher"
        items={answers.extinguishers}
        problems={problems}
        onAdd={() => addRow("extinguishers", { date: "", qty: 1 }, "extinguisher")}
        onRemove={(index) => removeRow("extinguishers", index)}
        onChange={(index, patch) => patchRow("extinguishers", index, patch, `extinguisher-${index}`)}
        render={(item, index, onChange) => (
          <div className="space-y-2">
            <Label htmlFor={`extinguisher-date-${index}`}>{t("Годен до")}</Label>
            <TextField
              id={`extinguisher-date-${index}`}
              type="date"
              value={item.date}
              onChange={(event) => onChange({ date: event.target.value })}
            />
          </div>
        )}
      />

      <SpecList
        title={t("Рация")}
        addLabel={t("+ Добавить рацию")}
        idPrefix="radio"
        items={answers.radios}
        problems={problems}
        onAdd={() => addRow("radios", { brand: "", model: "", qty: 1 }, "radio")}
        onRemove={(index) => removeRow("radios", index)}
        onChange={(index, patch) => patchRow("radios", index, patch, `radio-${index}`)}
        render={(item, index, onChange) => (
          <>
            <TextField
              id={`radio-brand-${index}`}
              aria-label={t("Бренд рации")}
              placeholder={t("Бренд")}
              value={item.brand}
              onChange={(event) => onChange({ brand: event.target.value })}
            />
            <TextField
              id={`radio-model-${index}`}
              aria-label={t("Модель рации")}
              placeholder={t("Модель")}
              value={item.model}
              onChange={(event) => onChange({ model: event.target.value })}
            />
          </>
        )}
      />

      <SpecList
        title="Starlink"
        hint={t("Выберите модель.")}
        addLabel={t("+ Добавить Starlink")}
        idPrefix="starlink"
        items={answers.starlinks}
        problems={problems}
        onAdd={() => addRow("starlinks", { model: "", modelOther: "", qty: 1 }, "starlink")}
        onRemove={(index) => removeRow("starlinks", index)}
        onChange={(index, patch) => patchRow("starlinks", index, patch, `starlink-${index}`)}
        render={(item, index, onChange) => (
          <>
            <ChipGroup
              ariaLabel={t("Модель Starlink")}
              options={STARLINK_MODELS}
              value={item.model}
              onChange={(model) => onChange({ model, modelOther: "" })}
            />
            <TextField
              id={`starlink-other-${index}`}
              aria-label={t("Другая модель Starlink")}
              placeholder={t("Другая модель")}
              value={item.modelOther}
              onChange={(event) =>
                onChange({
                  modelOther: event.target.value,
                  model: event.target.value.trim() ? "" : item.model,
                })
              }
            />
          </>
        )}
      />

      <CountBlock
        title={t("Турая")}
        hint={t("Спутниковый телефон.")}
        value={answers.thurayaQty}
        onChange={(value) => setCount("thurayaQty", value)}
      />
      <CountBlock
        title={t("Прожектор с кронштейном-присоской")}
        value={answers.spotQty}
        onChange={(value) => setCount("spotQty", value)}
      />

      <section className="space-y-3">
        <h3 className="text-base font-medium">{t("Авто")}</h3>
        <Hint>{t("Маркиза: выберите размер, например 2×2. Ветроотдув — чтобы сдувать пыль или продувать воздушный фильтр.")}</Hint>
        <SpecList
          addLabel={t("+ Добавить маркизу")}
          idPrefix="awning"
          items={answers.awnings}
          problems={problems}
          onAdd={() => addRow("awnings", { size: "", qty: 1 }, "awning")}
          onRemove={(index) => removeRow("awnings", index)}
          onChange={(index, patch) => patchRow("awnings", index, patch, `awning-${index}`)}
          render={(item, _index, onChange) => (
            <ChipGroup
              label={t("Маркиза, размер")}
              ariaLabel={t("Размер маркизы")}
              options={AWNING_SIZES}
              value={item.size}
              onChange={(size) => onChange({ size })}
            />
          )}
        />
        <div className="space-y-2">
          <p className="text-sm font-medium">{t("Ветроотдув")}</p>
          <CountControl value={answers.blowerQty} onChange={(value) => setCount("blowerQty", value)} />
        </div>
      </section>
    </div>
  )
}
