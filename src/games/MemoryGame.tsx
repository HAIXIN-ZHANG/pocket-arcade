import { useEffect, useState } from 'react'
import { ArrowRight, Clock3, Flag, Layers, Star } from 'lucide-react'
import { getSetting, saveSetting, Result, useGrid, type GameProps } from '../ui'
import { flip, round, tick, type Round } from './memory'
import { Pixel } from './Pixel'

function Cards({ state, onFlip }: { state: Round; onFlip: (i: number) => void }) {
  const { focus, move } = useGrid(state.level * 2)
  return (
    <div
      className="cards"
      role="group"
      aria-label="Memory cards"
      onKeyDown={move}
      style={{ gridTemplateColumns: `repeat(${2 * state.level},1fr)` }}
    >
      {state.cards.map((name, i) => {
        const matched = state.matched.includes(i)
        const shown = matched || state.open.includes(i)
        return (
          <button
            autoFocus={i === 0}
            key={i}
            {...focus(i)}
            className={shown ? 'face-up' : ''}
            aria-label={`Card ${i + 1}, ${shown ? name : 'hidden'}${matched ? ', matched' : ''}`}
            aria-disabled={matched || state.open.length === 2}
            onClick={() => onFlip(i)}
          >
            <span className="card-inner">
              <span className="back">✦</span>
              <span className="front">{shown && <Pixel name={name} />}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function Memory(game: GameProps) {
  const [state, set] = useState<Round | null>(null)
  const phase = state?.phase
  const open = state?.open
  const best = Number(getSetting('memory')) || 0
  const { activity, sound } = game
  useEffect(() => {
    if (phase !== 'playing') return
    const timer = setInterval(() => {
      const t = performance.now()
      set((s) => s && tick(s, t))
    }, 100)
    return () => clearInterval(timer)
  }, [phase])
  useEffect(() => {
    if (phase !== 'playing' || open?.length !== 2) return
    const timer = setTimeout(
      () => set((s) => (s && s.open === open ? { ...s, open: [] } : s)),
      1000,
    )
    return () => clearTimeout(timer)
  }, [open, phase])
  useEffect(() => {
    if (!state || phase !== 'between') return
    const timer = setTimeout(() => {
      const next = round(state.level + 1, state.score, performance.now())
      set(next)
    }, 1500)
    return () => clearTimeout(timer)
  }, [phase, state])
  useEffect(() => {
    if (phase === 'timeout' || phase === 'won') activity(false)
  }, [phase, activity])

  function play(i: number) {
    if (!state) return
    const next = flip(state, i, performance.now())
    if (state === next) return
    if (next.score > best) saveSetting('memory', String(next.score))
    sound(next.score > state.score ? 'win' : next.open.length === 2 ? 'miss' : 'click')
    set(next)
  }
  return (
    <main className="memory-main">
      {!state ? (
        <section className="ready">
          <div className="cover" />
          <h2>Ready to match?</h2>
          <p>Flip two cards to find a pair. Clear three boards with 60 seconds on each.</p>
          {best > 0 && <p>Best score · {best}</p>}
          <button
            className="primary"
            onClick={() => {
              activity(true)
              sound()
              set(round(1, 0, performance.now()))
            }}
          >
            Start game <ArrowRight />
          </button>
        </section>
      ) : phase === 'timeout' || phase === 'won' ? (
        <Result game={game} title={phase === 'won' ? 'All pairs found!' : 'Time’s up!'}>
          <p>
            Level {state.level} · Score {state.score}
          </p>
          {best > 0 && <p>Personal best · {best}</p>}
        </Result>
      ) : phase === 'between' ? (
        <h2 role="status">Level {state.level} clear! Get ready…</h2>
      ) : (
        <section className="memory-play">
          <div className="stats" aria-live="polite">
            <span>
              <Flag fill="#ff8771" />
              Level {state.level} / 3
            </span>
            <span>
              <Layers fill="#ffa29b" />
              {state.matched.length / 2} / {state.cards.length / 2} pairs
            </span>
            <span>
              <Star fill="#ffda23" />
              Score {state.score}
            </span>
          </div>
          <div role="timer" className={'timer ' + (state.seconds <= 10 ? 'urgent' : '')}>
            <div>
              <span style={{ width: (state.seconds / 60) * 100 + '%' }} />
            </div>
            <Clock3 />
            {state.seconds}s
          </div>
          <Cards state={state} onFlip={play} />
        </section>
      )}
      <div className="scene" />
    </main>
  )
}
