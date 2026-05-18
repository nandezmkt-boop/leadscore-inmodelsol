const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  
  try {
    // Captura del formulario
    const page1 = await browser.newPage({ viewport: { width: 1280, height: 1600 } });
    await page1.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page1.screenshot({ path: 'screenshots/formulario.png' });
    console.log('✓ Screenshot formulario guardado');
    await page1.close();

    // Captura del dashboard
    const page2 = await browser.newPage({ viewport: { width: 1280, height: 2000 } });
    await page2.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle' });
    await page2.screenshot({ path: 'screenshots/dashboard.png' });
    console.log('✓ Screenshot dashboard guardado');
    await page2.close();
  } finally {
    await browser.close();
  }
})();
