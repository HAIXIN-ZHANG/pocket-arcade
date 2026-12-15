import { shuffle } from './random'
export const symbols = [
  'Cherries',
  'Star',
  'Heart',
  'Apple',
  'Moon',
  'Leaf',
  'Flower',
  'Mushroom',
  'Diamond',
  'Sun',
  'Fish',
  'Cloud',
  'Gem',
  'Crown',
  'Pear',
  'Carrot',
  'Orange',
  'Music',
]
export function deck(level: number) {
  const pairs = shuffle(symbols).slice(0, 2 * level * level)
  return shuffle([...pairs, ...pairs])
}
export function round(level: number, score: number, start: number) {
  return {
    level,
    score,
    deadline: start + 60000,
    seconds: 60,
    cards: deck(level),
    open: [] as number[],
    matched: [] as number[],
    phase: 'playing' as 'playing' | 'between' | 'won' | 'timeout',
  }
}
export type Round = ReturnType<typeof round>
export function tick(s: Round, now: number): Round {
  if (s.phase !== 'playing') return s
  const seconds = Math.max(0, Math.ceil((s.deadline - now) / 1000))
  if (seconds === s.seconds) return s
  return { ...s, seconds, phase: seconds ? 'playing' : 'timeout' }
}
export function flip(round: Round, index: number, now: number): Round {
  const s = tick(round, now)
  if (s.phase !== 'playing' || s.open.length === 2 || s.matched.includes(index) || !s.cards[index])
    return s
  const first = s.open[0]
  if (first === index) return { ...s, open: [] }
  if (!s.open.length || s.cards[first] !== s.cards[index]) return { ...s, open: [...s.open, index] }
  const matched = [...s.matched, first, index]
  return {
    ...s,
    matched,
    open: [],
    score: s.score + s.level ** 2 * s.seconds,
    phase: matched.length < s.cards.length ? 'playing' : s.level === 3 ? 'won' : 'between',
  }
}
