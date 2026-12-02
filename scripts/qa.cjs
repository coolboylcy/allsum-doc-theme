// 用法：node qa.cjs <out.html> [截图目录]
// 检查：JS 报错、图表是否渲染、横向溢出；并截桌面/手机两张首屏图（可选）
const path=require('path'),fs=require('fs'),cp=require('child_process');
function findPW(){const c=[process.env.PLAYWRIGHT_CORE,'playwright-core','playwright',
  cp.execSync('npm root -g 2>/dev/null || true').toString().trim()+'/playwright-core',
  ...cp.execSync('ls -d $HOME/Projects/*/node_modules/playwright-core 2>/dev/null || true').toString().split('\n')].filter(Boolean);
  for(const p of c){try{return require(p)}catch(e){}}console.error('找不到 playwright-core。安装：npm i -g playwright-core && npx playwright install chromium；或设置 PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core。也可以跳过自检，用浏览器直接打开成品检查。');process.exit(2)}
(async()=>{const {chromium}=findPW();const file=path.resolve(process.argv[2]),out=process.argv[3];const b=await chromium.launch();
  for(const [name,vp] of [['desktop',{width:1280,height:860}],['mobile',{width:390,height:844}]]){
    const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await p.goto('file://'+file);await p.waitForTimeout(1200);
    const r=await p.evaluate(()=>({charts:[...document.querySelectorAll('svg.c[data-chart]')].map(s=>s.dataset.chart+(s.childElementCount?'✓':'✗空')),
      overflowX:document.documentElement.scrollWidth>innerWidth+1,sections:document.querySelectorAll('section.ch[data-toc]').length,height:document.body.scrollHeight}));
    console.log(name,JSON.stringify(r),errs.length?'ERRORS '+JSON.stringify(errs):'无报错');
    if(out){fs.mkdirSync(out,{recursive:true});const H=r.height,step=vp.height*1.5;let i=0;
      for(let y=0;y<H;y+=step)await p.screenshot({path:`${out}/${name}_${i++}.png`,fullPage:true,clip:{x:0,y,width:vp.width,height:Math.min(step,H-y)}})}
    await p.close()}
  await b.close()})();
