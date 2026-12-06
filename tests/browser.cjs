const assert = require('node:assert/strict');
const {chromium} = require('playwright');

async function main() {
  const url = new URL(process.argv[2]);
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /DeltaX Field/);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox'],
  });
  try {
    const context = await browser.newContext({viewport: {width: 390, height: 844}});
    const page = await context.newPage();
    const runtimeErrors = [];
    page.on('pageerror', error => runtimeErrors.push(error.message));
    await page.goto(url.href);
    await page.getByRole('button', {name: 'Agregar observación'}).click();
    assert.equal(await page.locator('[aria-invalid=true]').count(), 5);
    await page.getByRole('button', {name: 'Agregar demo'}).click();
    const inputs = {
      producer_id: 'fixture-private-id', crop: 'Fixture barley',
      latitude: '12,345', longitude: '-23.456', observed_at: '2026-01-15T12:00:00Z',
    };
    const sentAfterLoad = [];
    page.on('request', request => sentAfterLoad.push(request.url()));
    for (const [field, value] of Object.entries(inputs)) await page.locator(`#${field}`).fill(value);
    await page.getByRole('button', {name: 'Agregar observación'}).click();
    await page.getByRole('heading', {name: 'Fixture barley'}).waitFor();
    assert.doesNotMatch(await page.locator('#records').innerText(), /fixture-private-id|12\.345/);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

    await page.getByRole('button', {name: 'English'}).click();
    await page.getByRole('heading', {name: 'Field observations'}).waitFor();
    await page.locator('#filter').selectOption('local');
    assert.equal(await page.locator('#records article').count(), 1);

    async function download(button) {
      const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
      const stream = await file.createReadStream();
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      return JSON.parse(Buffer.concat(chunks).toString());
    }
    const redacted = await download(page.getByRole('button', {name: 'Export JSON'}));
    assert.deepEqual(redacted.observations, [{
      kind: 'local', observation: {crop: inputs.crop, observed_at: inputs.observed_at},
    }]);
    page.once('dialog', dialog => dialog.accept());
    const full = await download(page.getByRole('button', {name: 'Export with sensitive data'}));
    assert.equal(full.observations[0].observation.producer_id, inputs.producer_id);
    assert.equal(full.observations[0].observation.latitude, 12.345);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, {timeout: 10000});
    assert.equal(sentAfterLoad.some(request => /fixture-private-id|12\.345/.test(request)), false);
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.locator('#records article').count(), 0);
    await page.getByRole('button', {name: 'Agregar demo'}).click();
    await page.getByRole('heading', {name: 'Quinoa'}).waitFor();
    assert.deepEqual(runtimeErrors, []);
    if (process.env.SCREENSHOT_PATH) await page.screenshot({path: process.env.SCREENSHOT_PATH, fullPage: true});
    for (const width of [768, 1440]) {
      await page.setViewportSize({width, height: 900});
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    console.log('HTTP 200, captura y errores, ES/EN, privacidad, filtro, exportación y uso sin conexión verificados.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
