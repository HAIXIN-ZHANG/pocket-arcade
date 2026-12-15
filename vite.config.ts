import { defineConfig } from 'vite'
import dictionary from 'word-list'

export default defineConfig({
  base: './',
  resolve: { alias: [{ find: /^arcade-words[.]txt/, replacement: dictionary }] },
})
