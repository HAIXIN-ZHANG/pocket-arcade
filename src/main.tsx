import { lazy, StrictMode, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  CircleHelp,
  RotateCw,
  UserRound,
  UsersRound,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Pixel } from './games/Pixel'
import Memory from './games/MemoryGame'
import { Dialog, getSetting, saveSetting, type GameProps } from './ui'
import './style.css'

function WordListError() {
  return (
    <main>
      <p>Couldn’t load the word list.</p>
      <button className="primary" onClick={() => location.reload()}>
        Try again
      </button>
    </main>
  )
}
const Crossword = lazy(() =>
  import('./games/CrosswordGame').catch(() => ({ default: WordListError })),
)
const Jotto = lazy(() => import('./games/JottoGame').catch(() => ({ default: WordListError })))
const games = {
  crossword: {
    name: 'Crossword',
    component: Crossword,
    description: 'Take turns building words.',
    icon: 'ABC',
    rules: [
      'Two players share one screen. A starts. Place the next letter on any empty square. After seven tiles, the turn passes.',
      'Tap a square and confirm, click with a mouse, or move with the arrow keys and press Enter.',
      'Read the full unbroken line through your tile in each direction. Every valid word of two or more letters scores its length. A move without a word still uses a tile.',
      'A gets the last two tiles. After 100 moves, the higher score wins.',
    ],
  },
  memory: {
    name: 'Memory',
    component: Memory,
    description: 'Race the clock to find pairs.',
    icon: <Pixel name="Cherries" />,
    rules: [
      'Match all the pairs on each board, from 2 × 2 to 4 × 4 to 6 × 6. Each level starts with 60 seconds.',
      'Tap a card or use the arrow keys and Space. The first card stays open until you choose a different one. A mismatch flips back after one second.',
      'Each pair earns the remaining seconds × level squared. The timer keeps running while you read the rules.',
    ],
  },
  jotto: {
    name: 'Jotto',
    component: Jotto,
    description: 'Crack the five-letter word.',
    icon: '?',
    rules: [
      'Type a five-letter English word and press Enter. Try as many guesses as you like.',
      'Each shared letter counts once, wherever it appears. If the answer were PEARL, PAPER would match four letters.',
      'Only the exact word wins. A word can contain repeated letters.',
    ],
  },
}
type Id = keyof typeof games
type Entry = { index: number; fromLobby: boolean }
type Panel = 'About' | 'Credits' | 'Rules' | 'Restart' | 'Leave'
const ids = Object.keys(games) as Id[]
function route() {
  const id = location.hash.slice(1) as Id
  return ids.includes(id) ? id : null
}

let audio: AudioContext | undefined
function tone(type: 'click' | 'win' | 'miss' = 'click') {
  if (!window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const oscillator = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime
    oscillator.type = 'triangle'
    oscillator.frequency.value = type === 'miss' ? 260 : 520
    oscillator.frequency.setValueAtTime(
      type === 'win' ? 790 : type === 'miss' ? 160 : 600,
      now + 0.055,
    )
    gain.gain.setValueAtTime(0.075, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start()
    oscillator.stop(now + 0.2)
  } catch {
    /* Audio may be disabled by the browser. Keep game controls usable. */
  }
}

function App() {
  const [id, open] = useState(route)
  const entry = useRef<Entry>(history.state?.arcade ?? { index: 0, fromLobby: false })
  const returning = useRef(false)
  const [panel, show] = useState<Panel | null>(null)
  const [active, activity] = useState(false)
  const [session, newSession] = useState(0)
  const [soundOn, toggle] = useState(() => getSetting('sound') !== 'off')
  const sound: GameProps['sound'] = (type) => {
    if (soundOn) tone(type)
  }
  const current = id && games[id]
  const Game = current && current.component

  useEffect(() => {
    document.title = current ? current.name + ' · Pocket Arcade' : 'Pocket Arcade'
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [current, session])
  useEffect(() => {
    if (!history.state?.arcade)
      history.replaceState({ ...history.state, arcade: entry.current }, '')

    function change(event: PopStateEvent) {
      const previous = entry.current
      // A manually entered fragment creates an unmarked entry after the current one.
      const target: Entry = event.state?.arcade ?? { index: previous.index + 1, fromLobby: !id }
      if (!event.state?.arcade) history.replaceState({ ...event.state, arcade: target }, '')
      const next = route()
      const confirmed = returning.current && !next
      returning.current = false
      if (
        next !== id &&
        active &&
        !confirmed &&
        (panel === 'Leave' || !window.confirm('Leave this game? Your current round will be lost.'))
      ) {
        // Undo the traversal without truncating Forward or remounting the game.
        history.go(previous.index - target.index)
        return
      }
      entry.current = target
      if (next === id) return
      show(null)
      activity(false)
      open(next)
    }
    function unload(event: BeforeUnloadEvent) {
      if (returning.current) return
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('popstate', change)
    if (active) window.addEventListener('beforeunload', unload)
    return () => {
      window.removeEventListener('popstate', change)
      window.removeEventListener('beforeunload', unload)
    }
  }, [id, active, panel])

  function navigate(next: Id) {
    sound()
    entry.current = { index: entry.current.index + 1, fromLobby: true }
    history.pushState({ arcade: entry.current }, '', '#' + next)
    open(next)
  }
  function replay() {
    show(null)
    activity(false)
    newSession((n) => n + 1)
    sound()
  }
  function exit() {
    if (returning.current) return
    sound()
    if (entry.current.fromLobby) {
      returning.current = true
      history.back()
      return
    }
    // Direct links have no guaranteed in-app predecessor.
    history.replaceState(history.state, '', location.pathname + location.search)
    show(null)
    activity(false)
    open(null)
  }
  const close = () => show(null)
  const audioButton = (
    <button
      className="icon sound"
      aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
      onClick={() => {
        toggle(!soundOn)
        saveSetting('sound', soundOn ? 'off' : 'on')
        if (!soundOn) tone()
      }}
    >
      {soundOn ? <Volume2 /> : <VolumeX />}
    </button>
  )
  const logo = <img src="./console.svg" alt="" />
  let content: ReactNode
  if (panel === 'About')
    content = (
      <>
        <p>
          Three pocket-sized games for a quiet break. Play solo, or share a screen for Crossword.
        </p>
        <p>
          Rounds stay in this tab. Sound preferences, your best Memory score and fewest Jotto
          guesses are stored on this device when available.
        </p>
      </>
    )
  if (panel === 'Credits')
    content = (
      <>
        <p>
          Built from Haixin Zhang’s original Crossword, card game and Jotto projects. Pixel
          landscapes created with ImageGen.
        </p>
        <p>
          Nunito and Figtree type, Lucide icons and the English word list from word-list and
          atebits.
        </p>
        <a href="./notices.txt" target="_blank" rel="noreferrer">
          Sources and licenses ↗
        </a>
      </>
    )
  if (panel === 'Rules' && current) content = current.rules.map((t) => <p key={t}>{t}</p>)
  if (panel === 'Restart' || panel === 'Leave')
    content = (
      <>
        <p>Your current round will be lost.</p>
        <button className="primary" onClick={panel === 'Restart' ? replay : exit}>
          {panel === 'Restart' ? 'Restart game' : 'Leave game'}
        </button>
        <button className="link" onClick={close}>
          Keep playing
        </button>
      </>
    )

  return (
    <div className={'app ' + (id ?? 'lobby')}>
      {current && Game ? (
        <>
          <header className="game-header">
            <button
              className="plain back-games"
              aria-label="Back to games"
              onClick={() => (active ? show('Leave') : exit())}
            >
              {logo}
              <ArrowLeft />
              <span>Games</span>
            </button>
            <h1 tabIndex={-1}>
              <i aria-hidden>{current.icon}</i>
              {current.name}
            </h1>
            <nav>
              {audioButton}
              <button className="icon" aria-label="Rules" onClick={() => show('Rules')}>
                <CircleHelp />
              </button>
              <button
                className="icon"
                aria-label="Restart"
                onClick={() => (active ? show('Restart') : replay())}
              >
                <RotateCw />
              </button>
            </nav>
          </header>
          <Suspense fallback={<p role="status">Loading words…</p>}>
            <Game key={session} activity={activity} replay={replay} exit={exit} sound={sound} />
          </Suspense>
        </>
      ) : (
        <>
          <header className="home-header">
            <div>{logo}Pocket Arcade</div>
            {audioButton}
          </header>
          <main className="picker">
            <div className="intro">
              <h1 tabIndex={-1}>
                Pick a <span>game.</span>
              </h1>
              <p>Three little games. Ready when you are.</p>
            </div>
            <div className="shelf">
              {ids.map((key, i) => {
                const g = games[key]
                return (
                  <button
                    key={key}
                    className={'ticket ' + key}
                    aria-label={'Play ' + g.name}
                    onClick={() => navigate(key)}
                  >
                    <span className="cover">
                      <b>0{i + 1}</b>
                    </span>
                    <span className="details">
                      <span className="eyebrow">
                        {i === 0 ? <UsersRound /> : <UserRound />}
                        {i === 0 ? '2 players' : '1 player'}
                      </span>
                      <strong>{g.name}</strong>
                      <span className="description">{g.description}</span>
                      <span className="primary">
                        Play <ArrowRight />
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </main>
          <footer>
            <button onClick={() => show('About')}>About</button> ·{' '}
            <button onClick={() => show('Credits')}>Credits</button>
          </footer>
        </>
      )}
      {panel && (
        <Dialog
          title={
            panel === 'Rules'
              ? current?.name + ' rules'
              : panel === 'Restart'
                ? 'Start over?'
                : panel === 'Leave'
                  ? 'Leave game?'
                  : panel
          }
          close={close}
        >
          {content}
        </Dialog>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
