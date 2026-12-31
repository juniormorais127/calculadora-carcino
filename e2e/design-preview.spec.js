import { test, expect } from './fixtures/producer.js';
for (const width of [390, 768, 1440]) test(`preview ${width}`, async ({ page }) => {
  await page.setViewportSize({width, height: 900});
  await page.goto('/');
  await expect(page.getByText('O que você precisa fazer?')).toBeVisible();
  await page.screenshot({path:`test-results/dashboard-${width}.png`, fullPage:true, animations:'disabled'});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  if (width === 390) {
    const menu = page.getByRole('navigation', {name:'Navegação principal'}).filter({visible:true}).getByRole('button',{name:'Registros'});
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded','true');
    await expect(page.locator('#mobile-services')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded','false');
  }
});
