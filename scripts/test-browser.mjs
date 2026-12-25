import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const executablePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => p && existsSync(p));
if (!executablePath) throw Error('Set CHROME_PATH to an installed Chromium browser.');
const port = 3188, base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, [resolve(import.meta.dirname, 'serve-static.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
let browser;
try {
  for (let i=0;i<50;i++) { try { if ((await fetch(base)).ok) break; } catch {} await new Promise(r=>setTimeout(r,100)); }
  browser = await chromium.launch({ executablePath, headless:true, args:['--no-sandbox'] });
  mkdirSync('.test-results', { recursive:true });
  for (const [name, width, height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
    const page = await browser.newPage({ viewport:{width,height} });
    const errors = [], posts = [];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('request', r=>{ if(r.method() === 'POST') posts.push(r.url()); });
    await page.goto(base, {waitUntil:'networkidle'});
    await page.screenshot({path:'.test-results/' + name + '.png', fullPage:false});
    assert(await page.locator('h1').isVisible());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), name + ' horizontal overflow');
    if (width <= 1250) {
      await page.locator('.mobil-menu summary').click();
      assert(await page.locator('.mobil-menu nav').isVisible());
      await page.locator('.mobil-menu').getByRole('link',{name:'Hizmetler',exact:true}).click();
      assert(!(await page.locator('.mobil-menu').evaluate(e=>e.open)), 'Menu did not close');
    } else await page.locator('.masa-menu').getByRole('link',{name:'Hizmetler',exact:true}).click();
    await page.locator('main a[href*="/hizmetler/"]').first().click();
    await page.getByRole('link',{name:'Randevu al'}).first().click();
    await page.getByLabel('Örnek ad soyad').fill('Örnek Kullanıcı');
    await page.getByLabel('Örnek telefon').fill('000 000 00 00');
    await page.getByLabel('Tarih').fill('2030-06-15');
    await page.getByLabel('Bunun bir demo olduğunu anladım.').check();
    await page.getByRole('button',{name:'Demo talebini dene'}).click();
    assert(await page.getByRole('status').getByText(/Randevu oluşturulmadı/).isVisible());
    await page.goto(base + '/yorumlar/', {waitUntil:'networkidle'});
    await page.getByLabel('Örnek ad').fill('Örnek');
    await page.getByLabel('Örnek yorum').fill('Bu yalnızca örnek yorum metnidir.');
    await page.getByRole('button',{name:'Demo yorumunu dene'}).click();
    assert(await page.getByRole('status').getByText(/Yorum yayınlanmadı/).isVisible());
    assert.equal(posts.length,0,'Demo forms sent data');
    assert.deepEqual(errors,[],name + ' browser errors');
    for (const path of ['hizmetler','fiyatlar','kampanyalar','galeri','ekip','hakkimizda','iletisim','kvkk']) {
      await page.goto(base + '/' + path + '/', {waitUntil:'networkidle'});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), name + ' overflow: ' + path);
      await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode();})));
    }
    await page.close();
    console.log('OK browser: ' + name + ' (' + width + 'px), navigation, forms, images, overflow');
  }
} finally { if(browser) await browser.close(); server.kill(); }
