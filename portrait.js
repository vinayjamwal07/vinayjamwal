/* VJ / 3D studio. Local mesh generation, analytic lighting and a curved LED face. */
const canvas = document.querySelector('#portrait')
const GL = canvas.getContext('webgl2',{alpha:true, antialias:true, premultipliedAlpha:false})
const PI = Math.PI, tau=2*PI, cos=Math.cos,sin=Math.sin
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]),times=(a,y)=>a.map(x=>x*y)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>times(a,1/(Math.hypot(...a)||1))
const sp=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x)<1e-10?0:Math.abs(x),e)
function rot(p,r){
 let [x,y,z]=p,[a=0,b=0,c=0]=r
 ;[y,z]=[cos(a)*y-sin(a)*z,sin(a)*y+cos(a)*z]
 ;[x,z]=[cos(b)*x+sin(b)*z,cos(b)*z-sin(b)*x]
 return [cos(c)*x-sin(c)*y,sin(c)*x+cos(c)*y,z]
}
function transform(r,t){
 let axes=[[1,0,0],[0,1,0],[0,0,1]].flatMap(p=>[...rot(p,r),0])
 return new Float32Array([...axes,...t,1])
}
const white=[.85,.9,.9,0],ice=[.52,.61,.63,0], steel=[.31,.39,.43,1],ink=[.046,.063,.082,1],
 black=[.018,.028,.039,1], rubber=[.042,.056,.07,2], visor=[.023,.044,.066,3],mint=[.18,1,.84,4],
 cyan=[.025,.56,.47,5], coat=[.106,.15,.178,6],fabric=[.062,.093,.118,6],seam=[.165,.214,.24,6], aluminium=[.72,.78,.81,1]
const head={v:[],idx:[]}, body={v:[],idx:[]},pass={v:[],idx:[]}
let mesh=head
function patch(fn, uN,vN,color,normal){
 let start=mesh.v.length/10
 for(let i=0;i<=uN;i++) for(let j=0;j<=vN;j++){
  let u=i/uN,v=j/vN,d=.0002,pos=fn(u,v)
  let n=normal?normal(u,v):unit(cross(sub(fn(u+d,v),fn(u-d,v)),sub(fn(u,v+d),fn(u,v-d))))
  mesh.v.push(...pos,...n,...color)
  if(i<uN&&j<vN){
   let a=start+i*(vN+1)+j,b=a+vN+1
   mesh.idx.push(a,b,b+1,a,b+1,a+1)
  }
 }
}
function part(center,size,col,k=1,l=k,rotation=[],q=28){
 let fn=(u,v,a,b)=>[sp(cos((v-.5)*PI),a)*sp(sin(u*tau),b),sp(sin((v-.5)*PI),a),sp(cos((v-.5)*PI),a)*sp(cos(u*tau),b)]
 patch((u,v)=>add(center,rot(fn(u,v,k,l).map((f,i)=>f*size[i]),rotation)),q,q/2,col,
  (u,v)=>unit(rot(fn(u,v,2-k,2-l).map((f,i)=>f/size[i]),rotation)))
}
function tube(points,rad,col,sections=26,sides=12){
 function center(t){
  let h=t*(points.length-1),i=Math.max(0,Math.min(points.length-2,Math.floor(h))),a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)]
  h-=i
  return b.map((x,k)=>x+.5*h*(c[k]-a[k]+h*(2*a[k]-5*x+4*c[k]-d[k]+h*(3*x-3*c[k]+d[k]-a[k]))))
 }
 function radial(u,v){
  let t=unit(sub(center(u+.001),center(u-.001))),n=unit(cross(t,[0,0,1])),b=cross(t,n)
  return add(times(n,cos(v*tau)),times(b,sin(v*tau)))
 }
 patch((u,v)=>add(center(u),times(radial(u,v),rad)),sections,sides,col,radial)
}
function build(){
 let box=(x,y,z,w,h,d,col,rot=[],q=16)=>part([x,y,z],[w,h,d],col,.23,.23,rot,q)
 let disc=(x,y,z,r,h,col,a=0,k=.19,q=44)=>part([x,y,z],[r,h,r],col,k,1,[0,0,a],q)
 // Ceramic shell and the visor gasket
 part([0,.04,-.16],[1.685,1.34,1.21],ice,.66,.66,[],72)
 part([0,.06,-.11],[1.71,1.35,1.21],rubber,.63,.65,[],80)
 part([0,.048,.025],[1.73,1.365,1.225],white,.63,.63,[],112)
 part([0,.018,.523],[1.642,1.16,.84],steel,.65,.66,[],88)
 part([0,.017,.55],[1.625,1.129,.837],black,.65,.66,[],88)
 part([0,.027,.588],[1.576,1.065,.855],visor,.65,.66,[],112)
 // Nested ear cups and machined retainers
 for(const s of [-1,1]){
  const axis=PI/2
  let ear=(x,r,h,c,k)=>disc(s*x,-.056,-.01,r,h,c,axis,k,64)
  ear(1.63,.737,.182,rubber,.43)
  ear(1.765,.67,.132,steel)
  ear(1.815,.638,.124,black)
  ear(1.89,.596,.076,mint)
  ear(1.96,.563,.103,white,.31)
  ear(2.049,.418,.019,ice)
  ear(2.059,.389,.022,white)
  ear(2.083,.259,.015,ink)
  ear(2.096,.223,.014,steel)
  ear(2.103,.20,.015,rubber)
  // keyhole engraved in the ear hub
  disc(s*2.121,-.018,-.01,.056,.006,mint,axis,.28,24)
  box(s*2.12,-.102,-.01,.006,.057,.022,mint)
  for(let i=0;i<6;i++){
   let a=i*PI/3
   disc(s*2.04,.479*cos(a)-.056,.479*sin(a)-.01,.032,.012,rubber,axis,.24,20)
  }
  for(let i=0;i<4;i++)box(s*(.34+i*.09),-1.194,.766,.021,.018,.061,rubber,[.54,0,0])
 }
 // offset radio stalk
 tube([[1.76,.285,-.28],[1.81,.77,-.38],[1.866,1.34,-.481]],.051,ink)
 tube([[1.76,.285,-.28],[1.79,.62,-.34],[1.805,.78,-.38]],.088,steel)
 part([1.866,1.35,-.481],[.092,.17,.092],black,.6,1,[0,0,-.1])
 part([1.873,1.45,-.481],[.078,.114,.078],mint,.55,1,[0,0,-.1])
 mesh=body
 disc(0,-1.64,0,.683,.53,ink)
 for(let j=0;j<5;j++)disc(0,-1.38-j*.115,0,.714,.034,j===2?cyan:steel)
 // Shoulder silhouette and jacket
 part([0,-3.757,-.104],[1.879,1.872,1.014],fabric,.81,.69,[],68)
 for(let s of [-1,1]){
  part([s*1.64,-3.79,-.15],[.746,1.67,.817],coat,.8,.77,[.02,0,s*.32],56)
  part([s*1.48,-2.882,.011],[.651,.851,.774],fabric,.85,.74,[0,0,s*.44],56)
  tube([[s*1.1,-2.08,.25],[s*1.5,-2.27,.664],[s*1.775,-2.578,.72],[s*1.95,-3.02,.65]],.025,seam)
  // raised collar, front binding and drop seams
  part([s*.732,-2.094,.235],[.875,.512,.752],coat,.88,.92,[.065,0,s*.33],64)
  tube([[s*1.49,-1.921,.22],[s*1.36,-1.92,.686],[s*.93,-1.965,.963],[s*.45,-2.152,1.02],[s*.032,-2.647,.946]],.064,fabric,42,16)
  tube([[s*1.456,-1.943,.238],[s*1.35,-1.98,.69],[s*.93,-2.023,.983],[s*.45,-2.21,1.034],[s*.038,-2.71,.97]],.012,seam,42,10)
  tube([[s*.04,-2.65,.905],[s*.06,-2.87,.89],[s*.06,-3.55,.92],[s*.06,-4.8,.891]],.035,ink)
  for(let j=0;j<19;j++)box(s*.025,-2.76-.071*j,.922,.022,.012,.024,steel)
  // teal woven lanyard
  let strap=[[s*1.126,-1.886,.31],[s*1.164,-2.05,.903],[s*1.027,-2.256,1.047],[s*.763,-2.68,1.058],[s*.14,-3.43,1.124]]
  tube(strap,.099,cyan,48,14)
  tube(strap.map(([x,y,z])=>[x+s*.06,y,z+.077]),.009,[.05,.26,.25,5],48,8)
  for(let i=0;i<3;i++)box(s*(.9-.06*i),-2.47-.087*i,1.155,.061,.019,.007,white,[0,0,-s*.588])
 }
 box(0,-2.714,1.01,.08,.134,.045,aluminium)
 box(0,-2.735,1.059,.039,.045,.012,ink)
 // staff pass
 mesh=pass
 box(0,-3.49,1.12,.181,.176,.052,black)
 box(0,-3.623,1.127,.236,.12,.04,aluminium)
 box(0,-3.645,1.14,.135,.06,.037,rubber)
 box(0,-4.231,1.136,.79,.527,.053,ink,[],36)
 box(0,-4.24,1.19,.74,.47,.017,white,[],32)
 box(0,-3.822,1.216,.71,.029,.007,cyan)
 box(0,-3.779,1.232,.198,.075,.026,steel)
 box(-.396,-4.23,1.214,.237,.296,.013,cyan)
 part([-.396,-4.139,1.226],[.102,.102,.015],white)
 part([-.396,-4.385,1.228],[.175,.097,.01],white)
 for(let j=0;j<3;j++)box(.27-(j%2)*.067,-4.07-.107*j,1.224,.306-(j%2)*.067,.026,.006,j===0?ink:steel)
 for(let j=0;j<27;j++)box(-.046+j*.024,-4.487,1.219,.004+Math.cos(3*j)*.003,.059,.01,ink)
}
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 finish;
uniform mat4 rot;
uniform vec4 lens;
uniform float aspect;
out vec3 n;
out vec3 world;
out vec3 local;
out vec4 surface;
void main(){
 local=position; world=(rot*vec4(position,1)).xyz;
 n=mat3(rot)*normal;surface=finish;
 float w=9.0-world.z;
 gl_Position=vec4((world.xy-vec2(0.,lens.y))*lens.z*9.*vec2(1./aspect,1.)+vec2(lens.x,lens.w)*w, w*1.025-1.0, w);
}`
const fragment=`#version 300 es
precision highp float;
in vec4 surface;
in vec3 local;
in vec3 world;
in vec3 n;
uniform vec4 lens;
uniform vec3 eyes;
uniform float groupID;
out vec4 frag;
float sat(float a){return clamp(a,0.,1.);}
float grid(vec2 uv){
 return fract(52.982*fract(dot(uv,vec2(.06711,.00584))))-.5;
}
float gleam(vec3 r,vec3 a,float d){return pow(sat(dot(r,normalize(a))),d);}
void main(){
 vec3 N=normalize(n), V=normalize(vec3(0.,lens.y,9.)-world), R=reflect(-V,N);
 float fres=pow(1.-sat(dot(V,N)),3.);
 vec3 col=surface.rgb;
 vec3 key=normalize(vec3(-.59,.93,.65)),rim=normalize(vec3(.9,.44,-.39)),left=normalize(vec3(-.9,.5,-.44));
 vec3 sea=vec3(.27,1.,.87),blue=vec3(.38,.64,.85),sun=vec3(1.,.955,.85);
 int mat=int(surface.w+.5);
 float noise=grid(gl_FragCoord.xy);
 float ao=1.;
 if(groupID>0.5){
  ao*=.39+.61*smoothstep(1.26,2.7,length(world*vec3(1.,.96,1.)));
  if(groupID<1.5)ao*=.33+.67*smoothstep(.93,1.22,max(abs(local.x),length(vec2(local.x,local.y+1.69))*.85)+.4*local.z);
 }else {
  ao*=.57+.43*smoothstep(.95,1.64,abs(local.x)+local.z*.5+.5*local.y);
  ao*=1.-.5*(1.-smoothstep(.68,.93,length(local.yz)))*smoothstep(1.4,1.64,abs(local.x))*(1.-smoothstep(1.63,1.84,abs(local.x)));
 }
 vec3 diffuse=vec3(.196,.232,.27)+sun*max(.0,(dot(N,key)+.22)/1.22)*.93+sea*sat(dot(N,rim))*.6+blue*sat(dot(N,left))*.64;
 vec3 c=col*diffuse;
 float gloss=mat==1?1.:mat==0?.46:mat==2?.11:.06;
 c+=gloss*(sun*(.16*gleam(R,key,12.)+.32*gleam(R,key,98.))+blue*.76*gleam(R,left,24.)+sea*gleam(R,rim,28.));
 c+=gloss*(.32*smoothstep(.56,.65,R.y)*(1.-smoothstep(.64,.85,R.y))*sat(-R.x+.15)+.18*blue*pow(max(N.y,0.),4.));
 float edge=pow(sat(dot(N,rim)),3.);
 c+=sea*edge*.48+blue*pow(sat(dot(N,left)),4.)*.43;
 c+=fres*(blue*.4+sea*.36*sat(N.x));
 if(mat==6||mat==5){
  c+=pow(sat(dot(N,key)),3.)*.08+sea*.16*sat(dot(N,rim));
  c*=.96+noise*.24+.048*sin(local.x*645.)*sin(local.y*650.);
 }
 c*=ao;
 if(mat==3){
  // A pair of luminous pixel eyes lit behind one smoked curved visor.
  vec2 f=local.xy-vec2(eyes.x,eyes.y);
  f.x=abs(f.x)-.55;
  
  vec2 s=vec2(f.x,f.y-.012);
  s.y*=1./max(.105,eyes.z);
  float d=length(vec2(s.x,max(abs(s.y)-.147,0.)))-.117;
  float glow=length(vec2(f.x,max(abs(f.y)-.151*eyes.z,0.)));
  vec3 b=vec3(.009,.025,.044)+vec3(.018,.045,.052)*sat(-local.y+.18);
  b+=vec3(.04,.14,.16)*exp(-3.7*length(local.xy-vec2(0.,-.55)));
  b+=vec3(.02,.94,.8)*exp(-7.5*glow)*.54+sea*.18*exp(-3.2*glow);
  float leds=.94+.06*sin(290.*local.y)*sin(290.*local.x);
  b+=leds*mix(vec3(.09,.9,.76),vec3(.67,1.,.98),smoothstep(-.01,.043,-d))*(1.-smoothstep(-.004,.005,d));
  float panel=smoothstep(.37,.43,R.y)*(1.-smoothstep(.73,.95,R.y))*smoothstep(-.12,.75,-R.x);
  b+=vec3(.45,.56,.7)*panel*.30 + vec3(.15,.23,.35)*smoothstep(.23,.99,R.y)*.70;
  b+=.53*blue*gleam(R,vec3(-.78,.83,.1),22.)+.18*sea*gleam(R,rim,27.);
  b+=.3*blue*gleam(R,vec3(-.88,.15,-.3),28.)+.34*sea*gleam(R,vec3(.77,.18,-.40),24.);
  b+=fres*.25*blue;
  c=b;
 }
 if(mat==4)c=vec3(.31,1.,.84)+.22*vec3(1.)*sat(dot(V,N));
 c+=noise*.018;
 frag=vec4(c,1.);
}`


function studio(gl){
 function shader(type,src){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  return sh
 }
 let program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const un=k=>gl.getUniformLocation(program,k), loc=['rot','lens','aspect','eyes','groupID'].map(un)
 if(!body.v.length)build()
 const models=[head,body,pass].map(({v,idx})=>{
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW)
  ;[3,3,4].forEach((n,i)=>{
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,i*12)
  })
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW)
  return {vao,count:idx.length}
 })
 return (state,time,x,y,blink)=>{
  const [cx,cy,scale,turn,tilt,pitch,base]=state
  const aspect=canvas.width/canvas.height
  const angle=turn+x*.095+sin(time*.72)*.029
  let br=sin(time*1.45)*.017
  const m=[
   transform([pitch-y*.074+br,angle,tilt+cos(time*.91)*.016],[0,br,0]),
   transform([0,base,0],[0,br*.45,0]),
   transform([0,base,.018],[ -.066,br*.45,0])]
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(loc[1],cx*2-1,cy,scale,0)
  gl.uniform1f(loc[2],aspect)
  gl.uniform3f(loc[3],x*.134,y*.087,blink)
  models.forEach(({vao,count},i)=>{
   gl.uniform1f(loc[4],i);gl.uniformMatrix4fv(loc[0],false,m[i]);gl.bindVertexArray(vao)
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
  })
 }
}
const root=document.documentElement, pages=[...document.querySelectorAll('main > section')]
const navLinks=[...document.querySelectorAll('nav a,header a.touch')]
const toggle=document.getElementById('motion')
const media=matchMedia('(prefers-reduced-motion: reduce)')
let paused=media.matches, current=0, target=0, posX=0,posY=0,X=0,Y=0, tm=0, last=0,draw, active=-1, frame, mobile, compact, lastState=''
const stops=[
 [.733,-.555,.365,-.45,-.102,.026,-.22],
 [.235,-1.52,.257,.49,.08,.05,.24],
 [.747,-.42,.369,-.60,.025,-.055,-.42],
 [.224,-1.15,.295,.52,-.108,.063,.29],
 [.734,-.412,.34,-.305,.135,.029,-.185]
]
const mix=(a,b,x)=>a+(b-a)*x
const smooth=a=>a*a*(3-2*a)
function play(){
 if(frame||document.hidden)return
 frame=requestAnimationFrame(paint)
}
function resize(){
 mobile=matchMedia('(max-width: 800px)').matches
 compact=innerWidth/innerHeight<1.36
 let dpr=Math.min(devicePixelRatio||1,1.85,2000/innerWidth)
 const w=Math.round(canvas.clientWidth*dpr), h=Math.round(canvas.clientHeight*dpr)
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;GL?.viewport(0,0,w,h)}
 lastState=''; track()
}
function track(){
 let y=Math.max(0,window.scrollY), i=0
 while(i<pages.length-1&&y>=pages[i+1].offsetTop)i++
 let f=i===pages.length-1?0:Math.min(1,(y-pages[i].offsetTop)/(pages[i+1].offsetTop-pages[i].offsetTop))
 target=i+Math.max(0,f)
 const k=Math.min(Math.floor(target+.48),pages.length-1)
 if(active!==k){
  active=k
  navLinks.forEach((a,j)=>{if(k===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 const progress=y/Math.max(1,document.body.scrollHeight-innerHeight)
 root.style.setProperty('--progress',Math.min(1,progress))
 if(paused)current=target
 play()
}
function paint(now){
 frame=0
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(!paused){tm+=dt;current=mix(current,target,1-Math.exp(-dt*12));X=mix(X,posX,1-Math.exp(-dt*6));Y=mix(Y,posY,1-Math.exp(-dt*6))}
 else {current=target; X=Y=0}
 let a=paused?Math.round(target):current, i=Math.floor(a), f=a-i
 let t=smooth(Math.max(0,Math.min(1,(f-.08)/.84)))
 const state=stops[i].map((v,j)=>mix(v,stops[Math.min(stops.length-1,i+1)][j],t))
 if(!mobile){
  state[2]*=Math.min(1.017,(canvas.width/canvas.height)/1.74)
  if(compact)state[0]+=(state[0]>.5?.012:-.012)
  state[2]*=1-.18*sin(PI*t)
 }else{
  state[0]=.5;state[1]=-.414;state[2]=Math.min(.421,.391*canvas.width/canvas.height)
 }
 const b=(tm+1)%5.3
 const blink=paused?1:1-.95*Math.exp(-Math.pow((b-4.9)/.063,2))
 const style=[state[0].toFixed(3),mobile?1:1-.8*Math.pow(sin(t*PI),2)].join('-')
 if(style!==lastState){
  root.style.setProperty('--centre',(state[0]*100).toFixed(2)+'%')
  root.style.setProperty('--vis',mobile?1:1-.88*Math.pow(sin(t*PI),2))
  root.style.setProperty('--bias',state[0]>.5?'95%':'6%')
  lastState=style
 }
 if(draw)draw(state,tm,X,Y,blink)
 if(draw&&!paused&&(!mobile||scrollY<innerHeight)&&!document.querySelector('dialog[open]'))play()
}
function motion(){
 toggle.setAttribute('aria-pressed',String(paused))
 toggle.setAttribute('aria-label',paused?'Play motion':'Pause motion')
 toggle.title=toggle.getAttribute('aria-label')
 root.classList.toggle('still',paused)
 play()
}
toggle.addEventListener('click',()=>{paused=!paused;motion()})
media.addEventListener('change',e=>{paused=e.matches;motion()})
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return
 posX=Math.max(-1,Math.min(1,(e.clientX/innerWidth-stops[active<0?0:active][0])*2))
 posY=1-2*e.clientY/innerHeight
})
document.addEventListener('pointerleave',()=>{posX=posY=0})
document.addEventListener('visibilitychange',play)
addEventListener('resize',resize)
addEventListener('scroll',track,{passive:true})
function setup(){
 try{if(!GL)throw Error('No GPU');draw=studio(GL);root.classList.remove('no-gpu')}
 catch(e){root.classList.add('no-gpu'); console.warn(e.message)}
 resize();current=target;motion()
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;root.classList.add('no-gpu')})
canvas.addEventListener('webglcontextrestored',setup)
setup()

