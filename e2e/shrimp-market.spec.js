import { test, expect } from '@playwright/test';

test('anuncio local liga comprador e vendedor e alimenta referencia de preco', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('heading', { name: 'Entrar na minha conta' }).waitFor();
  await page.evaluate(async () => {
    const React = (await import('/node_modules/.vite/deps/react.js')).default;
    const { createRoot } = (await import('/node_modules/.vite/deps/react-dom_client.js')).default;
    const { AccountContext } = await import('/src/components/AccountProvider.jsx');
    const { default: Market } = await import('/src/components/ShrimpMarket.jsx');
    document.getElementById('root').style.display = 'none';
    const host = document.createElement('div'); host.className = 'p-4'; document.body.appendChild(host);
    function Fixture() {
      const [uid, setUid] = React.useState('vendedor');
      window.switchMarketAccount = setUid;
      return React.createElement(AccountContext.Provider, { value: { user: { uid, emailVerified: true }, access: { role: 'producer' } } }, React.createElement(Market));
    }
    createRoot(host).render(React.createElement(Fixture));
  });
  await page.getByRole('button', { name: 'Criar anúncio' }).click();
  await page.getByLabel('Nome ou empresa').fill('Fazenda Exemplo');
  await page.getByLabel('WhatsApp com DDD').fill('79999999999');
  await page.getByLabel('Cidade', { exact: true }).fill('Aracaju');
  await page.getByRole('combobox', { name: 'Estado', exact: true }).first().selectOption('SE');
  await page.getByLabel('Quantidade (kg)').fill('30');
  await page.getByLabel('Peso médio por camarão (g)').fill('10');
  await page.getByLabel(/Preço pedido/).fill('25');
  await page.getByRole('checkbox', { name: /Concordo em divulgar/ }).check();
  await page.getByRole('button', { name: 'Publicar anúncio' }).click();
  await expect(page.getByRole('heading', { name: '30 kg · 10 g por camarão' })).toBeVisible();
  await page.getByRole('button', { name: 'Preços por estado' }).click();
  await expect(page.getByText('R$ 25,00', { exact: false }).first()).toBeVisible();
  await page.getByRole('button', { name: /Voltar aos anúncios/ }).click();
  await page.evaluate(() => window.switchMarketAccount('comprador'));
  await page.getByRole('button', { name: 'Conversar no site' }).click();
  await page.getByLabel('Mensagem', { exact: true }).fill('Olá! Está disponível?');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.getByRole('log').getByText('Olá! Está disponível?')).toBeVisible();
  await page.evaluate(() => window.switchMarketAccount('vendedor'));
  await expect(page.getByRole('log').getByText('Olá! Está disponível?')).toBeVisible();
  await page.getByLabel('Mensagem', { exact: true }).fill('Sim, podemos negociar.');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.getByRole('log').getByText('Sim, podemos negociar.')).toBeVisible();
});
