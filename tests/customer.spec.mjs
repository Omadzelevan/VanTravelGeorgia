import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({page}) => {
  await page.route('https://**',route=>route.abort());
});
for (const width of [390,768,1360]) test('discover and request at '+width,async ({page})=>{
  await page.setViewportSize({width,height:850});
  await page.goto('/');
  await expect(page.locator('.tour-card')).toHaveCount(5);
  await page.screenshot({path:'test-results/home-'+width+'.jpg'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await page.locator('.lang-trigger').click();
  await page.getByRole('option',{name:'GE',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','ka');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/lang=ka/);
  await page.goto('/?lang=en');
  await page.locator('[data-filter=mountain]').click();
  await page.getByRole('searchbox').fill('Kazbegi');
  await expect(page.locator('.tour-card')).toHaveCount(1);
  await page.locator('.tour-card').screenshot({path:'test-results/card-'+width+'.jpg'});
  await page.locator('.quick-book-btn').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page.locator('.tour-card-link').click();
  await expect(page.locator('h1')).toContainText('Kazbegi');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(schema['@graph'].map(row=>row['@type'])).toEqual(['TouristTrip','BreadcrumbList']);
  await expect.poll(() => page.locator(".hero-thumb img").evaluateAll(images =>
    images.filter(img => img.naturalWidth && img.src.includes("/images/places/")).length)).toBe(3);
  await page.screenshot({path:"test-results/detail-"+width+".jpg"});
  await page.locator(width < 768 ? '.mobile-request' : '.book-now-btn').click();
  for(const [name,value] of Object.entries({name:'Test Guest',email:'guest@example.invalid',phone:'+995555555555',date:'2099-01-01'}))
    await dialog.locator('[name='+name+']').fill(value);
  await dialog.locator('[type=submit]').click();
  await expect(dialog.locator('.success-message')).toContainText('VTG');
});
test('admin login and unknown route',async ({page})=>{
  await page.goto('/admin');
  await page.locator('#admin-password').fill(process.env.TEST_LOGIN);
  await page.locator('form button[type=submit]').click();
  await expect(page.locator('#status-filter')).toBeVisible();
  await expect(page.locator('.stats-grid')).toBeVisible();
  await page.screenshot({path:'test-results/admin.jpg'});
  await page.goto('/unknown');
  await expect(page.locator('h1')).toContainText('404');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content',/noindex/);
});
test('home accessibility', async ({page})=>{
  await page.goto('/');
  await expect(page.locator('.tour-card')).toHaveCount(5);
  const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)])).toEqual([]);
});
test('Georgian mobile navigation and policies', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?lang=ka');
  await expect(page.locator('.tour-card')).toHaveCount(5);
  await page.screenshot({path:'test-results/ka.jpg'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  await page.locator('.burger').click();
  await page.locator('.mobile-menu a[href="#tours"]').click();
  await expect(page.locator('.route-search')).toBeInViewport();
  await page.goto('/policies/cancellation?lang=ka');
  await expect(page.locator('h1')).toContainText('გაუქმების');
});

test('blog footer fills the width and night mode persists', async ({page}) => {
  await page.emulateMedia({colorScheme:'light'});
  await page.addInitScript(() => { if (!localStorage.getItem('vtg-theme')) localStorage.setItem('vtg-theme', 'light'); });
  for (const width of [390,1360]) {
    await page.setViewportSize({width,height:1100});
    await page.goto('/blog');
    await expect(page.locator('footer')).toBeVisible();
    const bounds = await page.locator('footer').evaluate(footer=>{
      const rect = footer.getBoundingClientRect();
      return [rect.left,rect.right,Math.round(rect.bottom + scrollY - document.documentElement.scrollHeight)];
    });
    expect(bounds).toEqual([0,width,0]);
  }
  await page.getByRole('button',{name:'Switch to night mode'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByRole('button',{name:'Switch to day mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('visitor feedback sends the chosen rating to the contact channel', async ({page})=>{
  let sent;
  await page.route('**/api/contact',async route=>{
    sent = route.request().postDataJSON();
    await route.fulfill({json:{success:true}});
  });
  await page.goto('/');
  await page.getByRole('button',{name:/Leave feedback/}).click();
  await expect(page.locator('#subject')).toHaveValue('feedback');
  await page.getByRole('radio',{name:'4 out of 5 stars'}).check();
  await page.fill('#contact-name','Demo Guest');
  await page.fill('#contact-email','test@example.invalid');
  await page.fill('#contact-message','Testing the feedback form');
  await page.getByRole('button',{name:'Send feedback'}).click();
  await expect(page.locator('.form-alert.is-success')).toBeVisible();
  expect(sent.subject).toBe('Feedback (4/5)');
});

test('home slideshow respects reduced motion and wraps in both directions', async ({ page }) => {
  await page.goto('/?lang=en');
  const hero = page.locator('#home');
  await expect(hero.getByRole('button', { name: 'Play slideshow' })).toBeVisible();
  await hero.getByRole('button', { name: 'Previous photo' }).click();
  await expect(hero.locator('small')).toHaveText('Tbilisi');
  await hero.getByRole('button', { name: 'Next photo' }).click();
  await expect(hero.locator('small')).toContainText('Gergeti');
  await hero.getByRole('button', { name: 'Play slideshow' }).click();
  await expect(hero.locator('small')).toHaveText('Kakheti', { timeout: 10000 });
  await hero.getByRole('button', { name: 'Pause slideshow' }).click();
  await expect(hero.locator('output')).toHaveText('2 / 5');
});
