import { useEffect, useRef, useState, type ReactNode, type KeyboardEvent } from 'react'
import { ArrowLeft, RotateCcw, Trophy, X } from 'lucide-react'

export type GameProps = {
  activity: (playing: boolean) => void
  replay: () => void
  exit: () => void
  sound: (tone?: 'click' | 'win' | 'miss') => void
}

export function getSetting(key: string) {
  try {
    return localStorage.getItem('pocket.' + key)
  } catch {
    return null
  }
}
export function saveSetting(key: string, value: string) {
  try {
    localStorage.setItem('pocket.' + key, value)
  } catch {
    /* Records are optional. */
  }
}

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <button aria-label="Close" className="icon close" onClick={close}>
          <X />
        </button>
        <h2 id="modal-title">{title}</h2>
        {children}
      </section>
    </dialog>
  )
}

export function Result({
  title,
  children,
  game,
}: {
  title: string
  children: ReactNode
  game: GameProps
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  return (
    <section className="result">
      <Trophy aria-hidden="true" size={48} fill="#ffd426" />
      <h2 tabIndex={-1} ref={heading}>
        {title}
      </h2>
      {children}
      <button className="primary" onClick={game.replay}>
        <RotateCcw /> Play again
      </button>
      <button className="plain" onClick={game.exit}>
        <ArrowLeft /> Back to games
      </button>
    </section>
  )
}

// One tab stop for an entire board, including occupied squares.
export function useGrid(side: number, initial = 0) {
  const [cursor, setCursor] = useState(initial)
  function move(e: KeyboardEvent<HTMLDivElement>) {
    const row = Math.floor(cursor / side),
      col = cursor % side
    const moves: Record<string, number> = {
      ArrowLeft: col ? -1 : 0,
      ArrowRight: col < side - 1 ? 1 : 0,
      ArrowUp: row ? -side : 0,
      ArrowDown: row < side - 1 ? side : 0,
    }
    if (!(e.key in moves)) return
    e.preventDefault()
    const target = cursor + moves[e.key]
    e.currentTarget.querySelectorAll('button')[target]?.focus()
  }
  return {
    move,
    focus: (i: number) => ({ tabIndex: i === cursor ? 0 : -1, onFocus: () => setCursor(i) }),
  }
}
