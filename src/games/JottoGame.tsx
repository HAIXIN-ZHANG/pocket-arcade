import { useRef, useState } from 'react'
import { ArrowRight, Pencil } from 'lucide-react'
import { Dialog, Result, saveSetting, getSetting, type GameProps } from '../ui'
import { answers, evaluate } from './jotto'

import url from 'arcade-jotto.txt?url'

const response = await fetch(url)
if (!response.ok) throw new Error('Jotto word list unavailable')
const allowed = new Set((await response.text()).trim().split('\n'))
if (!answers.every((answer) => allowed.has(answer.toLowerCase())))
  throw new Error('Incomplete Jotto word list')

type Guess = NonNullable<ReturnType<typeof evaluate>>

export default function Jotto(game: GameProps) {
  const [secret] = useState(() => answers[Math.floor(Math.random() * answers.length)])
  const [value, input] = useState('')
  const [caret, setCaret] = useState(0)
  const [error, setError] = useState('')
  const [guesses, record] = useState<Guess[]>([])
  const [abandoned, giveUp] = useState(false)
  const [confirm, ask] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const won = guesses.at(-1)?.won
  const best = Number(getSetting('jotto')) || 0
  const count = guesses.length
  function submit() {
    const next = evaluate(value, secret, allowed)
    if (!next) {
      setError(
        /^[a-z]{5}$/i.test(value) ? 'Not in the word list.' : 'Enter five letters from A to Z.',
      )
      field.current?.focus()
      field.current?.select()
      setCaret(0)
      return
    }
    if (next.won && (!best || count + 1 < best)) saveSetting('jotto', String(count + 1))
    record([...guesses, next])
    game.activity(!next.won)
    game.sound(next.won ? 'win' : 'click')
    input('')
    setCaret(0)
    setError('')
    field.current?.focus()
    if (list.current) list.current.scrollTop = 0
  }
  return (
    <main className="jotto-layout">
      {won || abandoned ? (
        <Result game={game} title={won ? 'You cracked it!' : 'Word revealed'}>
          <p>
            The word was <strong>{secret}</strong>.
          </p>
          {!!best && <p>Fewest guesses · {best}</p>}
        </Result>
      ) : (
        <form
          className="guess-form"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <div className="cover" />
          <h2>Guess the word</h2>
          <p>Count each shared letter once.</p>
          <label className="letters">
            <input
              ref={field}
              aria-label="Five-letter guess"
              aria-describedby="error"
              value={value}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="characters"
              inputMode="text"
              maxLength={5}
              onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
              onClick={(e) => {
                const el = e.currentTarget
                const position = Math.min(
                  value.length,
                  Math.floor((e.nativeEvent.offsetX / el.clientWidth) * 5),
                )
                el.setSelectionRange(position, position)
                setCaret(position)
              }}
              onChange={(e) => {
                input(e.target.value)
                setCaret(e.target.selectionStart ?? 0)
                setError('')
                game.activity(!!count || !!e.target.value)
              }}
            />
            {Array.from({ length: 5 }, (_, i) => (
              <span
                aria-hidden
                key={i}
                className={'key ' + (i === Math.min(caret, 4) ? 'cursor' : '')}
              >
                {value[i]?.toUpperCase()}
              </span>
            ))}
          </label>
          <div role="alert" id="error">
            {error}
          </div>
          <button className="primary">
            Submit guess <ArrowRight />
          </button>
          <button type="button" className="link giveup" onClick={() => ask(true)}>
            Give up
          </button>
        </form>
      )}
      <section className="history">
        <h2>
          <Pencil fill="#ffda23" /> Guess history
        </h2>
        <p className="eyebrow">
          {count} {count === 1 ? 'attempt' : 'attempts'}
        </p>
        <div ref={list} className="scroll">
          <table>
            <thead>
              <tr>
                <th>Guess</th>
                <th>Matches</th>
              </tr>
            </thead>
            <tbody>
              {guesses
                .slice()
                .reverse()
                .map(({ word, matches }, i) => (
                  <tr key={count - i}>
                    <td>{word}</td>
                    <td>
                      <b>{matches}</b>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!count && <p>Your guesses will appear here.</p>}
        </div>
        <span className="sr-only" role="status">
          {count > 0 && `${guesses[count - 1].word}, ${guesses[count - 1].matches} matches`}
        </span>
      </section>
      <div className="scene" />
      {confirm && (
        <Dialog title="Reveal the word?" close={() => ask(false)}>
          <p>This ends the current game.</p>
          <button
            className="primary"
            onClick={() => {
              ask(false)
              giveUp(true)
              game.activity(false)
            }}
          >
            Reveal word
          </button>
          <button className="link" onClick={() => ask(false)}>
            Keep guessing
          </button>
        </Dialog>
      )}
    </main>
  )
}
