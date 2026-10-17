async (page) => {
  const base = new URL('./', page.url()).href;
  const checks = [];
  const assert = (condition, label) => { if (!condition) throw new Error(label); checks.push(label); };
  await page.goto(base);
  assert(await page.locator('.category-links a').count() === 25, 'Home lists 25 categories with counts');
  for (const [group, category] of [['food','lau'],['food','nhat'],['food','pho'],['drinks','tra-sua'],['outing','cho-hoa'],['outing','sieu-thi'],['outing','bida'],['outing','music-box'],['outing','cau-long'],['outing','gaming']]) {
    await page.goto(base + `#/chu-de/${group}?category=${category}`);
    await page.getByRole('combobox',{name:'Danh mục',exact:true}).waitFor();
    assert(await page.getByRole('combobox',{name:'Danh mục',exact:true}).inputValue() === category, `Deep link selects ${category}`);
    assert(await page.locator('main article').count() >= 3, `Category ${category} has multiple venues`);
  }
  await page.goto(base + '#/dia-diem?category=com');
  assert(await page.locator('.place-row').count() === 6, 'Places category shows six rice restaurants');
  await page.getByRole('combobox',{name:'Khu vực',exact:true}).selectOption('Cầu Giấy');
  assert(await page.locator('.place-row').count() === 2, 'Area intersects category');
  await page.getByRole('textbox',{name:'Tìm địa điểm',exact:true}).fill('nguyen phong sac');
  assert(await page.locator('.place-row').count() === 1, 'Unaccented search intersects category and area');
  await page.goto(base + '#/chot-keo');
  await page.getByRole('combobox',{name:'Danh mục',exact:true}).selectOption('lau');
  await page.getByRole('checkbox',{name:'Chỉ nhận ý tưởng có dự trù trong ngân sách'}).uncheck();
  await page.getByRole('button',{name:'Tìm kèo hợp hội',exact:true}).click();
  assert(await page.getByRole('button',{name:'Thêm vào lịch trình',exact:true}).count() >= 3, 'Planner recommends chosen category when unknown prices explicitly allowed');
  for (const width of [320,390,1440]) {
    await page.setViewportSize({width,height:900});
    for (const path of ['','#/dia-diem?category=mall','#/chu-de/food?category=lau']) {
      await page.goto(base+path);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), `No horizontal overflow at ${width} ${path}`);
    }
  }
  return {passed:checks.length,checks};
}
