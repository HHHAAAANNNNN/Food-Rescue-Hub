import { expect, test } from '@playwright/test'

test.describe('NourishHub portfolio smoke flow', () => {
  test('switches language, filters regions, logs a donation, and navigates to region detail', async ({
    page,
  }) => {
    await page.goto('./')

    await expect(page).toHaveTitle(/NourishHub/)
    await expect(page.getByTestId('hero-rescued')).toHaveText('374kg')

    // Switch language to Indonesian via desktop dropdown
    await page.locator('.btn-language').click()
    await page.getByRole('option', { name: /Indonesia/i }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')

    // Filter regions by search
    const searchInput = page.locator('input.region-search')
    await searchInput.fill('Harmoni')
    await expect(page.locator('.region-card')).toHaveCount(1)
    await searchInput.fill('')
    await expect(page.locator('.region-card')).toHaveCount(3)

    // Record a new surplus donation via modal and verify live hero KPI update
    await page.locator('.toolbar-actions .action-btn').first().click()
    await page.locator('.modal-card input[type="text"]').first().fill('Cafe Nusantara')
    await page.locator('.modal-card input[type="text"]').nth(1).fill('buah')
    await page.locator('.modal-card input[type="number"]').first().fill('26')
    await page.locator('.modal-card button[type="submit"]').click()

    await expect(page.locator('.form-success')).toBeVisible()
    await page.locator('.modal-close').click()
    await expect(page.getByTestId('hero-rescued')).toHaveText('400kg')

    // Navigate to Region 1 detail view and verify dark layout & stats
    await page.locator('.region-card').first().click()
    await expect(page).toHaveURL(/\/region\/1$/)
    await expect(page.locator('.region-header h1')).toContainText('RT 01 Kelurahan Sukamaju')
    await expect(page.locator('.stats-card').first()).toContainText('146 kg')
  })
})
