const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const format = n => n.toLocaleString('en-US');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
function setMotion(off) {
  paused=off;
  document.body.classList.toggle('paused',paused);
  $('#motion span').textContent=off?'Motion off':'Motion on';
  $('#motion').title=off?'Enable animations':'Pause animations';
  $('#motion').setAttribute('aria-label',$('#motion').title);
  $('#state').innerHTML='<i></i>'+(off?'paused':'running');
  document.dispatchEvent(new CustomEvent('motionchange',{detail:off}));
  document.documentElement.style.scrollBehavior=off?'auto':'smooth';
  if(off)$('#board').removeAttribute('style');
  updateView();
}
$('#motion').onclick=()=>setMotion(!paused);
motion.addEventListener('change',e=>setMotion(e.matches));
$('#replay').onclick=()=>{
  window.scrollTo({top:0,behavior:'instant'});
  setMotion(false);
  const intro=$('.intro');
  intro.style.display='grid';
  intro.style.animation='none';
  void intro.offsetWidth;
  intro.style.animation='';
};
function menu(open){
  $('#links').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

const clamp = v=>Math.min(1,Math.max(0,v));
const tile=$('.tile'), scene=$('#interlude'), nav=all('nav a');
let requested=false;
function updateView(){
  requested=false;
  const h=innerHeight;
  const rect=scene.getBoundingClientRect();
  const current=nav.filter(a=>$(a.hash).getBoundingClientRect().top<h*.37).pop();
  nav.forEach(a=>a.classList.toggle('active',a===current&&scrollY>100));
  document.body.classList.toggle('scrolled',scrollY>30);
  document.body.classList.toggle('below',scrollY>h*.62);
  if(paused||rect.bottom<0||rect.top>h)return;
  // Before and after the sticky interval, fold the panel back to its mark.
  const p=clamp((h-rect.top)/(h+rect.height));
  const q=clamp((Math.min(p,1-p)-.105)/.31);
  const k=q*q*(3-2*q);
  const a=clamp((k-.53)*2.4);
  const css=tile.style;
  css.setProperty('--x',Math.max(0,(innerWidth/2-50)*(1-k))+'px');
  css.setProperty('--y',Math.max(0,(h/2-50)*(1-k))+'px');
  css.setProperty('--r',((1-k)*45)+'px');
  css.setProperty('--alpha',a);
  css.setProperty('--dy',(1-a)*34+'px');
  css.setProperty('--my',(1-a)*(tile.clientHeight/2-tile.querySelector('img').offsetTop-32)+'px');
  css.setProperty('--spin',(-90*(1-k))+'deg');
}
function invalidate(){if(!requested){requested=true;requestAnimationFrame(updateView)}}
addEventListener('scroll',invalidate,{passive:true});
addEventListener('resize',invalidate);
$('#board').onpointermove=e=>{
  if(paused||e.pointerType!=='mouse')return;
  const board=$('#board'),r=board.getBoundingClientRect();
  board.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*6+'deg');
  board.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');
};
$('#board').onpointerleave=()=>$('#board').removeAttribute('style');
const log=$('#runs');
function record(name,time,stamp=new Date().toTimeString().slice(0,8)){
  const row=document.createElement('div');
  row.innerHTML='<span><i></i>'+stamp+'</span>'+name+'<span>'+time+' ms</span>';
  log.prepend(row);
  if(log.children.length>3)log.lastChild.remove();
}
record('invoice reminder',418,'09:31:14');
record('weekly export',231,'09:38:07');
record('refund review',129,'09:41:02');
let active=[],run=0;
function animateRun(){
  clearTimeouts();
  const nodes=all('.node');
  const path=run++%3===1?[0,2]:[0,1,3];
  if(paused){record(path.length===2?'log refund':'refund review',129);return}
  path.forEach((n,i)=>active.push(setTimeout(()=>{
    nodes.forEach(el=>el.classList.remove('lit'));
    nodes[n].classList.add('lit');
  },900*i)));
  active.push(setTimeout(()=>{
    nodes.forEach(el=>el.classList.remove('lit'));
    record(path.length===2?'log refund':'refund review',120+run%22);
  },900*path.length));
}
function clearTimeouts(){active.forEach(clearTimeout);active=[];all('.lit').forEach(n=>n.classList.remove('lit'))}
$('#rerun').onclick=animateRun;
setInterval(()=>{if(!paused&&!document.hidden&&scrollY<innerHeight&&!$('dialog').open)animateRun()},5400);
document.addEventListener('motionchange',clearTimeouts);

const decisions=$('#answer'), original=$('#decision').textContent;
decisions.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return;
  const reset=e.target.textContent==='Reset example';
  const ok=e.target.textContent==='Approve';
  $('#decision').textContent=reset?original:ok?'Approved. The refund was logged and the support team notified.':'Declined. The order was flagged for a support follow-up.';
  decisions.innerHTML=reset?'<button>Approve</button><button class="soft">Decline</button>':'<button class="soft">Reset example</button>';
};
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],counts=[4920,7020,5351,8250,6360,3040,1990];
const volume=i=>$('#volume').textContent=i===-1?format(counts.reduce((a,b)=>a+b))+' total':days[i]+' / '+format(counts[i]);
volume(-1);
days.forEach((day,i)=>{
  const bar=document.createElement('button');
  bar.innerHTML='<b style="--h:'+counts[i]/112+'%;--delay:'+i*.085+'s"></b>'+day;
  bar.setAttribute('aria-label',day+' '+format(counts[i])+' runs');
  bar.onpointerenter=bar.onfocus=bar.onclick=()=>volume(i);
  bar.onblur=bar.onpointerleave=()=>volume(-1);
  $('#columns').append(bar);
});
$('#histogram').innerHTML=[99,93,90,86,77,66,60,45,34,29,20,12,9,7].map((h,i)=>'<b style="height:'+h+'%;--delay:'+i*.07+'s"></b>').join('');
all('#regions button').forEach(b=>b.onclick=()=>{
  all('#regions button').forEach(el=>el.setAttribute('aria-pressed',el===b));
  $('#note').textContent='Demo region: '+b.firstChild.textContent+'. No real transactions.';
});
const plans=[['Starter',29,3000,7],['Team',89,30000,30],['Scale',249,200000,90]];
$('.plans').innerHTML=plans.map(([name,cost,runs,history])=>
  '<article><small>'+name+'</small><h3>$'+cost+'<small>/ month</small></h3><p>✓ &nbsp; '+format(runs)+' runs a month</p><p>✓ &nbsp; Unlimited teammates</p><p>✓ &nbsp; '+history+' days of history</p><button class="soft" data-open>Try '+name+' ↗</button></article>').join('');
const slider=$('#amount');
function estimate(){
  const v=Number(slider.value);
  const n=v<=90?3000+300*v:Math.round((30000+170000*(v-90)/110)/100)*100;
  slider.style.setProperty('--fill',v/2+'%');
  slider.setAttribute('aria-valuetext',format(n)+' runs');
  $('output').textContent=format(n)+' runs';
  const index=plans.findIndex(p=>p[2]>=n);
  const [name,cost]=plans[index];
  $('#recommend').textContent=name;
  $('#cost').innerHTML='$'+cost+'<small>/mo</small>';
  all('.plans article').forEach((a,i)=>a.classList.toggle('selected',index===i));
}
slider.oninput=estimate;estimate();

// All examples run locally. Only the validated numeric input enters the log.
const dialog=$('dialog'),select=$('#example'),input=$('#value'),form=$('form');
const examples=[
  ['Refund amount ($)',6450,5000,'Send larger refunds to finance. Log smaller ones automatically.','Refund created in Stripe','Ask finance in Slack','Log refund in Postgres','refund review'],
  ['Company size (employees)',250,100,'Send larger accounts to sales. Add smaller teams to onboarding.','New lead received','Assign a sales rep','Send onboarding guide','lead routing'],
  ['Expense amount ($)',420,500,'Ask a manager about larger expenses. File smaller ones directly.','Expense submitted','Ask manager for approval','File receipt automatically','expense review']
];
select.innerHTML=$('#task').innerHTML;
function changeExample(){
  const [label,defaultValue,limit,explanation]=examples[select.selectedIndex];
  input.value=defaultValue;$('#valueLabel').textContent=label;
  $('#rule').textContent='Threshold '+(select.selectedIndex===1?'':'$')+format(limit)+'. '+explanation;
}
let timers=[];
function configure(index){
  timers.forEach(clearTimeout);timers=[];
  form.hidden=false;$('#results').hidden=true;$('#dialogTitle').innerHTML='Try a <em>workflow.</em>';
  select.selectedIndex=index;changeExample();
}
function execute(){
  const idx=select.selectedIndex;
  const [,,limit,,first,yes,no,name]=examples[idx],n=input.valueAsNumber;
  const money=idx===1?'':'$';
  form.hidden=true;$('#results').hidden=false;
  $('#dialogTitle').textContent=select.value;
  $('ol').replaceChildren();$('#again').disabled=true;
  const steps=[first+' · '+money+format(n),'Above '+money+format(limit)+'? '+(n>limit?'Yes':'No'),n>limit?yes:no];
  steps.forEach((s,i)=>timers.push(setTimeout(()=>{
    const li=document.createElement('li');
    li.textContent='0'+(i+1)+'  /  '+s;
    $('ol').append(li);
    if(i===2){$('#again').disabled=false;record(name,129)}
  },paused?0:i*1300)));
}
select.onchange=changeExample;
form.onsubmit=e=>{e.preventDefault();execute()};
all('[data-open]').forEach(btn=>btn.onclick=()=>{
  configure(btn.closest('footer')?$('#task').selectedIndex:0);
  if(btn.closest('.plans')){slider.value=[0,90,200][all('.plans button').indexOf(btn)];estimate()}
  dialog.showModal();
});
$('#watch').onclick=()=>{configure(0);dialog.showModal();execute()};
$('#again').onclick=()=>{configure(select.selectedIndex);input.focus()};
$('.close').onclick=()=>dialog.close();
dialog.onclose=()=>timers.forEach(clearTimeout);
dialog.onclick=e=>{if(e.target===dialog&&!dialog.matches(':hover'))dialog.close()};

function count(el){
  const start=performance.now(),total=+el.dataset.total;
  function tick(now){
    const k=paused?1:clamp((now-start)/1500);
    el.textContent=format(Math.round(total*(1-(1-k)**3)))+(el.dataset.unit||'');
    if(k<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    entry.target.classList.add('in');
    entry.target.querySelectorAll('[data-total]').forEach(count);
    observer.unobserve(entry.target);
  }
},{rootMargin:'0px 0px -6% 0px'});
all('.reveal').forEach(el=>observer.observe(el));
document.body.classList.add('js');
setMotion(paused);
