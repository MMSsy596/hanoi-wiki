import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
 await page.route('https://fonts.googleapis.com/**',r=>r.abort());
 await page.route('https://fonts.gstatic.com/**',r=>r.abort());
});
test('J01 J06 keyboard navigation, canonical and four widths',async({page})=>{
 await page.goto('/dia-diem/cong-truc-bach/');
 await expect(page.locator('h1')).toContainText('Cộng');
 await page.keyboard.press('Tab');
 await expect(page.locator(':focus')).toBeVisible();
 // WebKit mô phỏng tùy chọn Tab qua control; kiểm skip-link độc lập với cài đặt Tab qua link của OS.
 await page.getByRole('link',{name:'Đến nội dung chính'}).focus();
 const focus=await page.locator(':focus').evaluate(e=>({outline:getComputedStyle(e).outlineStyle,shadow:getComputedStyle(e).boxShadow}));
 expect(focus.outline!=='none'||focus.shadow!=='none').toBe(true);
 await page.keyboard.press('Enter');await expect(page.locator('#main')).toBeFocused();
 for(const width of [320,390,768,1440]) {
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole('link',{name:'Khám phá',exact:true}).first().click();
 expect(new URL(page.url()).pathname).toBe('/');
 await page.reload();await expect(page.locator('h1')).toBeVisible();
});
test('J02 J03 J08 storage denied keeps session and clipboard has fallback',async({page})=>{
 await page.addInitScript(()=>{
  Storage.prototype.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};
  Storage.prototype.getItem=()=>{throw new DOMException('blocked','SecurityError')};
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new DOMException('denied','NotAllowedError')}}});
 });
 await page.goto('/#/chot-keo');
 await expect(page.getByRole('alert')).toContainText('không cho lưu');
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 await page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first().click();
 await page.getByRole('link',{name:/Kèo của mình/}).first().click();
 await expect(page.locator('.stop-card').first()).toBeVisible();
 await page.getByRole('button',{name:'Sao chép link gửi nhóm'}).first().click();
 await expect(page.locator('input[readonly],textarea[readonly]').first()).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'không cho lưu'})).toBeVisible();
 await expect(page.getByRole('alert').filter({hasText:'Không lưu được dự trù chi tiết'})).toBeVisible();
});
test('J04 J05 playlist and poll stay local across reload',async({page})=>{
 await page.goto('/#/playlist');
 await page.getByRole('button',{name:'Tạo setlist 3 pha'}).click();
 await page.getByRole('button',{name:'Thêm setlist vào playlist'}).click();
 const ids=await page.evaluate(()=>localStorage.getItem('ck:playlist'));
 await page.reload();expect(await page.evaluate(()=>localStorage.getItem('ck:playlist'))).toBe(ids);
 await page.goto('/#/binh-chon');
 await page.getByRole('button',{name:'Thêm một phiếu'}).click();
 await page.getByRole('button',{name:'Tạo link kết quả chỉ đọc'}).click();
 await expect(page.getByRole('textbox',{name:'Link bình chọn chỉ đọc'})).toBeVisible();
});
test('J01 map clusters support keyboard without GPS',async({page})=>{
 await page.goto('/#/dia-diem');
 const cluster=page.locator('svg g[role=button]').first();
 await cluster.focus();await expect(cluster).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('.map-selection h3')).toBeVisible();
 expect(await page.locator('iframe').count()).toBe(0);
});

