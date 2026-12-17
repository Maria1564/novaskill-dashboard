import { createRoot } from 'react-dom/client'
import React, { useLayoutEffect, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList,
} from 'recharts'
import * as d from './data.ts'
import './style.css'

function Report() {
  return (
    <main>
      <header>
        <strong>
          <svg width="35" height="27" viewBox="0 0 35 27" aria-hidden="true">
            <path
              fill="white"
              d="M0 26 9 1h7L7 26zm10 0L19 1h7l-9 25zm10 0L29 1h6l-9 25z"
            />
          </svg>
          NovaSkill
        </strong>
        <span>Аналитика продаж</span>
        <time>Июнь — август 2026</time>
      </header>
      <Overview />
      <Section title="Как растёт входящий поток">
        <Flow />
      </Section>
      <Section title="Как подрядчик справляется с работой">
        <Contractor />
      </Section>
      <Section title="От обращения до покупки">
        <Funnel />
      </Section>
      <Section title="Сколько менеджеров потребуется">
        <Staff />
      </Section>
      <Section
        title="Постепенный переход к собственному отделу продаж"
        id="plan"
      >
        <Plan />
      </Section>
    </main>
  )
}
function Section({
  title,
  id,
  children,
}: {
  title: string
  id?: string
  children: React.ReactNode
}) {
  return (
    <section id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

const {
  months,
  launch: l,
  team: t,
  speed: s,
  fmt,
  minimum,
  weekly,
  base,
  need,
  hours,
  conversion: [warm, hot],
} = d
type Metric = [React.ReactNode, string]
function Metrics({ items }: { items: Metric[] }) {
  return (
    <div className="metrics">
      {items.map(([value, label]) => (
        <div key={label}>
          <b>{value}</b>
          {label}
        </div>
      ))}
    </div>
  )
}
function CountUp({ value }: { value: string | number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [progress, setProgress] = useState(1)

  useLayoutEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || !window.IntersectionObserver) return

    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      function tick(now: number) {
        const t = motion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 750)
        setProgress(1 - (1 - t) ** 3)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    })
    setProgress(0)
    observer.observe(ref.current!)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  const minutes = Math.round(s.minutes * progress)
  const current = value === d.median
    ? Math.floor(minutes / 60) + ' ч ' + String(minutes % 60).padStart(2, '0') + ' мин'
    : String(value).replace(/\d+(?:,\d+)?/, (digits) =>
        (Number(digits.replace(',', '.')) * progress)
          .toFixed(digits.includes(',') ? 1 : 0)
          .replace('.', ','),
      )

  return (
    <span ref={ref} style={{ position: 'relative' }}>
      <span style={{ opacity: progress === 1 ? 1 : 0 }}>{value}</span>
      {progress < 1 && (
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
          {current}
        </span>
      )}
    </span>
  )
}

function Overview() {
  return (
    <section className="intro">
      <div className="hero">
        <h1>Стоит ли создавать собственный отдел продаж?</h1>
        <div>
          <p>
            NovaSkill продаёт курсы через вебинары. Поток растёт, а клиенты
            часами ждут ответа подрядчика.
          </p>
          <strong>
            Рекомендуем постепенный переход к своему отделу через пилот.
          </strong>
          <a href="#plan">
            Показать рекомендацию <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      <Metrics
        items={[
          [<CountUp value={d.growth('warm')} />, 'Тёплые контакты · июнь → август'],
          [<CountUp value={d.growth('hot')} />, 'Горячие заявки · июнь → август'],
          [<CountUp value={d.median} />, 'Медиана первого касания'],
          [<CountUp value={l.evening + '%'} />, 'Вечерний поток · ' + l.time],
          [<CountUp value={s.fast + '%'} />, 'Ответ за 15 минут'],
          [<CountUp value={minimum} />, 'Минимум менеджеров ежедневно'],
        ]}
      />
    </section>
  )
}
function Switch({
  labels,
  index,
  select,
}: {
  labels: string[]
  index: number
  select: (i: number) => void
}) {
  return (
    <div className="switch">
      {labels.map((label, i) => (
        <button
          key={label}
          aria-pressed={i === index}
          onClick={() => select(i)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="note">
      <span aria-hidden="true">↳</span>
      {children}
    </p>
  )
}
function Flow() {
  const [index, set] = useState(2)
  const month = months[index]
  return (
    <>
      <div className="split">
        <div>
          <Switch
            labels={months.map((m) => m.name)}
            index={index}
            select={set}
          />
          <div aria-live="polite">
            <Metrics
              items={[
                [month.warm, 'Тёплых контактов в день'],
                [month.hot, 'Горячих заявок в день'],
              ]}
            />
          </div>
          <p>
            В августе соотношение тёплых контактов и горячих заявок —{' '}
            {d.august.warm}/{d.august.hot} ≈ {fmt(d.august.warm / d.august.hot)}
            :1.
          </p>
        </div>
        <div>
          <div className="legend">
            Тёплые контакты <i /> Горячие заявки
          </div>
          <ResponsiveContainer width="100%" height={260} minWidth={0}>
            <BarChart
              data={months}
              margin={{ top: 26, right: 4, left: 4, bottom: 0 }}
              barCategoryGap="18%"
            >
              <CartesianGrid vertical={false} stroke="#303030" />
              <XAxis
                dataKey="name"
                tick={{ fill: '#ddd' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide />
              {(['warm', 'hot'] as const).map((key, i) => (
                <Bar
                  key={key}
                  dataKey={key}
                  maxBarSize={64}
                  isAnimationActive={false}
                  fill={i ? '#868686' : 'white'}
                >
                  {months.map((m, j) => (
                    <Cell
                      key={m.name}
                      fill={
                        index === j
                          ? i
                            ? '#868686'
                            : '#fff'
                          : i
                            ? '#505050'
                            : '#999'
                      }
                      stroke={index === j ? 'white' : 'none'}
                    />
                  ))}
                  <LabelList dataKey={key} position="top" fill="#fff" />
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <h3>Нагрузка за период</h3>
      <Metrics
        items={[
          [l.average, 'Контактов в день живого запуска в среднем'],
          [l.max, 'Максимум контактов за день'],
          [l.hot, 'Максимум горячих заявок за день'],
          [l.evening + '%', 'Контактов в интервале ' + l.time],
          [l.days, 'Дня пиковой нагрузки при запуске (обычно)'],
          [d.days, 'Дней в неделю работает отдел'],
        ]}
      />
      <Note>
        Оба потока растут. Планируйте усиление смен вечером и в дни запусков.
      </Note>
    </>
  )
}
function Bars({ items, total }: { items: [number, string][]; total?: number }) {
  return (
    <div aria-live="polite">
      {items.map(([n, label]) => (
        <div className="bar" key={label}>
          <div>
            {label}
            <strong>
              {n}
              {total === undefined ? '%' : ''}
            </strong>
          </div>
          <div>
            <div style={{ width: (n / (total ?? 100)) * 100 + '%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
function Contractor() {
  return (
    <>
      <div className="columns">
        <div>
          <h3>Команда подрядчика</h3>
          <Metrics
            items={[
              [t.size, 'Менеджеров в штате'],
              [fmt(t.shift), 'В смене в среднем'],
            ]}
          />
          <h3>На менеджера в день</h3>
          <Metrics
            items={[
              [t.calls, 'Попыток звонка'],
              [t.messages, 'Сообщений'],
              [t.phone + ' мин', 'На телефоне, включая гудки'],
              [fmt(t.hours) + ' ч', 'Зафиксированной активности'],
            ]}
          />
          <p>
            Всего за день фиксируется {fmt(t.shift)} × {fmt(t.hours)} ≈{' '}
            {fmt(t.shift * t.hours, 0)} ч активности. Полезное время работы
            может отличаться.
          </p>
        </div>
        <div>
          <h3>Скорость ответа</h3>
          <Metrics items={[[d.median, 'Медиана первого касания']]} />
          <Bars
            items={[
              [s.fast, 'Ответ за 15 минут'],
              [s.three, 'Ответ за 3 рабочих часа'],
              [
                s.auto,
                'На входящее сообщение сначала отвечает только автоматика',
              ],
            ]}
          />
          <p>
            После автоответа человек подключается позже или совсем не
            подключается.
          </p>
        </div>
      </div>
      <Note>
        При высокой активности клиенты долго ждут ответа. Стоит проверить, как
        организованы смены и распределение обращений. Это гипотеза, причина
        задержек пока неизвестна.
      </Note>
    </>
  )
}
function Funnel() {
  const [index, set] = useState(0)
  const labels = [
    'Исходные обращения',
    'Начали диалог',
    'Оформили заказ или внесли деньги',
    'Полностью оплатили за 14 дней',
  ]
  return (
    <>
      <Switch
        labels={['Тёплые контакты', 'Горячие заявки']}
        index={index}
        select={set}
      />
      <div className="columns">
        <Bars
          items={d.funnels[index].map((n, i) => [n, labels[i]])}
          total={d.funnels[index][0]}
        />
        <aside>
          <b>×{fmt(hot / warm)}</b>Примерно во столько раз выше конверсия
          горячих заявок в полную оплату за 14 дней — {hot}% против {fmt(warm)}%
          у тёплых контактов.
          <p>
            Каждая воронка рассчитана на 100 обращений. Аудитории могут
            пересекаться.
          </p>
        </aside>
      </div>
      <Note>Отдайте приоритет горячим заявкам.</Note>
    </>
  )
}
function Staff() {
  const [n, set] = useState(minimum)
  const { load, capacity, usage, delta, status } = d.calculate(n)
  return (
    <>
      <p>
        Нужно {need} полезных часов в день. Один менеджер даёт {hours} полезных
        часов за смену.
      </p>
      <div className="columns">
        <aside>
          <label htmlFor="size">
            Менеджеров в смене <strong>{n}</strong>
          </label>
          <input
            id="size"
            type="range"
            min="1"
            max="15"
            step="1"
            value={n}
            onChange={(event) => set(+event.target.value)}
          />
          <div aria-live="polite">
            <strong data-status={status}>{status}</strong>
            <Metrics
              items={[
                [fmt(load, 2) + ' ч', 'На менеджера'],
                [capacity + ' ч', 'Мощность команды'],
                [fmt(usage) + '%', 'Загрузка'],
                [
                  (delta > 0 ? '+' : '−') + Math.abs(delta) + ' ч',
                  delta < 0 ? 'Дефицит' : 'Запас',
                ],
              ]}
            />
          </div>
          <p>
            Дневная мощность не гарантирует быстрый ответ в конкретные часы.
          </p>
        </aside>
        <div>
          <h3>Минимальный состав и штат</h3>
          <p>
            {need} / {hours} ≈ {fmt(need / hours, 2)} → минимум {minimum}{' '}
            менеджеров ежедневно. Это баланс практически без запаса —{' '}
            {minimum * hours} ч при потребности {need} ч.
          </p>
          <p>
            {minimum} × {d.days} = {weekly} человеко-смен в неделю. Округляем
            штат вверх.
          </p>
          <dl>
            {[
              [
                d.shifts + ' смен в неделю',
                weekly + ' / ' + d.shifts + ' → ' + d.staff,
              ],
              ['График 5/2', weekly + ' / ' + d.standard + ' → ' + base],
              [
                '5/2 и резерв ' + d.reserve.join('–') + '%',
                d.buffered.join('–') + ' чел.',
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Резерв — проектное допущение для отпусков, болезней и повышенной
            нагрузки. Покрытие максимальных пиков не гарантировано.
          </p>
        </div>
      </div>
    </>
  )
}
function Plan() {
  return (
    <>
      <ol>
        <li>Запустите пилот собственного отдела, сохранив аутсорсинг.</li>
        <li>
          Наймите {base / 2} менеджеров — половину базового штата. Усильте смены
          в интервале {l.time}.
        </li>
        <li>
          В первую очередь обрабатывайте горячие заявки. Передавайте новой
          команде только посильный объём обращений.
        </li>
        <li>
          Сравните скорость ответа, конверсию в продажи и затраты двух команд
          при одинаковых условиях. Если собственный отдел покажет лучшие
          результаты при приемлемых затратах, расширяйте команду и постепенно
          отказывайтесь от аутсорсинга.
        </li>
      </ol>
      <Note>
        Данных о стоимости своей команды и подрядчика нет. Экономическое
        преимущество собственного отдела пока не доказано.
      </Note>
      <footer>NovaSkill · Данные вымышлены</footer>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Report />)
