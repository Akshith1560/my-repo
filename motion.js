const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const links=[...document.querySelectorAll('nav a')]
function update(){
 const end=document.documentElement.scrollHeight-innerHeight
 $('.progress').style.transform='scaleX('+scrollY/Math.max(1,end)+')'
 const timeline=$('ol').getBoundingClientRect()
 $('ol').style.setProperty('--fill',Math.max(0,Math.min(1,(innerHeight*.75-timeline.top)/timeline.height)))
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.4).pop()
 links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
update()
if(!reduced.matches){
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   e.target.classList.add('visible')
   observer.unobserve(e.target)
  }
 })
 document.querySelectorAll('.cards a,.list a,li,dl,#about h2,#skills h2,footer').forEach(el=>{
  el.classList.add('reveal')
  observer.observe(el)
 })
 let n=0
 const greeting=$('#greeting'),message=greeting.textContent
 const typing=setInterval(()=>{
  greeting.textContent=message.slice(0,n)+message.slice(n).replace(/./g,()=>String.fromCharCode(65+Math.random()*26))
  if(n++>=message.length)clearInterval(typing)
 },72)
}
const track=$('#track'),ctx=track.getContext('2d')
let tilt=0,aim=0,position=reduced.matches?0:-1,target=0,frame=0,last=0
const stops=[['Projects','work'],['Skills','skills'],['Journey','about'],['Contact','contact']]
const tau=Math.PI*2
// Orthographic projection of the miniature circuit. Heights are in world units.
function point(x,y,z=0){
 const angle=.61+tilt,c=Math.cos(angle),s=Math.sin(angle)
 return [300+c*x-s*y,227+.55*(s*x+c*y)-z*.835]
}
function face(points,color){
 ctx.beginPath()
 for(const p of points)ctx.lineTo(...p)
 ctx.closePath()
 ctx.fillStyle=color
 ctx.fill()
}
function box(x,y,z,w,d,h,colors,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*c-j*d*s)/2,y+(i*w*s+j*d*c)/2])
 const base=corners.map(p=>point(...p,z)),roof=corners.map(p=>point(...p,z+h))
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  if(base[i][0]>base[j][0])face([base[i],base[j],roof[j],roof[i]],colors[i%2+1])
 }
 face(roof,colors[0])
}
function circle(x,y,z,r,color){
 ctx.beginPath();ctx.ellipse(...point(x,y,z),r,r*.55,0,0,tau);ctx.fillStyle=color;ctx.fill()
}
function route(t){
 const a=t*tau/4+Math.PI/2
 return [151*Math.cos(a),151*Math.sin(a)]
}
const navy=['#344968','#142138','#21304e'],mint=['#a4ffe0','#20a697','#55d6bb'],white=['#faf9ed','#91b3bf','#cee5dc'],orange=['#ffbd69','#ed5537','#ff8651']
function tree(x,y,h){
 circle(x+4,y,0,15,'#17394366')
 box(x,y,0,5,5,13,navy)
 for(let k=0;k<2;k++){
  const r=16-k*4,z=8+k*h*.31
  const v=Array.from({length:6},(_,i)=>point(x+r*Math.cos(i*tau/6),y+r*Math.sin(i*tau/6),z))
  for(const i of [2,1,0])face([v[i],v[(i+1)%6],point(x,y,z+h*.68)],['#36bb95','#168979','#68dfae'][i])
 }
}
function tower(x,y,w,h){
 box(x,y,0,w,w,h,navy)
 for(let z=10;z<h-6;z+=13){
  box(x,y,z,w+1,w+1,3,z%3?mint:white)
 }
 box(x,y,h,w+3,w+3,5,white)
 box(x,y,h+5,w*.62,w*.62,6,navy)
}
function car(t){
 const [x,y]=route(t),a=t*tau/4+Math.PI
 circle(x,y,1,24,'#090f2088')
 function part(u,v,z,w,d,h,p){
  box(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),z,w,d,h,p,a)
 }
 part(0,0,4,48,24,10,orange)
 part(-2,0,14,27,21,10,navy)
 part(-2,0,24,26,22,3,orange)
 for(const k of [-1,1]){
  for(const i of [-1,1])part(15*i,12*k,0,10,5,10,['#28303a','#080e1c','#121827'])
  part(23,k*7,8,3,6,5,white)
 }
 part(-21,0,16,5,28,3,orange)
}
function render(){
 const size=track.width/600
 ctx.setTransform(size,0,0,size,0,0)
 ctx.clearRect(0,0,600,450)
 box(0,0,-32,386,386,18,navy)
 box(0,0,-14,386,386,4,mint)
 box(0,0,-10,386,386,10,['#5bbfa7','#276461','#389680'])
 circle(0,0,0,183,'#b7ffde')
 circle(0,0,0,180,'#28334b')
 circle(0,0,0,121,'#bcffe0')
 circle(0,0,0,118,'#53b89f')
 for(let i=0;i<54;i++){
  const a=i*tau/54
  box(151*Math.cos(a),151*Math.sin(a),0,3,9,.3,white,a)
 }
 for(let i=0;i<4;i++){
  const [x,y]=route(i)
  box(x,y,0,48,4,.5,i===(Math.round(position)%4+4)%4?orange:mint,i*tau/4+Math.PI/2)
 }
 const [cx,cy]=route(position)
 const items=[]
 function add(x,y,draw){items.push([point(x,y)[1],draw])}
 add(cx,cy,()=>car(position))
 for(const [x,y,h] of [[-155,-155,60],[-127,-164,38],[155,-155,45],[169,-126,33],[-158,149,48],[158,150,42],[-82,0,60],[73,-46,42],[71,35,50],[49,64,32],[-42,73,32]])add(x,y,()=>tree(x,y,h))
 add(-43,-32,()=>tower(-43,-32,48,105))
 add(17,-46,()=>{
  tower(17,-46,53,148)
  box(17,-46,158,3,3,34,white)
  box(17,-46,190,7,7,7,orange)
 })
 add(48,3,()=>tower(48,3,32,67))
 add(-14,24,()=>{
  box(-14,24,0,81,45,48,white)
  box(-14,24,48,88,52,9,orange)
  box(-14,47,0,55,1,35,navy)
  for(let j=1;j<5;j++)box(-14,48,j*7,54,1,1,white)
  box(-14,24,57,35,18,6,navy)
 })
 for(const [,draw] of items.sort((a,b)=>a[0]-b[0]))draw()
 // Keep the selected stop visible above the skyline.
 const [u,v]=point(cx,cy,46)
 ctx.save()
 ctx.translate(u,v)
 ctx.fillStyle='#fff7da'
 ctx.beginPath()
 ctx.moveTo(-8,-8);ctx.lineTo(8,-8);ctx.lineTo(0,1);ctx.fill()
 ctx.restore()
}
function animate(now){
 frame=0
 const dt=Math.min(50,now-last);last=now
 const factor=reduced.matches?1:1-Math.exp(-dt/180)
 position+=(target-position)*factor
 tilt+=(aim-tilt)*factor
 if(Math.abs(target-position)<.002)position=target
 if(Math.abs(aim-tilt)<.0005)tilt=aim
 render()
 if(position!==target||tilt!==aim)requestDraw()
}
function requestDraw(){if(!frame)frame=requestAnimationFrame(animate)}
new ResizeObserver(()=>{
 if(!track.clientWidth)return
 track.width=track.clientWidth*Math.min(devicePixelRatio,2)
 track.height=track.width/1.36
 render()
}).observe(track)
function drive(delta){
 target+=delta
 const [label,id]=stops[(target%4+4)%4]
 $('#stop').textContent=label+' ↗'
 $('#stop').href='#'+id
 requestDraw()
}
$('#prev').onclick=()=>drive(-1)
$('#next').onclick=()=>drive(1)
track.onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(k==='enter')$('#stop').click()
 if(!['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k))return
 e.preventDefault()
 if(!e.repeat||Math.abs(target-position)<.18&&!reduced.matches)drive(['arrowleft','arrowdown','a','s'].includes(k)?-1:1)
}
$('#switch').onclick=e=>{
 const play=$('#play'),art=$('#sculpture')
 play.hidden=!play.hidden
 art.hidden=!play.hidden
 e.currentTarget.textContent=play.hidden?'Drive the circuit':'Explore 3D knot'
}
addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType==='touch')return
 const light=$('.light')
 light.style.setProperty('--x',e.clientX+'px')
 light.style.setProperty('--y',e.clientY+'px')
 if(!$('#play').hidden&&track.getBoundingClientRect().bottom>0){
  aim=(e.clientX/innerWidth-.5)*.24
  requestDraw()
 }
})

let startX
track.onpointerdown=e=>{
 startX=e.clientX
 track.setPointerCapture(e.pointerId)
}
track.onpointerup=e=>{
 if(Math.abs(e.clientX-startX)>24)drive(e.clientX>startX?1:-1)
}
if(!reduced.matches)requestDraw()
