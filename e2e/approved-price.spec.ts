import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
const base=process.env.E2E_BASE_PATH??'/';
for(const people of [3,6])test(`approved fixture journey for ${people} people: ticket, blocks, extra, JSON and b1`,async({page})=>{
 const fixture=await build({entryPoints:['e2e/fixtures/approved-price.tsx'],bundle:true,write:false,format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"','import.meta.env.BASE_URL':JSON.stringify(base)}});
 const body=`<div id="root"></div><script>${fixture.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script>`;
 // Mỗi lần điều hướng vẫn dùng bundle riêng để giữ registry test, kể cả khi mở link chia sẻ.
 await page.route('**/*',async route=>{const u=new URL(route.request().url());if(route.request().isNavigationRequest()&&u.origin.includes('127.0.0.1'))await route.fulfill({contentType:'text/html',body});else await route.continue();});
 await page.clock.install({time:new Date('2026-10-18T12:00:00Z')});
 await page.addInitScript(({people})=>{
  if(sessionStorage.getItem('fixture-seeded'))return;
  const plan={version:1,title:'Kèo giá fixture',date:'2026-10-20',people,stops:[{id:'a',entryId:'van-mieu',title:'Vé tham quan',start:600,duration:60,cost:null,note:''},{id:'b',entryId:'playik-tran-duy-hung',title:'Phòng nhóm',start:720,duration:120,cost:null,note:''}]};
  localStorage.setItem('ck:plan',JSON.stringify(plan));
  localStorage.setItem('ck:budget:v1',JSON.stringify({version:1,fingerprint:JSON.stringify([['a','van-mieu'],['b','playik-tran-duy-hung']]),budgetMode:'group',budgetBasis:'group',budgetValue:1000001,calendar:'ordinary',ticketCounts:{standard:people,student:0,child:0,senior:0,unspecified:0},stops:[{stopId:'a',entryId:'van-mieu',selections:[{id:'t',quoteId:'fixture-ticket',quantity:people,eligibilityConfirmed:true}]},{stopId:'b',entryId:'playik-tran-duy-hung',selections:[{id:'r',quoteId:'fixture-room',quantity:1,eligibilityConfirmed:true,resourcesConfirmed:true}]}],extras:[{id:'x',quantity:1,manual:{label:'Gửi xe nhóm tự nhập',unit:'per_group_service',minVnd:30000,maxVnd:30000}}]}));
  sessionStorage.setItem('fixture-seeded','1');
 },{people});
 await page.goto(base+'__approved-price#/keo');
 const budget=page.locator('.group-budget'),total=(people*70000+200000+30000).toLocaleString('vi-VN');
 await expect(budget.getByRole('status')).toContainText(total);await expect(budget.getByRole('status')).toContainText('0 khoản chưa rõ');
 await budget.locator('summary').first().click();
 await expect(budget.getByLabel('Nguồn giá Vé fixture')).toContainText('2026-10-18');
 await expect(budget.getByLabel('Nguồn giá Vé fixture')).toContainText('2026-12-31');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất JSON dự trù chi tiết'}).click();const file=await (await download).path();
 await page.getByLabel('Nhập JSON dự trù chi tiết').setInputFiles(file!);
 await page.reload();await expect(budget.getByRole('status')).toContainText(total);
 await page.getByRole('button',{name:'Tạo link dự trù chi tiết'}).click();const url=await page.getByRole('textbox',{name:'Link dự trù chỉ đọc'}).inputValue();
 await page.goto(url);await expect(page.locator('.group-budget').getByRole('status')).toContainText(total);
 await expect(page.getByRole('button',{name:'Thêm dự trù thủ công'})).toHaveCount(0);
 await page.getByRole('button',{name:'Lưu thành kèo của mình'}).click();await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1000001');
 await page.goto(base+'__approved-price?stale=1#/keo');await expect(budget.getByRole('status')).toContainText('2 khoản chưa rõ');
});
