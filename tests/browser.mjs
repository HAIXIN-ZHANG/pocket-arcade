import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'

const out = 'output/playwright'
await mkdir(out, { recursive: true })
const server = await preview({ preview: { port: 0, host: '127.0.0.1' } })
const base = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch()
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [360, 800],
    [768, 1024],
    [1440, 900],
  ]) {
    const mobile = width <= 760
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(4500)
    const errors = []
    page.on('pageerror', (e) => console.error(e))
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('request', (r) => {
      if (!r.url().startsWith(base) && !r.url().startsWith('data:')) errors.push(r.url())
    })
    // Stable decks and an APPLE secret without exposing state in production.
    await page.addInitScript(() => {
      Math.random = () => 0
    })
    await page.goto(base)
    const btn = (name) => page.getByRole('button', { name, exact: true })
    const hit = async (locator) => (mobile ? locator.tap() : locator.click())
    const click = async (name) => hit(btn(name))
    const visible = async (text) => page.getByText(text, { exact: true }).first().waitFor()
    const snap = async (name) => {
      await page.evaluate(() => document.fonts.ready)
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        name + ' overflow ' + width,
      )
      await page.screenshot({ path: `${out}/${width}-${name}.png`, fullPage: true })
    }
    await snap('lobby')
    const wordRequests = () =>
      page.evaluate(
        () =>
          performance.getEntriesByType('resource').filter((r) => r.name.includes('/words-')).length,
      )
    assert.equal(await wordRequests(), 0)
    await click('Mute sound')
    await click('Enable sound')
    await click('Credits')
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
    assert.equal(await page.locator('.ticket').count(), 3)
    await click('Play Crossword')
    const cells = page.locator('.board button')
    await cells.first().waitFor()
    assert.equal(await wordRequests(), 1)
    assert.equal(await cells.count(), 225)
    if (!mobile) await cells.nth(110).hover()
    const heights = await cells.evaluateAll((nodes) =>
      nodes.map((n) => n.getBoundingClientRect().height),
    )
    assert.ok(Math.max(...heights) - Math.min(...heights) < 1)
    const place = async (i) => {
      await hit(cells.nth(i))
      if (mobile) await hit(page.locator('.confirm-tile'))
    }
    await place(112)
    if (mobile) await cells.nth(111).tap()
    await snap('crossword')
    if (mobile) {
      await click('Zoom in')
      assert.ok((await cells.first().boundingBox()).width > 35)
      await click('Zoom out')
    }
    await hit(page.locator('.back-games'))
    await click('Keep playing')
    assert.equal(await page.locator('.placed').count(), 1)
    await click('Rules')
    await click('Close')
    await click('Restart')
    await click('Restart game')
    if (width === 1366 || width === 390) {
      await cells.first().focus()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
      assert.ok(await cells.nth(1).innerText())
      for (let i = 0; i < 100; i++) {
        if (i === 1) continue
        if (i === 7) await visible('Player B’s turn')
        if (i === 98) await visible('2 tiles left')
        if (i === 99) await visible('1 tile left')
        await place(i)
      }
      await btn('Play again').waitFor()
      assert.equal(await page.locator('.placed').count(), 100)
      await click('Play again')
      assert.equal(await page.locator('.placed').count(), 0)
    }
    const back = async () => hit(page.locator('.back-games'))
    await back()
    await click('Play Jotto')
    assert.ok(!(await page.locator('body').innerHTML()).includes('APPLE'))
    const guess = page.getByLabel('Five-letter guess')
    const submit = async (word) => {
      await guess.fill(word)
      await guess.press('Enter')
    }
    await submit('x')
    await visible('Enter five letters from A to Z.')
    for (const word of ['BONES', 'TRAIN', 'PARKA']) await submit(word)
    await guess.fill('ALLEY')
    await snap('jotto')
    await guess.press('ArrowLeft')
    await guess.press('ArrowLeft')
    assert.equal(await page.locator('.letters .cursor').textContent(), 'E')
    await click('Submit guess')
    assert.equal(await page.locator('tbody b').first().textContent(), '3')
    await submit('PEPLA')
    assert.equal(await page.locator('tbody b').first().textContent(), '4')
    await submit('apple')
    await visible('You cracked it!')
    await click('Play again')
    assert.equal(await page.locator('tbody tr').count(), 0)
    await click('Give up')
    await click('Reveal word')
    await visible('Word revealed')
    await back()
    await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') })
    await page.clock.pauseAt(new Date('2026-01-01T10:00:15Z'))
    await click('Play Memory')
    await click('Start game')
    const cards = page.locator('.cards button')
    // Learn the board using only visible cards. Tapping the same card closes it.
    const learn = async (n) => {
      const pairs = new Map()
      for (let i = 0; i < n; i++) {
        const card = cards.nth(i)
        await hit(card)
        const name = (await card.getAttribute('aria-label')).split(', ')[1]
        assert.notEqual(name, 'hidden')
        if (!pairs.has(name)) pairs.set(name, [])
        pairs.get(name).push(i)
        await hit(card)
      }
      return [...pairs.values()]
    }
    const complete = async (pairs) => {
      for (const [a, b] of pairs) {
        await hit(cards.nth(a))
        await hit(cards.nth(b))
      }
    }
    const reset = async () => {
      await click('Restart')
      await click('Restart game')
      await click('Start game')
      await page.clock.runFor(1600)
      await visible('Level 1 / 3')
      await visible('Score 0')
      assert.equal(await page.locator('.face-up').count(), 0)
    }
    const one = await learn(4)
    await hit(cards.nth(one[0][0]))
    await hit(cards.nth(one[1][0]))
    assert.equal(await page.locator('.face-up').count(), 2)
    await page.clock.runFor(1001)
    assert.equal(await page.locator('.face-up').count(), 0)
    await hit(cards.nth(one[0][0]))
    await hit(cards.nth(one[1][0]))
    await reset()
    await complete(one)
    await reset()
    await complete(one)
    await page.clock.runFor(1501)
    assert.ok(await cards.first().evaluate((el) => el === document.activeElement))
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Space')
    assert.equal(await cards.nth(1).getAttribute('class'), 'face-up')
    await page.keyboard.press('Space')
    const two = await learn(16)
    await page.clock.runFor(18000)
    await complete(two.slice(0, 2))
    await visible('Score 454')
    await snap('memory')
    if (width === 1366 || width === 390) {
      await complete(two.slice(2))
      await page.clock.runFor(1501)
      await snap('level3')
      await complete(await learn(36))
      await visible('All pairs found!')
      await click('Play again')
      await click('Start game')
      await page.clock.fastForward(61000)
      await visible('Time’s up!')
      await back()
    } else {
      await back()
      await click('Leave game')
    }
    await page.clock.fastForward(62000)
    await btn('Play Crossword').waitFor()
    assert.deepEqual(errors, [])
    console.log(width + ' × ' + height + ' passed')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
