import { it, expect } from 'vitest'
import { answers, evaluate } from '../src/games/jotto'
import { round, tick, flip } from '../src/games/memory'

import raw from 'arcade-jotto.txt?raw'

const allowed = new Set(raw.split('\n'))
it('includes every secret in the allowed five-letter words', () => {
  expect([...allowed].every((w) => /^[a-z]{5}$/.test(w))).toBe(true)
  expect(answers.filter((a) => !allowed.has(a.toLowerCase()))).toEqual([])
})
it('rejects single-letter probes', () => {
  for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    expect(evaluate(c.repeat(5), 'GHOST', allowed)).toBeNull()
})
it('has unique playable five-letter answers', () => {
  expect(answers.every((a) => /^[A-Z]{5}$/.test(a))).toBe(true)
  expect(new Set(answers).size).toBe(answers.length)
})
it.each([
  ['BONES', 'PARTY', 0, false],
  ['TRAIN', 'PARTY', 3, false],
  ['PARKA', 'PARTY', 3, false],
  ['ALLEY', 'APPLE', 3, false],
  ['apple', 'APPLE', 4, true],
  ['STARE', 'TEARS', 5, false],
  ['PARTY', 'PARTY', 5, true],
] as const)('handles %s vs %s', (guess, secret, matches, won) => {
  expect(evaluate(guess, secret, allowed)).toEqual({ word: guess.toUpperCase(), matches, won })
})
it('rejects malformed guesses', () => {
  for (const g of ['', 'A12BC', 'a aaa', 'abc', 'æøüae', 'AAAAAA'])
    expect(evaluate(g, 'PARTY', allowed)).toBeNull()
})
it.each([1, 2, 3])('matches exactly two of each card at level %i', (level) => {
  let s = round(level, 123, 0)
  expect(s.cards).toHaveLength(4 * level * level)
  expect(new Set(s.cards).size).toBe(2 * level * level)
  for (const c of new Set(s.cards)) {
    const i = s.cards.indexOf(c),
      j = s.cards.lastIndexOf(c)
    expect(i).not.toBe(j)
    const first = flip(s, i, 14500)
    expect(flip(first, i, 14500)).toBe(first)
    s = flip(first, j, 15000)
    expect(flip(s, i, 15000)).toBe(s)
  }
  expect(s.score).toBe(123 + 2 * level ** 2 * level ** 2 * 45)
  expect(s.phase).toBe(level === 3 ? 'won' : 'between')
  expect(tick(s, 80000)).toBe(s)
})
it('locks after a mismatch', () => {
  const s = round(1, 0, 0)
  const mismatch = flip(
    flip(s, 0, 10),
    s.cards.findIndex((c) => c !== s.cards[0]),
    100,
  )
  expect(flip(mismatch, 2, 100)).toBe(mismatch)
  expect(mismatch.score).toBe(0)
})
it('scores the last second but rejects clicks on or after the deadline', () => {
  const s = flip(round(1, 0, 1000), 0, 1000)
  const other = s.cards.lastIndexOf(s.cards[0])
  expect(flip(s, other, 60999).score).toBe(1)
  expect(flip(s, other, 61000).score).toBe(0)
  expect(tick(s, 90000).phase).toBe('timeout')
})
it('keeps a single card open without awarding points on repeated clicks', () => {
  const first = flip(round(1, 20, 0), 0, 10)
  const repeated = flip(flip(first, 0, 20), 0, 30)
  expect(repeated).toBe(first)
  expect(repeated.open).toEqual([0])
  expect(repeated.score).toBe(20)
})
