const { chromium } = require('playwright');
const path = require('path');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('pageerror', error => console.error('BROWSER ERROR:', error.message));

    const fileUrl = 'file:///' + path.resolve('d:/PROJECTS/TO Do List/index.html').replace(/\\/g, '/');
    console.log('Loading:', fileUrl);
    await page.goto(fileUrl);

    // Login
    await page.fill('#loginUsername', 'test');
    await page.fill('#loginPassword', 'test');
    await page.click('.login-btn');

    await page.waitForTimeout(500);

    // Click quick add
    await page.fill('#quickTaskInput', 'Test task');
    await page.click('#quickAddBtn');

    await page.waitForTimeout(500);

    // Click Today's tasks
    const navItems = await page.$$('.nav-item');
    await navItems[1].click(); // Dashboard is 0, Today is 1

    await page.waitForTimeout(500);

    const todayHtml = await page.innerHTML('#view-today');
    console.log('Today View HTML:', todayHtml.substring(0, 200) + '...');

    const displayStyle = await page.evaluate(() => {
        const el = document.getElementById('view-today');
        return window.getComputedStyle(el).display;
    });
    console.log('view-today display property:', displayStyle);

    const opacity = await page.evaluate(() => {
        const el = document.getElementById('view-today');
        return window.getComputedStyle(el).opacity;
    });
    console.log('view-today opacity property:', opacity);

    await browser.close();
})();
