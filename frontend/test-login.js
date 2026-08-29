const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('response', response => {
    if (response.status() >= 400) {
      console.log('HTTP ERROR:', response.url(), response.status());
    }
  });

  await page.goto('http://localhost:5174/login/admin');
  
  await page.type('input[type="email"]', 'admin@foodrescue.com');
  await page.type('input[type="password"]', 'password123');
  
  await Promise.all([
    page.click('button[type="submit"]'),
    page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(e => console.log('Navigation timeout or error', e.message))
  ]);
  
  console.log('Current URL:', page.url());
  
  // Wait a bit to see if there are any late errors
  await new Promise(r => setTimeout(r, 2000));
  
  const bodyHTML = await page.evaluate(() => document.body.innerHTML);
  console.log('Body length:', bodyHTML.length);
  if (bodyHTML.length < 500) {
    console.log('Body HTML:', bodyHTML);
  }
  
  await browser.close();
})();
