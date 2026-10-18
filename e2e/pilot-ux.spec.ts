import {test,expect} from '@playwright/test';
test('UX01 mobile menu closes on Escape and restores trigger focus',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const menu=page.getByRole('button',{name:'Mở menu'});await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Escape');
 await expect(menu).toHaveAttribute('aria-expanded','false');await expect(menu).toBeFocused();
});
test('UX02 public corrections do not send visitors to private GitHub issues',async({page})=>{
 await page.goto('/dia-diem/cong-truc-bach/');
 await expect(page.locator('a[href*="issues/new"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Tải mẫu đính chính'}).click();
 await page.goto('/#/nguon-va-dinh-chinh');
 await expect(page.locator('a[href*="issues/new"]')).toHaveCount(0);
 await expect(page.getByText(/repo.*private|repo.*riêng tư/i)).toBeVisible();
});
test('UX03 zero verified points disables exact radius after opt-in GPS',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(success:(p:unknown)=>void)=>success({coords:{latitude:21.03,longitude:105.8}})}}));
 await page.goto('/#/chot-keo');
 await page.getByRole('button',{name:'Dùng vị trí trong phiên này'}).click();
 await expect(page.getByRole('combobox',{name:/Bán kính địa điểm/})).toBeDisabled();
 await expect(page.getByText(/bán kính chính xác chưa khả dụng/)).toBeVisible();
 expect(await page.evaluate(()=>[localStorage.getItem('ck:plan'),location.href].join(' '))).not.toContain('105.8');
});
