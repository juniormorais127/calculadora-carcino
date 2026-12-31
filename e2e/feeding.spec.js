import { test, expect, navigateProduction } from './fixtures/producer.js';

for (const width of [390, 1440]) {
  test(`registra, edita e recupera arraçoamento em ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 850 });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto('./');
    await page.evaluate(async () => { await window.auditDatabase.viveiros.add({ id: 1, nome: 'Viveiro Teste', status: 'ativo' }); });
    await page.reload();
    await navigateProduction(page, 'Arraçoamento');
    await expect(page.getByRole('heading', { name: 'Arraçoamento diário' })).toBeVisible();
    await page.getByLabel('Data do trato').fill('2026-12-29');
    await page.getByLabel('Ração fornecida (kg)').fill('12.5');
    await page.getByLabel(/Horário/).fill('08:30');
    await context.setOffline(true);
    await page.getByRole('button', { name: 'Salvar trato' }).click();
    await expect(page.getByText('Trato registrado neste aparelho.', { exact: false })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Viveiro Teste' })).toContainText('12,5 kg');
    await page.getByRole('button', { name: 'Editar trato 1' }).click();
    await page.getByLabel('Ração fornecida (kg)').fill('15');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Viveiro Teste' })).toContainText('15 kg');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    await context.setOffline(false);
    await page.reload();
    await navigateProduction(page, 'Arraçoamento');
    await page.getByLabel('Dia consultado').fill('2026-12-29');
    await expect(page.getByRole('listitem').filter({ hasText: 'Viveiro Teste' })).toContainText('15 kg');
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: 'Excluir trato 1' }).click();
    await expect(page.getByText('Nenhum trato neste dia')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
