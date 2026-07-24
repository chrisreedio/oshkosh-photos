import { expect, test } from '@playwright/test'

test('homepage renders the seeded album', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Stories from the sky,' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'EAA AirVenture Oshkosh 2026' })).toBeVisible()
  await expect(page.getByText('July 20–26, 2026 · Oshkosh, Wisconsin')).toBeVisible()
})

test('album shows its dates and empty-gallery state', async ({ page }) => {
  await page.goto('/albums/oshkosh-airventure-2026')
  await expect(page.getByRole('heading', { name: 'EAA AirVenture Oshkosh 2026' })).toBeVisible()
  await expect(page.getByText('July 20–26, 2026')).toBeVisible()
  await expect(page.getByTestId('empty-gallery')).toContainText('Photos are coming soon')
})

test('admin shell renders during local development', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'Gallery administration' })).toBeVisible()
  await expect(page.getByTestId('admin-navigation')).toContainText('Albums')
  await expect(page.getByTestId('admin-navigation')).toContainText('Photos')
  await expect(page.getByTestId('admin-navigation')).toContainText('Uploads')
  await expect(page.getByTestId('admin-navigation')).toContainText('Tags')
})

test('unknown album returns a proper 404', async ({ page }) => {
  const response = await page.goto('/albums/not-a-real-album')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Album not found' })).toBeVisible()
})

test('desktop navigation works', async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), 'Desktop-only navigation')
  await page.goto('/')
  await expect(page.getByTestId('desktop-navigation')).toBeVisible()
  await page.getByTestId('desktop-navigation').getByRole('link', { name: 'Admin' }).click()
  await expect(page).toHaveURL(/\/admin$/)
})

test('mobile navigation works', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only navigation')
  await page.goto('/')
  await page.getByTestId('mobile-navigation-toggle').click()
  await expect(page.getByTestId('mobile-navigation')).toBeVisible()
  await page.getByTestId('mobile-navigation').getByRole('link', { name: 'Admin' }).click()
  await expect(page).toHaveURL(/\/admin$/)
})
