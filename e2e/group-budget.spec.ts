import {test,expect} from '@playwright/test';
const base=process.env.E2E_BASE_PATH??'/';
const p={version:1,title:'Kèo dự trù test',date:'2026-10-20',people:2,stops:[{id:'test-stop',entryId:'van-mieu',title:'Văn Miếu',start:600,duration:90,cost:null,note:''}]};
test('unit costs recompute without multiplying group fees; b1 remains readonly and clones breakdown',async({page})=>{
 await page.goto(base);await page.evaluate(plan=>localStorage.setItem('ck:plan',JSON.stringify(plan)),p);
 await page.goto(base+'#/keo');await page.reload();const budget=page.locator('.group-budget');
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
 await page.goto(base);await page.evaluate(plan=>localStorage.setItem('ck:plan',JSON.stringify(plan)),p);await page.goto(base+'#/keo');await page.reload();
 const before=await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')]);
 await page.getByLabel('Nhập JSON dự trù chi tiết').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"gps":[21,105]}')});
 await expect(page.getByText('Tệp dự trù không hợp lệ. Bản hiện tại được giữ lại.')).toBeVisible();
 expect(await page.evaluate(()=>[localStorage.getItem('ck:plan'),localStorage.getItem('ck:budget:v1')])).toEqual(before);
});

