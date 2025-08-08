const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const extensionPath = path.resolve(__dirname, 'dist');
  
  const browser = await puppeteer.launch({
    headless: false,
    devtools: true,
    args: [
      `--load-extension=${extensionPath}`,
      '--disable-extensions-except=' + extensionPath,
      '--disable-web-security',
      '--no-first-run',
      '--no-default-browser-check'
    ]
  });

  const pages = await browser.pages();
  const page = pages[0];
  await page.goto('https://google.com');
  
  console.log('Extension loaded. Test the side panel with the toolbar icon or ⌘E shortcut.');
  
  browser.on('disconnected', () => {
    process.exit(0);
  });
})().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
