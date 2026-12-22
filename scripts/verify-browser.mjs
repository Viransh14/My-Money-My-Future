import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const pkgDir = path.join(root, 'google-sites-package');
const shotDir = path.join(root, 'submission-evidence', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.csv': 'text/csv; charset=utf-8',
};

function startStaticServer(baseDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      if (reqPath === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      if (reqPath === '/__iframe_harness__') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<!doctype html><html><body style="margin:0;padding:12px;background:#fff"><iframe id="f" sandbox="allow-scripts" style="width:100%;height:760px;border:1px solid #ddd"></iframe></body></html>');
        return;
      }
      const target = path.join(baseDir, reqPath === '/' ? 'index.html' : reqPath);
      if (fs.existsSync(target) && fs.statSync(target).isFile()) {
        const ext = path.extname(target);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        fs.createReadStream(target).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

const results = { consoleErrors: [], pageErrors: [], checks: [], overflow: [], widgets: [] };

function record(name, ok, detail = '') {
  results.checks.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ' — ' + detail : ''}`);
}

const appSrv = await startStaticServer(distDir);
const pkgSrv = await startStaticServer(pkgDir);

let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') results.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => results.pageErrors.push(String(err)));

  // 1. Load Home @ 1440
  await page.goto(appSrv.url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const homeText = await page.textContent('main');
  record('Home loads with corrected Viransh metrics', homeText.includes('20.0%') && homeText.includes('₹1,150') && homeText.includes('₹30.5k'), 'savings 20.0%, surplus ₹1,150, family-supported ₹30.5k');
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-home.png'), fullPage: true });

  // 2. Goals page + Add / Edit / Delete
  await page.getByRole('button', { name: 'Financial Goals', exact: true }).click();
  await page.waitForTimeout(500);
  const beforeCount = await page.locator('article').count();
  await page.getByRole('button', { name: 'Add Goal' }).click();
  await page.waitForTimeout(200);
  const afterAddCount = await page.locator('article').count();
  record('Goals: Add Goal works', afterAddCount === beforeCount + 1, `${beforeCount} -> ${afterAddCount}`);
  await page.locator('button[aria-label^="Delete goal New Financial Goal"]').click();
  await page.waitForTimeout(200);
  const afterDelCount = await page.locator('article').count();
  record('Goals: Delete Goal works', afterDelCount === beforeCount, `${afterAddCount} -> ${afterDelCount}`);
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-goals.png'), fullPage: true });

  // 3. Budget page + Deficit check + Reset
  await page.getByRole('button', { name: 'Monthly Budget', exact: true }).click();
  await page.waitForTimeout(500);
  await page.locator('#budget-income').fill('1500');
  await page.waitForTimeout(250);
  const alertTxt = await page.locator('[role="alert"]').textContent();
  record('Budget: Negative surplus shows deficit alert', alertTxt && alertTxt.includes('Monthly Deficit'), alertTxt?.slice(0, 50) || '');
  await page.getByRole('button', { name: 'Reset Budget' }).click();
  await page.waitForTimeout(300);
  const deficitGone = (await page.locator('[role="alert"]').count()) === 0;
  record('Budget: Reset restores surplus', deficitGone);
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-budget.png'), fullPage: true });

  // 4. Emergency Fund + Zero contribution + Sync
  await page.getByRole('button', { name: 'Emergency Fund', exact: true }).click();
  await page.waitForTimeout(500);
  await page.locator('#ef-contribution').fill('0');
  await page.waitForTimeout(200);
  const efText = await page.textContent('main');
  record('Emergency Fund: Zero contribution safe', efText.includes('Not reachable') || efText.includes('₹0 monthly contribution'));
  await page.locator('#ef-contribution').fill('1500');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-emergency.png'), fullPage: true });

  // 5. Investments + Allocation Validation + SIP 0%
  await page.getByRole('button', { name: 'Savings & Investing', exact: true }).click();
  await page.waitForTimeout(500);
  const firstPct = page.locator('input[aria-label*="Savings Account"]');
  await firstPct.fill('30');
  await page.waitForTimeout(200);
  const allocAlert = await page.locator('[role="alert"]').textContent();
  record('Investments: Non-100% allocation warns honestly', allocAlert && allocAlert.includes('110.0%'), allocAlert?.slice(0, 60) || '');
  await firstPct.fill('20');
  await page.locator('#sip-r').fill('0');
  await page.waitForTimeout(250);
  const sipZeroTxt = await page.textContent('main');
  record('Investments: SIP 0% return handles cleanly', sipZeroTxt.includes('₹9,25,000') && !sipZeroTxt.includes('NaN'));
  await page.locator('#sip-r').fill('10');
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-investments.png'), fullPage: true });

  // 6. Insurance checklist
  await page.getByRole('button', { name: 'Insurance Planning', exact: true }).click();
  await page.waitForTimeout(300);
  await page.locator('main input[type="checkbox"]').first().check();
  await page.waitForTimeout(200);
  const insTxt = await page.textContent('main');
  record('Insurance: Checklist updates counter', insTxt.includes('1 of 10 reviewed'));
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-insurance.png'), fullPage: true });

  // 7. Future Roadmap + Inflation
  await page.getByRole('button', { name: 'Financial Future', exact: true }).click();
  await page.waitForTimeout(500);
  const futTxt = await page.textContent('main');
  record('Future: Scenario & inflation render', futTxt.includes('₹89,542') && futTxt.includes('Scenario Comparison'));
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-future.png'), fullPage: true });

  // 8. Reflections word counter
  await page.getByRole('button', { name: 'Reflections & Learnings', exact: true }).click();
  await page.waitForTimeout(300);
  await page.locator('#reflection-editor').fill('One two three four five');
  await page.waitForTimeout(200);
  const refStatus = await page.locator('span[role="status"]').textContent();
  record('Reflections: Live word counter updates', refStatus && refStatus.includes('5 words'), refStatus || '');
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-reflections.png'), fullPage: true });

  // 9. Save -> Reload persistence check
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForTimeout(300);
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Reflections & Learnings', exact: true }).click();
  await page.waitForTimeout(300);
  const persistedVal = await page.locator('#reflection-editor').inputValue();
  record('Persistence: Saved draft survives browser refresh', persistedVal === 'One two three four five');
  // Clear reflection & Reset Defaults so screenshot state stays clean
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.waitForTimeout(250);

  // 10. References
  await page.getByRole('button', { name: 'Resources & Methodology', exact: true }).click();
  await page.waitForTimeout(300);
  const linksCount = await page.locator('main a[href^="https://"]').count();
  record('Resources: Verified external links present', linksCount >= 7, `${linksCount} links`);
  await page.screenshot({ path: path.join(shotDir, 'desktop-1440-references.png'), fullPage: true });

  // 10b. Verify zero academic branding in visible rendered pages + print title
  await page.getByRole('button', { name: 'Overview', exact: true }).click();
  await page.waitForTimeout(250);
  const docTitle = await page.title();
  const fullBody = await page.locator('body').innerText();
  const banned = ['BAMGT221', 'DA 1', 'Evaluation Rubric', 'Native Google Sites Submission Notice', 'Submission Due', 'Assignment 5', 'google-sites-package'];
  const leaks = banned.filter((b) => fullBody.includes(b));
  record('Branding: Zero academic labels on Overview', leaks.length === 0 && docTitle === 'My Money, My Future | Personal Financial Planner', leaks.length ? leaks.join(', ') : docTitle);
  // Check print media hides sidebar & footer
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(150);
  const asideHiddenInPrint = await page.locator('aside').evaluate((el) => getComputedStyle(el).display === 'none');
  record('Print view: Sidebar hidden cleanly', asideHiddenInPrint);
  await page.emulateMedia({ media: 'screen' });

  // 11. Responsive Overflow Checks: 375, 768, 1024, 1440
  for (const vp of [
    { width: 375, height: 812, name: '375px' },
    { width: 768, height: 1024, name: '768px' },
    { width: 1024, height: 768, name: '1024px' },
    { width: 1440, height: 900, name: '1440px' },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(`${appSrv.url}#home`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const overflowHome = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    results.overflow.push({ page: 'home', vp: vp.name, diff: overflowHome });
    record(`Overflow ${vp.name} Home`, overflowHome <= 1, `diff=${overflowHome}px`);
    if (vp.width === 375) {
      await page.screenshot({ path: path.join(shotDir, 'mobile-375-home.png'), fullPage: true });
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await page.waitForTimeout(200);
      await page.getByRole('button', { name: 'Monthly Budget', exact: true }).click();
      await page.waitForTimeout(450);
      const overflowBud = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      record(`Overflow 375px Budget`, overflowBud <= 1, `diff=${overflowBud}px`);
      await page.screenshot({ path: path.join(shotDir, 'mobile-375-budget.png'), fullPage: true });
    }
    if (vp.width === 768) {
      await page.goto(`${appSrv.url}#investments`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const overflowInv = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      record(`Overflow 768px Investments`, overflowInv <= 1, `diff=${overflowInv}px`);
      await page.screenshot({ path: path.join(shotDir, 'tablet-768-investments.png'), fullPage: true });
    }
    if (vp.width === 1024) {
      await page.goto(`${appSrv.url}#future`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const overflowFut = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      record(`Overflow 1024px Future`, overflowFut <= 1, `diff=${overflowFut}px`);
      await page.screenshot({ path: path.join(shotDir, 'laptop-1024-future.png'), fullPage: true });
    }
  }

  // 12. Test ALL 9 Google Sites widgets inside sandboxed iframe (sandbox="allow-scripts")
  const widgetFiles = [
    'budget-widget.html',
    'goals-widget.html',
    'emergency-fund-widget.html',
    'investment-widget.html',
    'sip-calculator.html',
    'inflation-calculator.html',
    'financial-roadmap.html',
    'insurance-checklist.html',
    'reflection-editor.html',
  ];

  await page.setViewportSize({ width: 1024, height: 850 });
  for (const wf of widgetFiles) {
    const wPage = await context.newPage();
    const wErrors = [];
    wPage.on('pageerror', (e) => wErrors.push(String(e)));
    wPage.on('console', (m) => { if (m.type() === 'error') wErrors.push(m.text()); });

    await wPage.goto(`${pkgSrv.url}/__iframe_harness__`);
    await wPage.evaluate((src) => {
      document.getElementById('f').src = src;
    }, `${pkgSrv.url}/${wf}`);
    await wPage.waitForTimeout(350);

    const frame = wPage.frameLocator('#f');
    const bodyText = await frame.locator('body').innerText();
    let interactOk = false;

    if (wf === 'budget-widget.html') {
      await frame.locator('#income').fill('2000');
      await wPage.waitForTimeout(150);
      const alertTxt2 = await frame.locator('#deficitAlert').innerText();
      interactOk = alertTxt2.includes('Deficit warning');
      await frame.locator('#resetBtn').click();
      await wPage.waitForTimeout(150);
      await wPage.screenshot({ path: path.join(shotDir, 'widget-sandbox-budget.png') });
    } else if (wf === 'goals-widget.html') {
      await frame.locator('#rate').fill('0');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#outZero').innerText()) === (await frame.locator('#outRet').innerText());
    } else if (wf === 'emergency-fund-widget.html') {
      await frame.locator('#con').fill('0');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#kTime').innerText()).includes('No schedule');
    } else if (wf === 'investment-widget.html') {
      await frame.locator('#p0').fill('50');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#status').innerText()).includes('130');
    } else if (wf === 'sip-calculator.html') {
      await frame.locator('#r').fill('0');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#kFv').innerText()).includes('9,25,000');
      await frame.locator('#r').fill('10');
      await wPage.waitForTimeout(150);
      await wPage.screenshot({ path: path.join(shotDir, 'widget-sandbox-sip.png') });
    } else if (wf === 'inflation-calculator.html') {
      await frame.locator('#cost').fill('100000');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#outFut').innerText()).includes('1,79,085');
    } else if (wf === 'financial-roadmap.html') {
      interactOk = (await frame.locator('#rows tr').count()) === 17;
    } else if (wf === 'insurance-checklist.html') {
      await frame.locator('input[type="checkbox"]').first().check();
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#count').innerText()).includes('1 of 8');
    } else if (wf === 'reflection-editor.html') {
      await frame.locator('#txt').fill('Testing live counter words here');
      await wPage.waitForTimeout(100);
      interactOk = (await frame.locator('#badge').innerText()).includes('5 words');
    }

    // Filter out expected opaque-origin SecurityError on localStorage in sandbox="allow-scripts"
    const unexpectedErrors = wErrors.filter((e) => !/localStorage|SecurityError/i.test(e));
    results.widgets.push({ file: wf, rendered: bodyText.length > 20, interactOk, unexpectedErrors });
    record(`Widget [sandboxed iframe] ${wf}`, bodyText.length > 20 && interactOk && unexpectedErrors.length === 0,
      unexpectedErrors.length ? unexpectedErrors.join('; ') : 'OK');
    await wPage.close();
  }

  console.log('\nCONSOLE_ERRORS:', results.consoleErrors.length, results.consoleErrors);
  console.log('PAGE_ERRORS:', results.pageErrors.length, results.pageErrors);
  fs.writeFileSync(path.join(root, 'submission-evidence', 'browser-qa-results.json'), JSON.stringify(results, null, 2));
} finally {
  if (browser) await browser.close();
  appSrv.server.close();
  pkgSrv.server.close();
}
