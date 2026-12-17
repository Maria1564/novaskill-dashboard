export const months = [
  { name: 'Июнь', warm: 92, hot: 9 },
  { name: 'Июль', warm: 127, hot: 14 },
  { name: 'Август', warm: 176, hot: 18 },
]
export const launch = {
  average: 420,
  max: 690,
  hot: 86,
  evening: 64,
  time: '18:30–22:30',
  days: 2,
}
export const team = {
  size: 12,
  shift: 9.2,
  calls: 96,
  messages: 118,
  phone: 128,
  hours: 6.2,
}
export const speed = { minutes: 520, fast: 6, three: 34, auto: 65 }
export const funnels = [
  [100, 64, 18, 7],
  [100, 82, 61, 43],
]
export const need = 48,
  hours = 7,
  days = 7,
  shifts = 6,
  standard = 5,
  reserve = [20, 30]
export const minimum = Math.ceil(need / hours),
  weekly = minimum * days
export const staff = Math.ceil(weekly / shifts),
  base = Math.ceil(weekly / standard)
export const buffered = reserve.map((p) => Math.ceil((base * (100 + p)) / 100))
export function calculate(n: number) {
  const capacity = n * hours
  return {
    capacity,
    load: need / n,
    usage: (need / capacity) * 100,
    delta: capacity - need,
    status: n < minimum ? 'Дефицит' : n === minimum ? 'Баланс' : 'Резерв',
  }
}
export const fmt = (n: number, digits = 1) =>
  n.toLocaleString('ru-RU', { maximumFractionDigits: digits })
export const august = months[2]
export const growth = (key: 'warm' | 'hot') =>
  '+' + fmt((august[key] / months[0][key] - 1) * 100) + '%'
export const median =
  Math.floor(speed.minutes / 60) + ' ч ' + (speed.minutes % 60) + ' мин'
export const conversion = funnels.map((row) => (row[3] * 100) / row[0])
