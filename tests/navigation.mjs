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
  let allow = false
  page.on('dialog', async (dialog) => {
    prompts.push(dialog.type())
    if (allow) await dialog.accept()
    else await dialog.dismiss()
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
  for (let i = 1; i <= 2; i++) {
    await page.goBack()
    await page.waitForURL(base + '#jotto')
    assert.equal(await input.inputValue(), 'ABC')
    assert.equal(prompts.length, i)
    assert.equal(await length(), initial)
  }
  await button('Back to games').click()
  await page.goBack()
  await page.waitForURL(base + '#jotto')
  await button('Keep playing').click()
  assert.equal(await input.inputValue(), 'ABC')
  assert.equal(prompts.length, 2)
  await button('Back to games').click()
  await button('Leave game').click()
  await lobby()
  assert.equal(prompts.length, 2)
  assert.equal(await length(), initial)
  await page.goBack()
  assert.equal(page.url(), base + 'notices.txt')
  await page.goForward()
  await lobby()
  await page.goForward()
  assert.equal(await input.inputValue(), '')

  // A new fragment is also a destination. Canceling Forward must restore
  // the same session without deleting the destination or the lobby.
  await input.fill('HELLO')
  await page.evaluate(() => {
    location.hash = 'memory'
  })
  await page.waitForURL(base + '#jotto')
  assert.equal(await input.inputValue(), 'HELLO')
  await page.goForward()
  await page.waitForURL(base + '#jotto')
  assert.equal(await input.inputValue(), 'HELLO')
  assert.deepEqual(prompts, Array(4).fill('confirm'))
  allow = true
  await page.goForward()
  await button('Start game').waitFor()
  assert.equal(prompts.length, 5)
  await page.goBack()
  await input.fill('ABC')
  await page.goBack()
  await lobby()
  assert.deepEqual(prompts, Array(6).fill('confirm'))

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
  assert.equal(prompts.length, 6)
  await page.goBack()
  assert.equal(page.url(), base + 'notices.txt')

  await page.goto(base + '#jotto')
  await input.click()
  await input.fill('WORLD')
  allow = false
  await Promise.all([page.waitForEvent('dialog'), page.evaluate(() => history.back())])
  assert.equal(prompts.at(-1), 'beforeunload')
  assert.equal(await input.inputValue(), 'WORLD')
  await button('Back to games').click()
  await button('Leave game').click()
  await lobby()
  assert.equal(prompts.length, 7)
  console.log('Navigation checks passed')
} finally {
  await browser?.close()
  await server.close()
}
