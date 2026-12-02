/* ---------- 图表引擎：<svg class="c" data-chart="类型"><script type="application/json">{配置}<\/script></svg> ---------- */
const fmt=n=>typeof n==='number'?n.toLocaleString('en-US'):n;
const VW=960;
const niceStep=r=>{const p=Math.pow(10,Math.floor(Math.log10(r||1))),m=r/p;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p};
function spec(el){const j=el.querySelector('script[type="application/json"]');try{return j?JSON.parse(j.textContent):JSON.parse(el.dataset.spec||'{}')}catch(e){console.error('chart spec JSON 错误',el,e);return null}}
const CH={};
// 迷你走势：<svg data-spark="1,2,3" data-color="focus|mute">
$$('svg[data-spark]').forEach(svg=>{const v=svg.dataset.spark.split(',').map(Number),w=200,h=30,mn=Math.min(...v),mx=Math.max(...v);svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('preserveAspectRatio','none');
  const pts=v.map((y,i)=>[i/(v.length-1)*(w-6)+3,h-4-(y-mn)/((mx-mn)||1)*(h-8)]);const col=svg.dataset.color==='focus'?'var(--c-focus)':'var(--c-3)';
  S('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',style:`stroke:${col}`,'stroke-width':2,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round'},svg);
  const l=pts.at(-1);S('circle',{cx:l[0],cy:l[1],r:3,style:`fill:${col}`},svg)});

/* funnel {rows:[[标签,数值]], focus:索引, note:"标注文字"} */
CH.funnel=(svg,o)=>{const d=o.rows,L=o.labelWidth||130,R=860,rh=46,gap=12,max=d[0][1];svg.setAttribute('viewBox',`0 0 ${VW} ${d.length*(rh+gap)+10}`);
  d.forEach(([k,v],i)=>{const y=6+i*(rh+gap),w=Math.max(2,(R-L)*v/max),focus=i===o.focus;
    T(svg,L-14,y+rh/2+4,k,{'text-anchor':'end',class:focus?'lab-strong':''});
    const r=S('rect',{x:L,y,width:w,height:rh,rx:4,style:`fill:${focus?'var(--c-focus)':'var(--c-mute)'}`},svg);
    const vt=T(svg,L+w+10,y+rh/2+5,(o.prefix||'')+fmt(v)+(o.suffix||''),{class:'num lab-strong'});let x2=L+w+10+String(fmt(v)).length*8.6+14;
    if(i){T(svg,x2,y+rh/2+5,`(${Math.round(v/d[i-1][1]*100)}%)`,{class:focus?'anno':''});x2+=56}
    if(focus&&o.note)T(svg,x2+10,y+rh/2+5,'← '+o.note,{class:'anno'});
    hov(r,`<b>${k}</b><div class="tv">${fmt(v)}</div>${i?`环节转化 ${Math.round(v/d[i-1][1]*100)}% · 累计 ${(v/max*100).toFixed(1)}%`:'起点'}`)})};

/* hbar {rows:[[标签,数值]], sort:"asc|desc", focus:[索引…] 或 focusTop:N, prefix:"$", suffix:"", max, ref:{value,label}} */
CH.hbar=(svg,o)=>{let d=o.rows.slice();if(o.sort==='asc')d.sort((a,b)=>a[1]-b[1]);if(o.sort==='desc')d.sort((a,b)=>b[1]-a[1]);
  const L=o.labelWidth||150,R=880,rh=30,g=12,max=o.max||Math.max(...d.map(r=>r[1]))*1.08,sx=v=>L+v/max*(R-L),H=d.length*(rh+g)+(o.ref?30:6);svg.setAttribute('viewBox',`0 0 ${VW} ${H}`);
  const isF=i=>o.focusTop?i<o.focusTop:(o.focus||[]).includes(i);
  d.forEach(([k,v],i)=>{const y=4+i*(rh+g),f=isF(i);T(svg,L-12,y+rh/2+4,k,{'text-anchor':'end',class:f?'lab-strong':''});
    const r=S('rect',{x:L,y,width:Math.max(2,sx(v)-L),height:rh,rx:4,style:`fill:${f?'var(--c-focus)':'var(--c-mute)'}`},svg);
    T(svg,sx(v)+8,y+rh/2+5,(o.prefix||'')+fmt(v)+(o.suffix||''),{class:'num '+(f?'lab-strong':'')});hov(r,`<b>${k}</b><div class="tv">${o.prefix||''}${fmt(v)}${o.suffix||''}</div>`)});
  if(o.ref){const x=sx(o.ref.value);S('line',{x1:x,x2:x,y1:0,y2:d.length*(rh+g),style:'stroke:var(--ink)','stroke-dasharray':'4 4'},svg);T(svg,x+6,H-6,o.ref.label,{class:'anno'})}};

/* matrix {x:{label,max}, y:{label,max}, split:[x,y], quads:["左上","右上","左下","右下"], focusQuad:"tl", points:[[名称,x,y,大小,"悬停说明"]]} */
CH.matrix=(svg,o)=>{svg.setAttribute('viewBox',`0 0 ${VW} 460`);const xm=o.x.max||10,ym=o.y.max||10,[spx,spy]=o.split||[xm/2,ym/2],L=70,R=930,Tp=20,Bt=410,sx=v=>L+(v/xm)*(R-L),sy=v=>Bt-(v/ym)*(Bt-Tp);
  const fq=o.focusQuad||'tl',inF=(x,y)=>({tl:x<=spx&&y>=spy,tr:x>spx&&y>=spy,bl:x<=spx&&y<spy,br:x>spx&&y<spy})[fq];
  const qr={tl:[L,Tp,sx(spx)-L,sy(spy)-Tp],tr:[sx(spx),Tp,R-sx(spx),sy(spy)-Tp],bl:[L,sy(spy),sx(spx)-L,Bt-sy(spy)],br:[sx(spx),sy(spy),R-sx(spx),Bt-sy(spy)]}[fq];
  S('rect',{x:qr[0],y:qr[1],width:qr[2],height:qr[3],style:'fill:color-mix(in srgb,var(--brand) 12%,transparent)'},svg);
  for(let i=0;i<=4;i++){S('line',{x1:L+i*(R-L)/4,x2:L+i*(R-L)/4,y1:Tp,y2:Bt,class:'gl'},svg);S('line',{x1:L,x2:R,y1:Tp+i*(Bt-Tp)/4,y2:Tp+i*(Bt-Tp)/4,class:'gl'},svg)}
  S('line',{x1:sx(spx),x2:sx(spx),y1:Tp,y2:Bt,class:'ax'},svg);S('line',{x1:L,x2:R,y1:sy(spy),y2:sy(spy),class:'ax'},svg);
  const q=o.quads||['','','',''];[['tl',L+12,Tp+22],['tr',sx(spx)+12,Tp+22],['bl',L+12,Bt-12],['br',sx(spx)+12,Bt-12]].forEach(([k,x,y],i)=>q[i]&&T(svg,x,y,q[i],{class:k===fq?'anno':'',style:'font-size:13px;letter-spacing:.06em'}));
  T(svg,(L+R)/2,Bt+34,o.x.label+' →',{'text-anchor':'middle'});T(svg,22,(Tp+Bt)/2,o.y.label+' →',{'text-anchor':'middle',transform:`rotate(-90 22 ${(Tp+Bt)/2})`});
  o.points.forEach(([k,x,y,size=10,tipx])=>{const f=inF(x,y),cx=sx(x),cy=sy(y),r=6+size*0.9;
    const c=S('circle',{cx,cy,r,style:`fill:${f?'var(--c-focus)':'var(--c-2)'};fill-opacity:${f?.9:.55};stroke:var(--surface);stroke-width:2`},svg);
    T(svg,cx+r+6,cy+4,k,{class:f?'lab-strong':''});hov(c,`<b>${k}</b><br>${o.y.label} <span class="num">${y}</span> · ${o.x.label} <span class="num">${x}</span>${tipx?'<br>'+tipx:''}`)})};

/* waterfall {steps:[[标签,数值,"total"?]], unit:"%", focus:索引, note:"焦点上方标注", max} */
CH.waterfall=(svg,o)=>{svg.setAttribute('viewBox',`0 0 ${VW} 340`);const d=o.steps,u=o.unit||'';let acc=0,mx=0;d.forEach(([,v,t])=>{acc=t?v:acc+v;mx=Math.max(mx,acc)});
  const max=o.max||Math.ceil(mx*1.15),L=60,R=930,Tp=30,Bt=290,sy=v=>Bt-v/max*(Bt-Tp),step=(R-L)/d.length,bw=step*.56;
  for(let i=0;i<=4;i++){const v=max*i/4;S('line',{x1:L,x2:R,y1:sy(v),y2:sy(v),class:'gl'},svg);T(svg,L-10,sy(v)+4,(+v.toFixed(1))+u,{'text-anchor':'end',class:'num'})}
  acc=0;d.forEach(([k,v,t],i)=>{const x=L+i*step+(step-bw)/2;let y0,y1,fill;
    if(t){y0=0;y1=v;acc=v;fill=i?'var(--ink)':'var(--c-mute)'}else{y0=acc;y1=acc+v;acc=y1;fill=v<0?'var(--neg)':(i===o.focus?'var(--c-focus)':'var(--c-2)')}
    const top=Math.max(y0,y1),bot=Math.min(y0,y1);const r=S('rect',{x,y:sy(top),width:bw,height:Math.max(1,sy(bot)-sy(top)),rx:3,style:`fill:${fill}`},svg);
    if(i<d.length-1)S('line',{x1:x+bw,x2:x+step,y1:sy(acc),y2:sy(acc),style:'stroke:var(--line-2)','stroke-dasharray':'3 3'},svg);
    const lab=t?v+u:(v>0?'+':'')+v;T(svg,x+bw/2,sy(top)-8,lab,{'text-anchor':'middle',class:'num lab-strong'});
    T(svg,x+bw/2,Bt+22,k,{'text-anchor':'middle',class:i===o.focus?'lab-strong':''});
    if(i===o.focus&&o.note)T(svg,x+bw/2,sy(top)-30,o.note,{'text-anchor':'middle',class:'anno'});
    hov(r,`<b>${k}</b><div class="tv">${lab}</div>${t?'':'累计 '+(+acc.toFixed(2))+u}`)})};

/* line {x:["W1",…], series:{键:{name,data:[…]}}, active:"键", unit:"k", target:{value,label}, titles:{键:"切换后的图表标题"}, max}
   多个系列时自动在图表右上角生成情景切换标签 */
CH.line=(svg,o)=>{svg.setAttribute('viewBox',`0 0 ${VW} 340`);const keys=Object.keys(o.series),u=o.unit||'',n=o.x.length;
  const raw=Math.max(...keys.flatMap(k=>o.series[k].data),o.target?o.target.value:0),stp=niceStep(raw/3),mx=o.max||Math.ceil(raw/stp)*stp,L=60,R=860,Tp=20,Bt=290,sx=i=>L+i/(n-1)*(R-L),sy=v=>Bt-v/mx*(Bt-Tp);
  for(let v=0;v<=mx+1e-9;v+=(o.max?mx/3:stp)){v=+v.toFixed(6);S('line',{x1:L,x2:R,y1:sy(v),y2:sy(v),class:'gl'},svg);T(svg,L-10,sy(v)+4,v+u,{'text-anchor':'end',class:'num'})}
  const every=Math.ceil(n/12);o.x.forEach((l,i)=>{if(i%every===0||i===n-1)T(svg,sx(i),Bt+22,l,{'text-anchor':'middle',class:'num',style:'font-size:11px'})});
  if(o.target){S('line',{x1:L,x2:R,y1:sy(o.target.value),y2:sy(o.target.value),style:'stroke:var(--ink)','stroke-dasharray':'5 5'},svg);T(svg,L+8,sy(o.target.value)-8,o.target.label,{class:'anno'})}
  const G={};keys.forEach(k=>{const s=o.series[k],g=S('g',{},svg);G[k]=g;
    S('polyline',{points:s.data.map((v,i)=>sx(i)+','+sy(v)).join(' '),fill:'none','stroke-width':2.5,'stroke-linejoin':'round'},g);
    S('circle',{cx:sx(n-1),cy:sy(s.data.at(-1)),r:4},g);T(g,sx(n-1)+10,sy(s.data.at(-1))+4,s.name+' '+fmt(s.data.at(-1))+u,{class:'num'});
    s.data.forEach((v,i)=>{const c=S('circle',{cx:sx(i),cy:sy(v),r:9,fill:'transparent'},g);c.addEventListener('pointermove',e=>showTip(e,`<b>${s.name} · ${o.x[i]}</b><div class="tv">${fmt(v)}${u}</div>${o.target?'距目标 '+(v>=o.target.value?'已达成':fmt(+(o.target.value-v).toFixed(2))+u):''}`));c.addEventListener('pointerleave',hideTip)})});
  const fig=svg.closest('figure'),h4=fig&&fig.querySelector('h4');let tabs=null;
  if(keys.length>1&&fig){tabs=document.createElement('div');tabs.className='tabs';tabs.setAttribute('role','tablist');tabs.innerHTML=keys.map(k=>`<button role="tab" data-s="${k}">${o.series[k].name}</button>`).join('');fig.querySelector('.ct').appendChild(tabs);
    tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>sel(b.dataset.s))}
  function sel(a){keys.forEach(k=>{const on=k===a||keys.length===1,g=G[k],col=on?'var(--c-focus)':'var(--c-mute)';
    g.querySelector('polyline').setAttribute('style',`stroke:${col}`);g.querySelector('circle').setAttribute('style',`fill:${col}`);g.querySelector('text').setAttribute('class','num'+(on?' lab-strong':''));if(on)svg.appendChild(g)});
    if(o.titles&&o.titles[a]&&h4)h4.textContent=o.titles[a];if(tabs)tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===a))}
  sel(o.active||keys[0])};

/* 渲染所有 svg[data-chart] */
$$('svg.c[data-chart]').forEach(svg=>{const o=spec(svg),fn=CH[svg.dataset.chart];if(!o||!fn)return;svg.querySelector('script')?.remove();try{fn(svg,o)}catch(e){console.error('chart 渲染失败',svg.dataset.chart,e)}});

/* heat：<table class="t heat" data-heat><script type="application/json">{rowHead,rows:[…],cols:[…],values:[[…]],digits:1,mark:{gte:3,symbol:"●"},highlight:[行,列],note:"图例说明"}<\/script></table> */
$$('table[data-heat]').forEach(tb=>{const o=spec(tb);if(!o)return;const all=o.values.flat(),mn=Math.min(...all),mx=Math.max(...all),dg=o.digits??1;
  let h=`<thead><tr><th>${o.rowHead||''}</th>`+o.cols.map(c=>`<th class="r num">${c}</th>`).join('')+'</tr></thead><tbody>';
  o.rows.forEach((r,ri)=>{h+=`<tr><td class="num"><b>${r}</b></td>`;o.values[ri].forEach((v,ci)=>{const a=(v-mn)/((mx-mn)||1),hl=o.highlight&&o.highlight[0]===ri&&o.highlight[1]===ci,mk=o.mark&&v>=o.mark.gte;
    h+=`<td class="v" style="background:color-mix(in srgb,var(--c-2) ${Math.round(a*85)}%,var(--surface));color:${a>.5?'#fff':'var(--ink)'};${hl?'outline:2px solid var(--c-focus);outline-offset:-3px;':''}">${v.toFixed(dg)}${mk?' '+(o.mark.symbol||'●'):''}</td>`});h+='</tr>'});
  tb.innerHTML=h+'</tbody>';if(o.note)tb.insertAdjacentHTML('afterend',`<div style="padding:8px 14px;font-size:12px;color:var(--ink-3);border-top:1px solid var(--line)">${o.note}</div>`)});

/* gantt：<div class="gantt wide" data-gantt><script type="application/json">{cols:[["W45","11/02"],…], rows:[[事项,负责人,起列,止列(不含),"f|g|"]], milestones:[[列,"文字","brand?"]], today:{col:0,label:"今天 10/28"}}<\/script></div>
   f=关键路径(品牌绿) 空=并行(蓝) g=条件触发(虚线) */
$$('[data-gantt]').forEach(g=>{const o=spec(g);if(!o)return;const n=o.cols.length;g.style.setProperty("--gc",n);
  let h='<div class="gh l">事项</div>'+o.cols.map(([a,b])=>`<div class="gh">${a}${b?`<br><span style="font-weight:400">${b}</span>`:''}</div>`).join('');
  o.rows.forEach(([nm,ow,s,e,c])=>{h+=`<div class="gn">${nm}${ow?`<small>${ow}</small>`:''}</div>`;for(let i=0;i<n;i++){h+='<div>';if(i===s)h+=`<span class="bar ${c||''}" style="left:6px;width:calc(${(e-s)*100}% + ${(e-s-1)}px - 12px)"></span>`;h+='</div>'}});
  if(o.milestones&&o.milestones.length){h+='<div class="gn">里程碑</div>';for(let i=0;i<n;i++){h+='<div>';o.milestones.filter(m=>m[0]===i).forEach(m=>{h+=`<span class="ms" style="left:8px;${m[2]?'background:var(--accent-fill);outline:1.5px solid var(--ink)':''}"></span><span style="position:absolute;left:28px;top:9px;font-size:11.5px;white-space:nowrap">${m[1]}</span>`});h+='</div>'}}
  g.innerHTML=h;
  if(o.today){const col=g.children[1+Math.floor(o.today.col)];const now=document.createElement('span');now.className='now';now.dataset.label=o.today.label||'今天';g.style.position='relative';
    requestAnimationFrame(()=>{const r=col.getBoundingClientRect(),gr=g.getBoundingClientRect();now.style.left=(r.left-gr.left+(o.today.col%1)*r.width-1)+'px';g.appendChild(now)})}});
