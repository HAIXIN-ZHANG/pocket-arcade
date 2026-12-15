import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dictionary from 'word-list'

// Give Vite the same static assets for dev, Vitest (?raw) and builds (?url).
const words = readFileSync(dictionary, 'utf8').split(/\r?\n/)
const cache = resolve('node_modules/.pocket-arcade')
mkdirSync(cache, { recursive: true })
function wordFile(name: string, pattern: RegExp) {
  const path = resolve(cache, name + '.txt')
  writeFileSync(path, words.filter((word) => pattern.test(word)).join('\n'))
  return path
}

export default defineConfig({
  base: './',
  resolve: {
    alias: [
      { find: /^arcade-words[.]txt/, replacement: wordFile('words', /^[a-z]{2,15}$/) },
      { find: /^arcade-jotto[.]txt/, replacement: wordFile('jotto', /^[a-z]{5}$/) },
    ],
  },
})
