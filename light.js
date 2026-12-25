// Thin strands and soft, wide strips share one static mesh. Only the camera,
// clock and pointer change per frame. Canvas 2D is used when WebGL is absent.
(() => {
  const front = document.querySelector('#ribbon');
  const back = document.querySelector('#glow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = front.getContext('webgl', {alpha:false, antialias:false, depth:false});
  let w, h, draw, frame, previous, paused = reduced.matches;
  let time = 0, x = 0, y = 0, targetX = 0, targetY = 0, position = scrollY;
  const vertex = `
    attribute vec4 strand; // vertical position, side, strand index, layer
    uniform vec2 size, pointer;
    uniform float clock, scroll, mobile;
    varying lowp vec3 tint;
    varying mediump float edge;
    void main() {
      float id = strand.z;
      float layer = strand.w;
      float t = clock;
      float v = strand.x;
      edge = strand.y;
      if (layer > 2.5) {
        float r = fract(id * .61803);
        vec2 p = fract(vec2(v + t*.004*r, id*.754877 - t*.009*r - scroll*.046*r));
        gl_Position = vec4(2.*p.x-1., 1.-2.*p.y, 0., 1.);
        gl_PointSize = (1.3 + 3.2*r*r + 6.*step(.942,r)) * size.x / 1300. + 1.;
        tint = vec3(.83,1.,.63) * (.13+.42*r) * (.64+.36*sin(t+id));
        return;
      }
      float depth = smoothstep(0.,1.45,scroll);
      float center = .498+.222*mobile + depth*(.276*sin(scroll*1.65+1.)-.11);
      float a = v+scroll*.41-.595-.115*sin(t*.69+.75)-pointer.y*.14;
      float angle = a*3.2+.18*sin(a*6.+t*.78)+.08*sin(t*.81);
      float fan = pow(sin(angle)*sin(angle)+.001,.37);
      float cx = center+(.33-depth*.082)*(1.-cos(angle))+
                 .034*sin(a*9.-t*.88)+.047*sin(t*.64)+pointer.x*.08;
      float spread = (.016+fan*.285)*min(size.x,1370.)*(1.+mobile*.25);
      float group = mod(id,6.);
      float u = id/90.-.5;
      float blue = 1.-step(.1,abs(group-3.));
      float phase = t*(.43+.08*group)+group*.72;
      float wave = .39*sin(angle*1.45+phase)+.13*sin(angle*3.2-phase+u*2.);
      float sx = cx*size.x+spread*(u*(.53-blue*.34)+wave+.05*sin(t+angle*2.+id*48.3));
      float sy = v*size.y+spread*.12*cos(phase+angle*2.+u*2.4);
      float gleam = .5+.5*sin(phase*2.+id*4.67);
      float pulse = pow(.5+.5*cos(v*5.-t*2.2+group*1.14+scroll*2.),16.);
      float focus = pow(1.-fan,4.);
      float thickness = .92+.72*gleam;
      float power = .095+.216*gleam+.29*pulse;
      if(layer > .5){
        thickness=12.+10.*gleam;
        power=(.06+.064*gleam+.085*pulse+blue*.065)*(1.-focus*.52);
      }
      if(layer > 1.5){
        thickness=180.+95.*sin(phase+angle)*.5+focus*96.;
        power=.048+.055*focus+.018*pulse;
      }
      thickness *= mix(1.,.63,mobile);
      // Offset across the ribbon's local normal to keep the glow round at the bends.
      float slope = (1.04-.25*depth)*sin(angle)*size.x/size.y;
      vec2 normal = normalize(vec2(1.,-slope));
      vec2 coord = (vec2(sx,sy)+normal*edge*thickness)/size;
      gl_Position = vec4(coord.x*2.-1.,1.-coord.y*2.,0.,1.);
      vec3 lime = mix(vec3(.64,.98,.055),vec3(.93,1.,.48),gleam);
      tint = mix(lime,vec3(.21,.72,1.),blue)*power;
    }`;
  function program(fragment) {
    const result = gl.createProgram();
    for(const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(result,shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(result,0,'strand');
    gl.linkProgram(result);
    if(!gl.getProgramParameter(result,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(result));
    gl.useProgram(result);
    const uniforms={};
    for(const name of ['size','clock','pointer','scroll','mobile'])uniforms[name]=gl.getUniformLocation(result,name);
    return {result,uniforms};
  }
  function gpu(){
    const light=program(`precision mediump float;
      varying lowp vec3 tint;
      varying mediump float edge;
      void main(){float k=1.-abs(edge);gl_FragColor=vec4(tint*k*k,1.);}`);
    const dust=program(`precision mediump float;
      varying lowp vec3 tint;
      void main(){vec2 p=gl_PointCoord*2.-1.;float k=max(0.,1.-dot(p,p));
      gl_FragColor=vec4(tint*k*k,1.);}`);
    const vertices=[],indices=[];
    for(let layer=0;layer<3;layer++){
      const count=[90,33,12][layer], steps=[128,90,60][layer];
      for(let i=0;i<count;i++){
        const id=(i*7)%90;
        for(let j=0;j<=steps;j++){
          const base=vertices.length/4;
          const v=j/steps*1.48-.24;
          vertices.push(v,-1,id,layer,v,1,id,layer);
          if(j<steps)indices.push(base,base+1,base+2,base+2,base+1,base+3);
        }
      }
    }
    const dustStart=vertices.length/4;
    for(let i=0;i<190;i++)vertices.push(Math.random(),0,i,3);
    function buffer(target,data){
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
    gl.clearColor(.022,.026,.036,1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    function bind({result,uniforms:u}){
      gl.useProgram(result);
      gl.uniform1f(u.clock,time);
      gl.uniform1f(u.scroll,position/h);
      gl.uniform2f(u.size,w,h);
      gl.uniform2f(u.pointer,x,y);
      gl.uniform1f(u.mobile,w<800?1:0);
    }
    return ()=>{
      gl.viewport(0,0,front.width,front.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      bind(light);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      bind(dust);
      gl.drawArrays(gl.POINTS,dustStart,190);
    };
  }
  function canvas2d(){
    front.hidden=true;
    const c=back.getContext('2d');
    const colors=['#deff43','#b4e941','#9befff','#e2ffa8','#d2ff39'];
    const stars=Array.from({length:110},()=>[Math.random(),Math.random()]);
    const {sin,cos}=Math;
    return ()=>{
      const scroll=position/h, center=w<800 ? .72 : .5;
      c.setTransform(back.width/w,0,0,back.height/h,0,0);
      c.clearRect(0,0,w,h);
      c.globalCompositeOperation='lighter';
      const profile=[];
      for(let j=0;j<72;j++){
        const v=j/60-.1;
        const angle=(v+scroll*.41-.59-.115*sin(time*.62)-y*.12)*3.2;
        const turn=center+Math.min(scroll,1)*(.27*sin(1.65*scroll+1)-.1);
        profile.push([w*(turn+.3*(1-cos(angle))+.06*sin(time*.62)+x*.08),v*h,angle]);
      }
      for(let i=0;i<38;i++){
        const phase=time*(.45+.07*(i%5))+i%5;
        c.beginPath();
        for(const [cx,cy,a] of profile){
          const width=(.038+.29*Math.abs(sin(a)))*Math.min(w,1250);
          c.lineTo(cx+width*(.43*sin(phase+a*1.6)+i/70-.26),cy+width*.12*cos(phase+a));
        }
        c.strokeStyle=colors[i%5];c.globalAlpha=.29;c.lineWidth=1.6;c.stroke();
        c.globalAlpha=.045;c.lineWidth=22;c.stroke();
        if(i%3===0){c.globalAlpha=.025;c.lineWidth=95;c.stroke()}
      }
      c.globalAlpha=.5;c.fillStyle='#f5ffc9';
      for(const [u,v] of stars)c.fillRect(u*w,((v-time*.006)%1+1)%1*h,1.5,1.5);
    };
  }
  function resize(){
    w=innerWidth;h=innerHeight;
    // Bound the fill cost on Retina and ultrawide screens.
    const scale=Math.min(devicePixelRatio,1.6,Math.sqrt(2500000/(w*h)));
    const canvas=front.hidden?back:front;
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    draw();
  }
  function animate(now){
    const dt=previous===undefined?0:Math.min(50,now-previous);
    previous=now;
    const ease=1-Math.exp(-dt/162);
    time+=dt*.00072;
    x+=(targetX-x)*ease;y+=(targetY-y)*ease;
    position+=(Math.max(0,scrollY)-position)*(1-Math.exp(-dt/102));
    draw();
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    previous=undefined;
    if(!paused&&!document.hidden)frame=requestAnimationFrame(animate);
    else if(!document.hidden)draw();
  }
  function init(){
    front.hidden=false;
    try{draw=gl&&!gl.isContextLost()?gpu():canvas2d()}
    catch(error){console.warn('Using Canvas 2D',error);draw=canvas2d()}
    back.hidden=!front.hidden;
    resize();sync();
  }
  front.addEventListener('webglcontextlost',e=>{e.preventDefault();init()});
  front.addEventListener('webglcontextrestored',init);
  addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){targetX=e.clientX/w-.5;targetY=e.clientY/h-.5}
  },{passive:true});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('motionchange',e=>{paused=e.detail;sync()});
  document.addEventListener('replay',()=>{position=0;time=0});
  init();
})();
