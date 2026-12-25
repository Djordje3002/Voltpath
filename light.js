// The two canvases share a curve. A low-resolution pass supplies bloom,
// and the front pass draws individual strands and drifting particles.
(() => {
  const front = document.querySelector('#ribbon'), back = document.querySelector('#glow');
  const ctx = front.getContext('2d'), haze = back.getContext('2d');
  const tau = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
  const colors = ['213,255,47', '189,245,79', '220,255,108', '63,188,255', '199,255,61', '238,255,155'];
  let w,h,dpr,t=0, targetX=0,targetY=0,px=0,py=0,lag=scrollY,previous=0,frameId;
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = Array.from({length:190},()=>[Math.random(),Math.random(),Math.random()]);
  function resize(){
    w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio,1.6);
    for(const [canvas,s] of [[front,dpr],[back,.24]]){
      canvas.width=w*s;canvas.height=h*s;
      canvas.getContext('2d').setTransform(s,0,0,s,0,0);
    }
    draw();
  }
  function draw(){
    const mobile=w<800, scale=Math.min(w/1350,h/820), y=lag/h;
    const depth=Math.min(1,y*.85);
    const center=(mobile ? .73 : .5) + depth*(.28*sin(2.4*y+1)-.09);
    const spread=(mobile ? .51 : .49)-depth*.13;
    const bend=.59+.115*sin(t*.69+.75)+py*.12;
    const m=mobile?54:90, samples=[];
    // Each soft turn narrows to a bright point, then fans back out.
    for(let j=0;j<=m;j++){
      let v=j/m*1.32-.16, a=v+y*.78-bend;
      let angle=a*3.2 + .18*sin(a*6+t*.78)+.08*sin(t*.81);
      let fan=Math.pow(Math.abs(sin(angle)),.73);
      let x=w*(center+spread*(1-cos(angle))*.66+.034*sin(a*9-t*.88)+.052*sin(t*.64)+px*.061);
      let width=(.035+fan*.29)*Math.min(w,1300)*(mobile?1.3:1);
      samples.push({x,v:v*h,width,angle,fan});
    }
    const stroke=(c,color,alpha,line)=>{c.strokeStyle='rgba('+color+','+alpha+')';c.lineWidth=line;c.stroke()};
    for(const c of [ctx,haze]){
      c.clearRect(0,0,w,h);
      c.globalCompositeOperation='lighter';
      c.lineJoin='round';
    }
    const count=mobile?60:102;
    for(let i=0;i<count;i++){
      const group=i%6,u=i/count-.5,phase=t*(.43+.08*group)+group*.72;
      const color=colors[group], blue=group===3;
      ctx.beginPath();haze.beginPath();
      for(let j=0;j<=m;j++){
        const {x,v,width,angle,fan}=samples[j];
        let wave=.39*sin(angle*1.45+phase)+.13*sin(angle*3.2-phase+u*2);
        let sx=x+width*(u*(blue ? .21 : .53)+wave+.048*sin(t+angle*2+i*48.3));
        let sy=v+width*.17*cos(phase+angle*2+u*2.4);
        ctx.lineTo(sx,sy);haze.lineTo(sx,sy);
      }
      const gleam=.5+.5*sin(phase*2+i*4.67);
      const weight=(.65+gleam)*Math.max(.7,scale);
      stroke(ctx,color,.085+.23*gleam,weight*.84);
      if(i%4===0||blue)stroke(ctx,color,.059,weight*4);
      if(i%3!==0||blue)stroke(haze,color,blue ? .081 : .048,weight*14);
      if(i%4===0)stroke(haze,color,.022,weight*75);
      if(i%9===0)stroke(haze,color,.014,weight*215);
    }
    for(let j=0;j<m;j+=5){
      const {x,v,fan}=samples[j];
      const r=Math.max(95,320*scale);
      let g=haze.createRadialGradient(x,v,0,x,v,r);
      g.addColorStop(0,'rgba(206,255,65,'+(.045+.28*(1-fan)**5)+')');
      g.addColorStop(1,'rgba(136,207,16,0)');
      haze.fillStyle=g;haze.fillRect(x-r,v-r,2*r,2*r);
    }
    dots.forEach(([a,b,r],i)=>{
      let x=((a+t*.007*r)%1)*w, v=((10+b-t*.014*r-y*.09*r)%1+1)%1*h;
      const q=(.58+.42*sin(i+t*1.3))*r;
      ctx.beginPath();ctx.arc(x,v,r*r*(i%9?1.6:4)+.25,0,tau);
      ctx.fillStyle='rgba(227,255,154,'+q*(i%9?.65:.28)+')';ctx.fill();
    });
  }
  function animate(now){
    const dt=Math.min(65,now-previous);
    if(dt>=30){
      previous=now;t+=dt*.001;
      const ease=1-Math.exp(-dt*.006);
      px+=(targetX-px)*ease;py+=(targetY-py)*ease;
      lag+=(scrollY-lag)*ease;draw();
    }
    if(!paused&&!document.hidden)frameId=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frameId);
    if(!paused&&!document.hidden)frameId=requestAnimationFrame(animate);
    else draw();
  }
  addEventListener('pointermove',e=>{targetX=e.clientX/w-.5;targetY=e.clientY/h-.5},{passive:true});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('motionchange',e=>{paused=e.detail;sync()});
  resize();sync();
})();
