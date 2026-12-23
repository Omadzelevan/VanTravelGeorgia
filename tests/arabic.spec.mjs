import { test, expect } from '@playwright/test';

test('Arabic mobile tour, request and language switch', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=en');
  await page.locator('.lang-trigger').click();
  await page.getByRole('option',{name:'العربية'}).click();
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await expect(page.locator('html')).toHaveAttribute('lang','ar');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /lang=ar/);
  await expect(page.locator('.tour-card')).toHaveCount(5);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('searchbox').fill('أوشغولي');
  await page.locator('.tour-card-link').click();
  await expect(page.locator('h1')).toContainText('أوشغولي');
  await expect(page.locator('.model-btn')).toBeVisible();
  await page.locator('.mobile-request').click();
  const modal = page.getByRole('dialog');
  await expect(modal).toContainText('طلب جولة');
  for (const [name,value] of Object.entries({name:'ضيف تجريبي',email:'demo@example.invalid',phone:'+995555555555',date:'2099-01-01'}))
    await modal.locator('[name='+name+']').fill(value);
  await modal.locator('[type=submit]').click();
  await expect(modal.locator('.success-message')).toContainText('VTG');
  await page.keyboard.press('Escape');
  await page.locator('.lang-trigger').click();
  await page.getByRole('option',{name:'GE',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('dir','ltr');
});

test('map selections change the trip and defer 3D', async ({page})=>{
  const assets = [];
  page.on('request', request=>{ if(request.url().endsWith('.glb')) assets.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('.atlas-info a')).toHaveAttribute('href',/tour\/4/);
  await page.locator('.relief').getByRole('button',{name:'Batumi'}).click();
  await expect(page.locator('.atlas-info a')).toHaveAttribute('href',/tour\/3/);
  expect(assets).toHaveLength(0);
});
