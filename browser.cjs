const { chromium }=require('playwright');
const assert=require('node:assert/strict');
for(const name of ['Ben','Maya','Sam']){
 const model=require('fs').readFileSync(`${__dirname}/people/${name}.glb`);
 const data=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)));
 assert(data.meshes.length>=5 && data.textures.length>=5);
}
(async()=>{
 const {createServer}=await import('vite');
 const server=await createServer({root:__dirname,server:{host:'localhost',port:0}});
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
 await server.listen();
 const p=await browser.newPage({viewport:{width:1100,height:700},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('THREE.'))errors.push(m.text())});
 const models=new Set();
 p.on('response',response=>{
   const url=new URL(response.url());
   if(url.pathname.endsWith('.glb')&&!url.search&&response.ok())models.add(url.pathname);
 });
 await p.addInitScript(()=>localStorage.setItem('catModel','Blender'));
 await p.goto(server.resolvedUrls.local[0]);
 assert.equal(await p.locator('script[type=module][src$="game.js"]').count(),1);
 p.setDefaultTimeout(18000);
 const shot=name=>p.screenshot({path:require('os').tmpdir()+'/opencode/'+name+'.png'});
 await p.waitForSelector('#start:enabled');
 for(const name of ['Ben','Maya','Sam'])assert(models.has(`/people/${name}.glb`));
 assert.equal(await p.locator('#model').count(),0);
 await shot('home3d');
 for(let i=0;i<6;i++){
   await p.locator('#coat button').nth(i%2).click();
   await p.locator('#home button').nth(i%3).click();
   if(i===1)await shot('seal');
   await p.click('#start');
   assert.equal(await p.getAttribute('canvas','data-cat'),i%2?'Asia':'Simba');
   await p.waitForSelector('#hud:visible');
   if(i===0){
     await p.keyboard.press('Escape');
     await p.waitForSelector('#pausePanel:visible');
     await p.click('#resume');
     await p.keyboard.press('Tab');
     await p.waitForSelector('#statsPanel:visible');
     await p.keyboard.press('Tab');
     await p.keyboard.press('g');
     await p.waitForSelector('canvas[data-pose="groom"]');
     await p.keyboard.press('z');
     await p.waitForSelector('canvas[data-pose="sleep"]');
     await p.keyboard.press('z');
     await p.waitForSelector('canvas[data-pose="idle"]');
     await shot('chase');
     await p.keyboard.down('w');
     await p.waitForSelector('#actions:visible');
     await p.keyboard.up('w');
     const hint=await p.innerText('#hint');
     await p.locator('#actions button').nth(hint.includes('ear')?0:hint.includes('eyes')?1:hint.includes('leg')?2:3).click();
     await p.waitForFunction(()=>document.querySelector('#score').textContent.includes('1 meal'));
     await p.waitForSelector('canvas[data-pose="eat"]');
     await p.waitForSelector('#actions:visible');
     await p.click('#finish');await p.click('#again');await p.click('#start');
     await p.keyboard.press('Space');
     await p.waitForSelector('canvas[data-air=true]');
     await p.keyboard.down('Shift');await p.keyboard.down('w');
     await p.waitForFunction(()=>document.querySelector('#place').textContent==='Yard');
     await p.keyboard.up('w');await p.keyboard.up('Shift');
     await shot('yard');
     await p.keyboard.down('s');
     await p.waitForFunction(()=>document.querySelector('#place').textContent==='House');
     await p.waitForFunction(()=>document.querySelector('#place').textContent==='Hall');
     await p.waitForFunction(()=>document.querySelector('#place').textContent==='Front yard');
     await p.waitForSelector('canvas[data-camera="close"]');
     await p.keyboard.up('s');
     await p.mouse.move(700,360);await p.mouse.down();await p.mouse.move(540,400,{steps:3});await p.mouse.up();
     await shot('wall');
   }
   await p.click('#finish');await p.click('#again');
 }
 assert.deepEqual([...models].sort(),['/people/Ben.glb','/people/Maya.glb','/people/Sam.glb']);
 await p.setViewportSize({width:390,height:844});
 await shot('phone');await p.tap('#start');await p.waitForSelector('#stick:visible');
 assert.deepEqual(errors,[]);
 console.log('Six setups, movement, feeding, jumping, yard, return, replay and mobile controls passed');
 }finally{await Promise.all([browser.close(),server.close()])}
})();
