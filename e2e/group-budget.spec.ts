import {test,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const base=process.env.E2E_BASE_PATH??'/';
const p={version:1,title:'Kèo dự trù test',date:'2026-10-20',people:2,stops:[{id:'test-stop',entryId:'van-mieu',title:'Văn Miếu',start:600,duration:90,cost:null,note:''}]};
async function seedStorage(page:Page,plan?:typeof p,draft?:unknown) {
 // Nạp fixture trước khi React khởi động, chỉ một lần để reload/import/clone không bị ghi lại dữ liệu gốc.
 await page.addInitScript(({plan,draft})=>{
  if(sessionStorage.getItem('ck:test-seeded'))return;
  if(plan)localStorage.setItem('ck:plan',JSON.stringify(plan));
  if(draft)localStorage.setItem('ck:budget:v1',JSON.stringify(draft));
  sessionStorage.setItem('ck:test-seeded','1');
 },{plan,draft});
}
async function openSeededPlan(page:Page) {
 await seedStorage(page,p);await page.goto(base+'#/keo');
 await expect(page.getByRole('textbox',{name:'Tên kèo',exact:true})).toHaveValue(p.title);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ck:budget:v1')??'null')?.fingerprint)).toBe(JSON.stringify(p.stops.map(s=>[s.id,s.entryId])));
}
for(const source of ['outline','single','old-empty-draft'])test(`P1-01 ${source} carries exact 1000001 group budget across transfers`,async({page})=>{
 if(source==='old-empty-draft'){
  await seedStorage(page,undefined,{version:1,fingerprint:'[]',budgetMode:'group',budgetValue:123,calendar:'unknown',stops:[],extras:[]});
 }
 await page.goto(base+'#/chot-keo');
 await page.getByRole('spinbutton',{name:'Hội mình có mấy người?'}).fill('3');
 await page.getByRole('combobox',{name:'Phạm vi ngân sách'}).selectOption('group');
 await page.getByRole('spinbutton',{name:'Ngân sách cả nhóm (đ)'}).fill('1000001');
 await page.getByRole('combobox',{name:'Phạm vi ngân sách'}).selectOption('per_person');
 await page.getByRole('combobox',{name:'Phạm vi ngân sách'}).selectOption('group');
 await expect(page.getByRole('spinbutton',{name:'Ngân sách cả nhóm (đ)'})).toHaveValue('1000001');
 if(source==='single'){
  await page.getByRole('button',{name:'Tìm kèo hợp hội',exact:true}).click();
  await page.getByRole('button',{name:'Thêm vào lịch trình',exact:true}).first().click();
 }else{
  await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
  await page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first().click();
  await expect(page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'})).toHaveCount(0);
 }
 // Kiểm tra lưu ngay ở Planner, không dựa vào việc ghé PlanPage để hook ghi sidecar.
 await page.reload();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ck:budget:v1')!));expect(saved.budgetValue).toBe(1000001);expect(saved.budgetBasis).toBe('group');
 await page.getByRole('link',{name:/Kèo của mình/}).first().click();
 const budget=page.locator('.group-budget');
 await expect(budget.getByRole('combobox',{name:'Ngân sách tính theo'})).toHaveValue('group');
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1000001');
 await page.getByRole('link',{name:'Khám phá',exact:true}).first().click();
 await page.getByRole('link',{name:/Kèo của mình/}).first().click();await page.reload();
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1000001');
 const exported=page.waitForEvent('download');await page.getByRole('button',{name:'Xuất JSON dự trù chi tiết'}).click();
 const json=await readFile((await (await exported).path())!);expect(JSON.parse(json.toString()).budget.budgetValue).toBe(1000001);
 await budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'}).fill('555');
 await page.getByLabel('Nhập JSON dự trù chi tiết').setInputFiles({name:'roundtrip.json',mimeType:'application/json',buffer:json});
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1000001');
 await page.getByRole('button',{name:'Tạo link dự trù chi tiết'}).click();
 await page.goto(await page.getByRole('textbox',{name:'Link dự trù chỉ đọc'}).inputValue());
 await page.getByRole('button',{name:'Lưu thành kèo của mình'}).click();
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1000001');
});
test('P1-01 existing fund is preserved visibly; P1-02 append preview equals reloaded total including extras',async({page})=>{
 const plan={...p,people:3};const draft={version:1,fingerprint:JSON.stringify([['test-stop','van-mieu']]),budgetMode:'group',budgetValue:300000,calendar:'ordinary',stops:[{stopId:'test-stop',entryId:'van-mieu',selections:[{id:'fee',quantity:1,manual:{label:'Phí đoàn',unit:'per_group_service',minVnd:250000,maxVnd:250000}}]}],extras:[{id:'parking',quantity:1,manual:{label:'Gửi xe',unit:'per_group_service',minVnd:50000,maxVnd:50000}}]};
 await seedStorage(page,plan,draft);await page.goto(base+'#/chot-keo');
 await page.getByRole('spinbutton',{name:'Hội mình có mấy người?'}).fill('3');
 await page.getByRole('combobox',{name:'Phạm vi ngân sách'}).selectOption('group');
 await page.getByRole('spinbutton',{name:'Ngân sách cả nhóm (đ)'}).fill('1000001');
 await expect(page.getByText('Giữ quỹ kèo hiện tại 300.000đ',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 await expect(page.locator('.proposal-budget').first()).toContainText('Đã có: 300.000đ');
 await expect(page.locator('.proposal-budget').first()).toContainText('Tổng sau thêm: 300.000đ');
 await page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first().click();
 await expect(page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'})).toHaveCount(0);
 await page.getByRole('link',{name:/Kèo của mình/}).first().click();await page.reload();
 await expect(page.locator('.group-budget').getByRole('status')).toContainText('300.000đ–300.000đ / nhóm');
 await expect(page.locator('.group-budget').getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('300000');
 await expect(page.locator('.budget-panel')).toContainText('Đã cộng các khoản ngoài lịch trình mà nhóm nhập');
});
test('P1-02 rechecks the current sidecar atomically when it changes after generation',async({page})=>{
 await page.goto(base+'#/chot-keo');
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 const add=page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first();await expect(add).toBeVisible();
 await page.evaluate(()=>localStorage.setItem('ck:budget:v1',JSON.stringify({version:1,fingerprint:'[]',budgetMode:'group',budgetValue:1,calendar:'unknown',stops:[],extras:[]})));
 await add.click();
 await expect(page.getByRole('status').filter({hasText:'Kèo đã thay đổi. Tạo lại gợi ý'})).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('ck:plan')!).stops.length)).toBe(0);
 await expect(page.getByText('Đã thêm phương án này',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 await expect(page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'}).first()).toBeEnabled();
});
test('P1-03 zero quantity cannot turn unknown venue into a strict-budget option',async({page})=>{
 await openSeededPlan(page);const budget=page.locator('.group-budget');
 await budget.locator('details summary').first().click();
 await budget.getByRole('button',{name:'Thêm dự trù thủ công',exact:true}).click();
 await budget.getByRole('combobox',{name:'Đơn vị khoản 1'}).selectOption('per_item');
 await budget.getByRole('spinbutton',{name:'Đơn giá tối thiểu khoản 1'}).fill('50000');
 await budget.getByRole('spinbutton',{name:'Đơn giá tối đa khoản 1'}).fill('50000');
 await budget.getByRole('spinbutton',{name:'Số lượng khoản 1'}).fill('0');
 await expect(budget.getByRole('status')).toContainText('1 khoản chưa rõ');
 await page.getByRole('link',{name:'Chốt kèo',exact:true}).first().click();
 await page.getByRole('button',{name:'Ghép phác thảo theo lựa chọn'}).click();
 await expect(page.getByRole('button',{name:'Thêm cả phác thảo vào kèo'})).toHaveCount(0);
});
test('unit costs recompute without multiplying group fees; b1 remains readonly and clones breakdown',async({page})=>{
 await openSeededPlan(page);const budget=page.locator('.group-budget');
 await budget.locator('details summary').first().click();
 await budget.getByRole('button',{name:'Thêm dự trù thủ công',exact:true}).click();
 const detail=budget.locator('details').first();
 await detail.getByRole('combobox',{name:'Đơn vị khoản 1'}).selectOption('per_group_service');
 await detail.getByRole('spinbutton',{name:'Đơn giá tối thiểu khoản 1'}).fill('100000');
 await detail.getByRole('spinbutton',{name:'Đơn giá tối đa khoản 1'}).fill('100000');
 await expect(budget.getByRole('status')).toContainText('100.000đ–100.000đ / nhóm');
 await page.getByRole('spinbutton',{name:'Số người',exact:true}).fill('6');
 await expect(budget.getByRole('status')).toContainText('100.000đ–100.000đ / nhóm');
 await detail.getByRole('button',{name:'Thêm khoản cần hỏi'}).click();
 await expect(budget.getByRole('status')).toContainText('1 khoản chưa rõ');
 await budget.getByRole('combobox',{name:'Ngân sách tính theo'}).selectOption('group');
 await budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'}).fill('1200001');
 await budget.getByRole('combobox',{name:'Ngân sách tính theo'}).selectOption('per_person');
 await budget.getByRole('combobox',{name:'Ngân sách tính theo'}).selectOption('group');
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toHaveValue('1200001');
 await page.reload();await expect(budget.getByRole('status')).toContainText('100.000đ–100.000đ / nhóm');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.getByRole('button',{name:'Tạo link dự trù chi tiết'}).click();
 const link=await page.getByRole('textbox',{name:'Link dự trù chỉ đọc'}).inputValue();
 const before=await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')]);
 await page.goto(link);await expect(page.getByText('Link này chỉ để đọc, không sửa kèo của người gửi.',{exact:false})).toBeVisible();
 expect(await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')])).toEqual(before);
 await expect(budget.getByRole('spinbutton',{name:'Giá trị ngân sách (đ)'})).toBeDisabled();
 await page.getByRole('button',{name:'Lưu thành kèo của mình'}).click();
 await expect(budget.getByRole('status')).toContainText('100.000đ–100.000đ / nhóm');
 const clone=await page.evaluate(()=>JSON.parse(localStorage.getItem('ck:plan')!));expect(clone.stops[0].id).not.toBe('test-stop');
});
test('invalid detailed import preserves plan and sidecar',async({page})=>{
 await openSeededPlan(page);
 const before=await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')]);
 await page.getByLabel('Nhập JSON dự trù chi tiết').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"gps":[21,105]}')});
 await expect(page.getByText('Tệp dự trù không hợp lệ. Bản hiện tại được giữ lại.')).toBeVisible();
 expect(await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')])).toEqual(before);
});

