import { it, expect } from 'vitest'
import { makeBag, newBoard, scoreWords, place, turn, winner } from '../src/games/crossword'
import raw from 'arcade-words.txt?raw'

const dict = new Set(['cat', 'bat', 'at', 'a'])
it('includes the playable dictionary and 100 tiles covering A to Z', () => {
  const list = new Set(raw.split('\n'))
  expect([...list].every((w) => /^[a-z]{2,15}$/.test(w))).toBe(true)
  for (const w of ['cat', 'bat', 'at', 'arcade']) expect(list.has(w)).toBe(true)
  expect(makeBag()).toHaveLength(100)
  expect(new Set(makeBag()).size).toBe(26)
})
it('never wraps horizontally or skips a gap', () => {
  const { board } = newBoard()
  board[13] = 'C'
  board[14] = 'A'
  board[15] = 'T'
  expect(scoreWords(board, 14, dict)).toEqual([])
  board[16] = 'A'
  board[18] = 'T'
  expect(scoreWords(board, 16, dict)).toEqual([])
})
it.each([
  [0, 1, 2],
  [12, 13, 14],
  [0, 15, 30],
  [194, 209, 224],
  [222, 223, 224],
  [180, 195, 210],
])('scores at edge %i', (i, j, k) => {
  const { board } = newBoard()
  board[i] = 'C'
  board[j] = 'A'
  board[k] = 'T'
  for (const pos of [i, j, k]) expect(scoreWords(board, pos, dict)).toEqual(['CAT'])
})
it('awards both directions on the same move, no singletons or duplicates', () => {
  let s = newBoard('CABAT'.split(''))
  for (const i of [30, 31, 2, 17]) s = place(s, i, dict)
  expect(s.scores).toEqual([0, 0])
  s = place(s, 32, dict)
  expect(s.scores).toEqual([6, 0])
  expect(s.words).toEqual(['CAT', 'BAT'])
  for (const i of [-1, 225, 32, 0.1]) expect(place(s, i, dict)).toBe(s)
})
it('gives the last two tiles to A, scores the final move and locks the game', () => {
  let state = newBoard([...Array(98).fill('X'), 'A', 'T'])
  for (let i = 0; i < 98; i++) {
    const { left, inBag, player } = turn(state.used)
    expect(player).toBe(Math.floor(i / 7) % 2)
    expect(i + left + inBag).toBe(100)
    state = place(state, i, dict)
  }
  expect(turn(state.used)).toEqual({ left: 2, inBag: 0, player: 0 })
  state = place(state, 223, dict)
  expect(turn(state.used).left).toBe(1)
  state = place(state, 224, dict)
  expect(state.scores).toEqual([2, 0])
  expect(turn(state.used).left).toBe(0)
  expect(place(state, 200, dict)).toBe(state)
  expect(winner(state.scores)).toBe('Player A wins!')
  expect(winner([1, 2])).toBe('Player B wins!')
  expect(winner([1, 1])).toContain('draw')
})

it('credits the seventh tile to A and the eighth tile to B', () => {
  let state = newBoard([...'XXXXCATT', ...Array(92).fill('E')])
  for (const index of [10, 12, 14, 45, 0, 1, 2]) state = place(state, index, dict)
  expect(state.scores).toEqual([3, 0])
  expect(turn(state.used).player).toBe(1)
  const next = place(state, 16, dict)
  expect(next.scores).toEqual([3, 2])
  expect(state.board[16]).toBe('')
})

it('does not award a valid substring of an invalid line', () => {
  const { board } = newBoard()
  board.splice(15, 4, ...'XCAT')
  expect(scoreWords(board, 18, dict)).toEqual([])
})
