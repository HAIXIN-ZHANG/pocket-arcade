import { useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Check, ShoppingBag, ZoomIn, ZoomOut } from 'lucide-react'
import url from 'arcade-words.txt?url'
import { newBoard, place, size, tiles, turn, winner } from './crossword'
import { Result, useGrid, type GameProps } from '../ui'

// Loaded only when this module is requested by the Crossword route.
const response = await fetch(url)
if (!response.ok) throw new Error('Dictionary unavailable')
const dictionary = new Set((await response.text()).trim().split('\n'))
if (!dictionary.has('cat')) throw new Error('Invalid dictionary')

export default function Crossword(game: GameProps) {
  const [state, dispatch] = useReducer(
    (s: ReturnType<typeof newBoard>, i: number) => place(s, i, dictionary),
    undefined,
    () => newBoard(),
  )
  const { scores, used, words, board, last, bag } = state
  const { player, left, inBag } = turn(used)
  const [selected, select] = useState<number | null>(null)
  const [zoom, setZoom] = useState(() => matchMedia('(max-width: 500px)').matches)
  const viewport = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = viewport.current
    if (!zoom || !view) return
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2
    view.scrollTop = (view.scrollHeight - view.clientHeight) / 2
  }, [zoom])
  const [hover, setHover] = useState<number | null>(null)
  const { focus, move } = useGrid(size, 112)
  const done = used === tiles
  const preview = selected ?? hover
  const tile = bag[used]
  const lastText =
    last < 0
      ? 'No moves yet'
      : words.map((w) => w + ' +' + w.length).join(' · ') || board[last] + ' +0'
  function commit(index: number) {
    if (done || board[index]) return
    game.activity(used + 1 < tiles)
    game.sound(used + 1 === tiles ? 'win' : 'click')
    dispatch(index)
    select(null)
    setHover(null)
  }
  return (
    <main className="cross-layout">
      <div ref={viewport} className={'board-view ' + (zoom && !done ? 'zoom' : '')}>
        <div
          className="board"
          role="group"
          aria-label="Crossword board"
          onKeyDown={move}
          onPointerLeave={() => setHover(null)}
        >
          {board.map((v, i) => (
            <button
              key={i}
              {...focus(i)}
              aria-label={`Row ${Math.floor(i / size) + 1} column ${(i % size) + 1}, ${v || 'empty'}`}
              aria-disabled={!!v || done}
              className={
                v ? (i === last ? 'placed latest' : 'placed') : preview === i ? 'preview' : ''
              }
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHover(i)
              }}
              onClick={(e) => {
                if (done || v) return
                if (
                  e.detail === 0 ||
                  (!matchMedia('(max-width: 760px)').matches &&
                    ('pointerType' in e.nativeEvent
                      ? e.nativeEvent.pointerType === 'mouse'
                      : matchMedia('(pointer:fine)').matches))
                )
                  commit(i)
                else select(i)
              }}
            >
              {v || (i === preview ? tile : '')}
            </button>
          ))}
        </div>
      </div>
      {done ? (
        <Result game={game} title={winner(scores)}>
          <p>
            Player A · {scores[0]} &nbsp; Player B · {scores[1]}
          </p>
          <p>Last move · {lastText}</p>
        </Result>
      ) : (
        <section className="scorecard" aria-label="Turn information">
          <div className="scores" aria-live="polite">
            {scores.map((points, i) => (
              <div key={i} className={i === player ? 'active' : ''}>
                <span>
                  {i === player ? '▸ ' : ''}Player {'AB'[i]}
                </span>
                <strong>{points}</strong>
              </div>
            ))}
          </div>
          <div className="turn" aria-live="polite">
            <h2>Player {'AB'[player]}’s turn</h2>
            <strong className="key next" aria-label={'Next letter ' + tile}>
              {tile}
            </strong>
            <div>
              {left} {left === 1 ? 'tile' : 'tiles'} left
              <div className="dots" aria-hidden>
                {Array.from({ length: 7 }, (_, i) => (
                  <i key={i} className={i < left ? 'filled' : ''} />
                ))}
              </div>
            </div>
            <button
              aria-label={zoom ? 'Zoom out' : 'Zoom in'}
              className="icon zoom-btn"
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? <ZoomOut /> : <ZoomIn />}
            </button>
          </div>
          <div className="move-info">
            <span>
              <ShoppingBag size={20} /> In bag <b>{inBag}</b>
            </span>
            <span aria-live="polite">
              Last move <b>{lastText}</b>
            </span>
          </div>
          <button
            className="primary confirm-tile"
            hidden={selected === null}
            onClick={() => selected !== null && commit(selected)}
          >
            <Check />
            Place {tile}
          </button>
          <span className="touch-hint" hidden={selected !== null}>
            {zoom ? 'Drag to pan. Tap a square to select.' : 'Select a square, then confirm.'}
          </span>
          <div className="scene" />
        </section>
      )}
    </main>
  )
}
