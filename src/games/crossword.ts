import { shuffle } from './random'

export const size = 15
export const tiles = 100
const turnSize = 7

// Fixed frequencies keep vowels available without changing the order within a turn.
export function makeBag() {
  const counts = [9, 2, 2, 4, 14, 2, 3, 2, 9, 1, 1, 4, 2, 6, 8, 2, 1, 6, 4, 6, 4, 2, 2, 1, 2, 1]
  return shuffle(counts.flatMap((n, i) => Array<string>(n).fill(String.fromCharCode(65 + i))))
}

export function newBoard(bag = makeBag()) {
  return {
    bag,
    board: Array<string>(size * size).fill(''),
    scores: [0, 0],
    used: 0,
    last: -1,
    words: [] as string[],
  }
}
export type Board = ReturnType<typeof newBoard>

export function turn(used: number) {
  const left = Math.min(tiles - used, turnSize - (used % turnSize))
  return { player: Math.floor(used / turnSize) % 2, left, inBag: tiles - used - left }
}

export function scoreWords(board: string[], index: number, dictionary: ReadonlySet<string>) {
  const words: string[] = []
  for (const [dy, dx] of [
    [0, 1],
    [1, 0],
  ]) {
    let y = Math.floor(index / size),
      x = index % size
    const cell = (row: number, col: number) =>
      row >= 0 && col >= 0 && row < size && col < size ? board[row * size + col] : ''
    while (cell(y - dy, x - dx)) {
      y -= dy
      x -= dx
    }
    let word = ''
    while (cell(y, x)) {
      word += cell(y, x)
      y += dy
      x += dx
    }
    if (word.length >= 2 && dictionary.has(word.toLowerCase())) words.push(word)
  }
  return words
}

export function place(state: Board, index: number, dictionary: ReadonlySet<string>): Board {
  if (state.used >= tiles || state.board[index] !== '' || !Number.isInteger(index)) return state
  const board = [...state.board]
  board[index] = state.bag[state.used]
  const words = scoreWords(board, index, dictionary)
  const scores = [...state.scores]
  scores[turn(state.used).player] += words.reduce((sum, w) => sum + w.length, 0)
  return { ...state, board, words, scores, used: state.used + 1, last: index }
}

export function winner([a, b]: number[]) {
  return a === b ? 'It’s a draw!' : a > b ? 'Player A wins!' : 'Player B wins!'
}
