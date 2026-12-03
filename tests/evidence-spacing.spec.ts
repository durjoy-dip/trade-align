import { expect, test, type Locator } from '@playwright/test'

async function checkSpacing(row: Locator) {
  const { gaps, thickness, selected, plain } = await row.evaluate(element => {
    const label = element.querySelector('th') ?? element
    const indicator = getComputedStyle(label, '::before')
    const thickness = parseFloat(indicator.borderInlineStartWidth)
    const indicatorEnd = label.getBoundingClientRect().left + parseFloat(indicator.insetInlineStart) + thickness
    const gaps = Array.from(element.querySelectorAll('th > span, th > small, dt'), text => {
      const range = document.createRange()
      range.selectNodeContents(text)
      return range.getBoundingClientRect().left - indicatorEnd
    })
    const rects = () => Array.from(element.children, cell => cell.getBoundingClientRect().toJSON())
    const selected = rects()
    const value = element.querySelector('.marked-value')
    element.classList.remove('marked')
    value?.classList.remove('marked-value')
    const plain = rects()
    element.classList.add('marked')
    value?.classList.add('marked-value')
    return { gaps, thickness, selected, plain }
  })
  expect(thickness).toBe(3)
  expect(gaps.length).toBeGreaterThan(0)
  for (const gap of gaps) expect(gap).toBeCloseTo(12, 1)
  expect(selected).toEqual(plain)
}

for (const width of [360, 1440]) {
  test('evidence gutter and stable columns at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#compare')
    await page.evaluate(() => document.fonts.ready)
    await checkSpacing(page.locator('.pane-slot.active tr.marked'))
    await page.getByRole('button', { name: 'P4 · Carton 60', exact: true }).click()
    await checkSpacing(page.locator('.pane-slot.active tr.marked'))
    await page.goto('/#compare/weights')
    await checkSpacing(page.locator('.pane-slot.active [data-line="net"].marked'))
  })
}
