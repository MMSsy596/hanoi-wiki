async (page) => {
  const base = new URL('./',page.url()).href;
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base);
  await page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready;
    await registration.update();
    const incoming=registration.installing||registration.waiting;
    if(incoming&&incoming.state!=='activated')await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('Service worker activation timed out')),10000);
      incoming.addEventListener('statechange',()=>{if(incoming.state==='activated'||incoming.state==='redundant'){clearTimeout(timeout);resolve()}});
    });
  });
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  try {
    await page.reload();
    await page.getByRole('heading',{level:1}).waitFor({timeout:10000});
    await page.getByRole('link',{name:'Trò chơi',exact:true}).first().click();
    await page.getByRole('heading',{name:'Chơi một trò, thân thêm chút.',exact:true}).waitFor({timeout:10000});
    const games=await page.locator('main article').count();
    if(games<1)throw new Error('Offline catalog unavailable');
    return {offlineReload:true,offlineNavigation:true,games,base};
  } finally {
    await page.context().setOffline(false);
    await page.goto(base);
    await page.screenshot({path:'output/playwright/release-desktop.png'});
  }
}
