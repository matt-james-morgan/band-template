#!/usr/bin/env node
// Page-change check: clicks real links between pages and fails on a full reload, a visible scroll
// glide, a missing fade, or Back losing the scroll position.
//
//   npm i -D puppeteer-core
//   node scripts/check-page-changes.mjs http://localhost:5173 / /music/ /shows/
//
// Give two or more paths. Each page must link to the next one. Run it on the dev server AND the built
// site. Uses the installed Google Chrome, headless. Set CHROME_PATH if it isn't found.
import { existsSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const [base, ...paths] = process.argv.slice(2)
if (!base || paths.length < 2) {
  console.error('Usage: check-page-changes.mjs <base url> <path> <path> [...]')
  process.exit(2)
}
const executablePath = process.env.CHROME_PATH || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
].find(existsSync)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath, headless: true })
let failed = 0

for (const width of [390, 1280]) {
  for (const [i, from] of paths.entries()) {
    const to = paths[(i + 1) % paths.length]
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    await page.setViewport({ width, height: 800, isMobile: width < 768, hasTouch: width < 768 })
    await page.goto(base.replace(/\/$/, '') + from, { waitUntil: 'networkidle0' })
    await wait(400)
    const start = await page.evaluate(async () => {
      scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 300))
      window.sameDocument = true
      window.fades = 0
      const original = document.startViewTransition?.bind(document)
      if (original) document.startViewTransition = (...a) => { window.fades++; return original(...a) }
      return Math.round(scrollY)
    })
    const clicked = await page.evaluate((to) => {
      const clean = (p) => p.replace(/\/$/, '') || '/'
      const link = [...document.links].find((a) => a.origin === location.origin && !a.hash && clean(a.pathname) === clean(to))
      if (!link) return false
      window.positions = []
      const t = performance.now()
      const log = () => { positions.push(Math.round(scrollY)); if (performance.now() - t < 1500) requestAnimationFrame(log) }
      log()
      link.click()
      return true
    }, to)
    const problems = []
    if (!clicked) problems.push(`no link to ${to} on this page`)
    else {
      await wait(1800)
      const r = await page.evaluate(() => ({ same: window.sameDocument, fades: window.fades, y: Math.round(scrollY), stops: new Set(window.positions).size }))
      if (!r.same) problems.push('full page reload')
      else {
        if (!r.fades) problems.push('no fade')
        if (r.stops > 2) problems.push(`page glides while it changes (${r.stops} scroll positions, expected 2)`)
        if (r.y) problems.push(`opens at ${r.y}px, not the top`)
        await page.evaluate(() => history.back())
        await wait(1200)
        const back = await page.evaluate(() => Math.round(scrollY))
        if (Math.abs(back - start) > 5) problems.push(`Back returns to ${back}px, not ${start}px`)
      }
    }
    problems.push(...errors)
    console.log(`${problems.length ? '✗' : '✓'} ${width}px ${from} → ${to}${start ? '' : ' (page too short to test scrolling)'}`)
    for (const p of problems) console.log(`    ${p}`)
    if (problems.length) failed++
    await page.close()
  }
}
await browser.close()
console.log(failed ? `\n${failed} failed` : '\nAll page changes are smooth')
process.exit(failed ? 1 : 0)
