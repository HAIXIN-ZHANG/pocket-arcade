import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage()
  page.setDefaultTimeout(3500)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const input = page.getByLabel('Five-letter guess')
  const length = () => page.evaluate(() => history.length)
  const prompts = []
  page.on('dialog', async (dialog) => {
    prompts.push(dialog.type())
    await dialog.dismiss()
  })
  const lobby = async () => {
    await button('Play Jotto').waitFor()
    assert.equal(page.url(), base)
  }

  // Give Back a real preceding document. Leaving via the app must not bury
  // an abandoned round between the original shelf and this page.
  await page.goto(base + 'notices.txt')
  await page.goto(base)
  await button('Play Jotto').click()
  await input.fill('ABC')
  const initial = await length()
  await button('Back to games').click()
  await button('Keep playing').click()
  assert.equal(await input.inputValue(), 'ABC')
  assert.equal(await length(), initial)
  await button('Back to games').click()
  await button('Leave game').click()
  await lobby()
  assert.equal(await length(), initial)
  await page.goBack()
  assert.equal(page.url(), base + 'notices.txt')
  await page.goForward()
  await lobby()
  await page.goForward()
  assert.equal(await input.inputValue(), '')

  // History traversal discards a round without a second, native prompt.
  await input.fill('HELLO')
  await page.goBack()
  await lobby()
  assert.equal(await length(), initial)
  await page.goForward()
  assert.equal(await input.inputValue(), '')
  await input.fill('WORLD')
  await button('Back to games').click()
  await page.goBack()
  await lobby()
  assert.equal(await page.getByRole('dialog').count(), 0)
  assert.deepEqual(prompts, [])

  // Switching fragments and traversing Forward both start fresh.
  await page.goForward()
  await input.fill('HELLO')
  await page.evaluate(() => {
    location.hash = 'memory'
  })
  await button('Start game').click()
  await page.goBack()
  assert.equal(await input.inputValue(), '')
  await input.fill('ABC')
  await page.goForward()
  await button('Start game').waitFor()
  assert.deepEqual(prompts, [])

  // A direct link has no known lobby to traverse back to.
  await page.goto(base + 'notices.txt')
  await page.goto(base + '?demo=1#memory')
  const deepLength = await length()
  await button('Start game').click()
  await button('Back to games').click()
  await button('Keep playing').click()
  await page.getByRole('timer').waitFor()
  await button('Back to games').click()
  await button('Leave game').click()
  await button('Play Memory').waitFor()
  assert.equal(page.url(), base + '?demo=1')
  assert.equal(await length(), deepLength)
  assert.deepEqual(prompts, [])
  await page.goBack()
  assert.equal(page.url(), base + 'notices.txt')

  await page.goto(base + '#jotto')
  await input.click()
  await input.fill('WORLD')
  await Promise.all([page.waitForEvent('dialog'), page.evaluate(() => location.reload())])
  assert.equal(await input.inputValue(), 'WORLD')
  await Promise.all([page.waitForEvent('dialog'), page.evaluate(() => history.back())])
  assert.equal(prompts.at(-1), 'beforeunload')
  assert.equal(await input.inputValue(), 'WORLD')
  await button('Back to games').click()
  await button('Leave game').click()
  await lobby()
  assert.deepEqual(prompts, ['beforeunload', 'beforeunload'])
  console.log('Navigation checks passed')
} finally {
  await browser?.close()
  await server.close()
}
