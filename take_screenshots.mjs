import chromium from 'chrome-aws-lambda';

const screenshots = async () => {
  let browser;
  try {
    browser = await chromium.puppeteer.launch({
      args: chromium.args,
      defaultViewport: chromium.defaultViewport,
      executablePath: await chromium.executablePath,
      headless: true,
    });

    // Captura del formulario
    const page1 = await browser.newPage();
    await page1.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    await page1.screenshot({ path: 'screenshots/formulario.png', fullPage: true });
    console.log('Screenshot formulario guardado: screenshots/formulario.png');
    await page1.close();

    // Captura del dashboard
    const page2 = await browser.newPage();
    await page2.goto('http://localhost:3000/dashboard', { waitUntil: 'networkidle0' });
    await page2.screenshot({ path: 'screenshots/dashboard.png', fullPage: true });
    console.log('Screenshot dashboard guardado: screenshots/dashboard.png');
    await page2.close();

    await browser.close();
  } catch (error) {
    console.error('Error capturando screenshots:', error);
    process.exit(1);
  }
};

screenshots();
