import { test, expect } from './fixtures/producer.js';

test('painel e tábua de marés mostram horários e lua, e avisam quando o ano não está carregado', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  await page.goto('./');
  const painel = page.getByRole('region', { name: 'Maré e lua de hoje' });
  await expect(painel).toContainText('2 de janeiro');
  await expect(painel).toContainText('Inácio Barbosa');
  await expect(painel.getByRole('listitem')).toHaveCount(3);
  await expect(painel).toContainText('06:02');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/painel.png` });

  await painel.getByRole('button', { name: 'Abrir tábua de marés' }).click();
  await expect(page.getByRole('heading', { name: 'Tábua de Marés de Sergipe' })).toBeVisible();
  const mares = page.getByRole('list', { name: 'Marés do dia' });
  await expect(mares.getByRole('listitem')).toHaveCount(3);
  await expect(mares).toContainText('1,62 m');

  await page.getByLabel('Data da maré').fill('2027-01-22');
  await expect(page.getByRole('heading', { name: 'Lua cheia' })).toBeVisible();

  await page.setViewportSize({ width: 360, height: 780 });
  await page.getByRole('button', { name: /Ver o mês/ }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.getByLabel('Data da maré').fill('2028-01-02');
  await expect(page.getByText('Sem tábua de marés para 2028.')).toBeVisible();
});
