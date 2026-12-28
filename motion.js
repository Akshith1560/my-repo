const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const links=[...document.querySelectorAll('nav a')]
const theme=$('#theme')
function setTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light'
 theme.textContent=dark?'☀':'☾'
 theme.title=dark?'Use light mode':'Use dark mode'
 theme.setAttribute('aria-pressed',dark)
}
setTheme(document.documentElement.dataset.theme==='dark')
theme.onclick=()=>{
 setTheme(document.documentElement.dataset.theme!=='dark')
 try{localStorage.theme=document.documentElement.dataset.theme}catch{}
}
const scenes=[...document.querySelectorAll('.bio,figure,.heading,.cards a,.list a,article,section>h2,ol,footer')]
for(const el of scenes)el.classList.add('scene')
const orbit=$('#orbit')
for(let i=0;i<112;i++){
 const star=document.createElement('span')
 const angle=i*2.4,radius=.78+.25*Math.sin(i*11)
 star.style.setProperty('--dx',46*Math.cos(angle)*radius+'vw')
 star.style.setProperty('--dy',230*Math.sin(angle)*radius+'px')
 star.style.color=['#ff483c','#ffc36c','#af9aff','#6fefdc'][i%4]
 star.style.animationDelay=-(i%17)*.31+'s'
 orbit.append(star)
}
function update(){
 const bounds=scenes.map(el=>{let top=-scrollY;for(let n=el;n;n=n.offsetParent)top+=n.offsetTop;return {top,height:el.offsetHeight}})
 const end=document.documentElement.scrollHeight-innerHeight
 $('.progress').style.transform='scaleX('+scrollY/Math.max(1,end)+')'
 bounds.forEach(({top,height},i)=>{
  const el=scenes[i]
  const delay=el.matches('.tiles article,.cards a')?Array.from(el.parentElement.children).indexOf(el)*.04:0
  const progress=Math.max(0,Math.min(1,(top+height)/Math.min(150,innerHeight*.19),((innerHeight-top)/innerHeight-delay)/.29))
  if(el.matches('.map')){
   const page=Math.max(0,Math.min(1,(innerHeight*.88-top)/Math.min(420,innerHeight*.48)))
   el.style.setProperty('--page',(page*page*(3-2*page)).toFixed(3))
  }
  const value=reduced.matches||(scrollY>=end-1&&top>0)?'1':progress.toFixed(3)
  if(el.style.getPropertyValue('--p')!==value)el.style.setProperty('--p',value)
 })
 const timeline={top:bounds[scenes.indexOf($('ol'))].top,height:$('ol').offsetHeight}
 $('ol').style.setProperty('--fill',Math.max(0,Math.min(1,(innerHeight*.75-timeline.top)/timeline.height)))
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.4).pop()
 $('#menu span').textContent=scrollY+innerHeight>=document.documentElement.scrollHeight-2?'Contact':current?.textContent||'Home'
 links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
addEventListener('load',update)
reduced.addEventListener('change',update)
update()
const track=$('#track'),ctx=track.getContext('2d')
let tilt=0,aim=0,position=reduced.matches?0:-1,target=0,frame=0,last=0
const stops=[['Projects','work'],['Skills','skills'],['Journey','journey'],['Contact','contact']]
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
 e.currentTarget.textContent=play.hidden?'Drive the circuit':'3D knot'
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

function toggleMenu(open){
 $('#menu').setAttribute('aria-expanded',String(open))
 $('#links').inert=!open
}
$('#menu').onclick=()=>toggleMenu($('#links').inert)
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleMenu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!$('#links').inert)$('#menu').focus()
  toggleMenu(false)
  stopFilm()
 }
})
$('.island').onfocusout=e=>{if(e.relatedTarget&&!$('.island').contains(e.relatedTarget))toggleMenu(false)}
const locations=[
 ['My location','Hyderabad','Tarnaka · Nacharam · Secunderabad','Hyderabad, Telangana, India',11],
 ['College','College campus','East Marredpally · Secunderabad','CGW5+4CG, East Marredpally, Secunderabad, Telangana 500026',17,'https://maps.google.com/maps?ftid=0x3bcb9a3a0ef8514b:0x863efe951f7eaa7a'],
 ['School','St. Peter’s Model School','Raghavendra Nagar · Nacharam',"St. Peter's Model School, 4-7-19/63-67, Raghavendra Nagar, Nacharam, Uppal, Hyderabad, Telangana 500076",17]
]
const centers=[[78.4867,17.385],[78.5085781,17.4453125],[78.5518283,17.4266689]]
const surface=$('#flymap')
const mapFrame=$('.local iframe')
let launch,cityMap,marker,selected=0,ready=false,requested=false
let hasFlown=false,orbiting=false,mapVisible=false
function stopCamera(){
 clearTimeout(launch)
 orbiting=false
 cityMap.off('moveend',arrive)
 cityMap.off('moveend',rotateCampus)
 cityMap.stop()
}
function rotateCampus(){
 if(!orbiting||!mapVisible||document.hidden||reduced.matches)return
 cityMap.once('moveend',rotateCampus)
 cityMap.rotateTo(cityMap.getBearing()+120,{duration:30000,easing:t=>t})
}
function arrive(){
 if(selected && !reduced.matches){
  orbiting=true
  rotateCampus()
 }
}
function updateOrbit(){
 if(!orbiting)return
 cityMap.off('moveend',rotateCampus)
 cityMap.stop()
 rotateCampus()
}
new IntersectionObserver(([entry])=>{
 mapVisible=entry.isIntersecting
 updateOrbit()
}).observe(surface)
document.addEventListener('visibilitychange',updateOrbit)
reduced.addEventListener('change',()=>{
 if(ready&&reduced.matches)fly(selected,false)
})
function fly(index,animate){
 const center=centers[index]
 stopCamera()
 marker.setLngLat(center)
 const target={center,zoom:index?17.5:11,pitch:index?58:25,bearing:index?-24:0}
 if(!animate||reduced.matches){
  if(animate)hasFlown=true
  cityMap.jumpTo(target)
  return
 }
 if(hasFlown){
  cityMap.once('moveend',arrive)
  cityMap.flyTo({...target,duration:3600,curve:1.25})
  return
 }
 hasFlown=true
 cityMap.jumpTo({center,zoom:Math.log2(surface.clientHeight*.54/165),pitch:0,bearing:0})
 launch=setTimeout(()=>{
  cityMap.once('moveend',arrive)
  cityMap.easeTo({...target,duration:5200,easing:t=>t*t*(3-2*t)})
 },950)
}
function showLocation(index,animate=true){
 selected=index
 const [,name,caption,query,zoom,placeLink]=locations[index]
 const encoded=encodeURIComponent(query)
 $('#place').textContent=name
 mapFrame.title=name+' map'
 if(!ready)mapFrame.src='https://maps.google.com/maps?q='+encoded+'&z='+zoom+'&output=embed'
 else fly(index,animate)
 $('.areas').textContent=caption+' ↗'
 $('.areas').href=placeLink||'https://www.google.com/maps/search/?api=1&query='+encoded
 Array.from($('#zones').children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
}
const earthStyle={
 version:8,projection:{type:'globe'},
 sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,4,1,7,0]},
 sources:{
  earth:{type:'raster',tileSize:256,maxzoom:18,tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],attribution:'Imagery © Esri, Maxar, Earthstar Geographics'},
  streets:{type:'vector',url:'https://tiles.openfreemap.org/planet'}
 },
 layers:[
  {id:'earth',type:'raster',source:'earth',paint:{'raster-fade-duration':120}},
  {id:'building-3d',type:'fill-extrusion',source:'streets','source-layer':'building',minzoom:14,
   filter:['!',['has','hide_3d']],paint:{
    'fill-extrusion-color':'#e6e5ee',
    'fill-extrusion-height':['coalesce',['get','render_height'],6],
    'fill-extrusion-base':['coalesce',['get','render_min_height'],0],
    'fill-extrusion-opacity':['interpolate',['linear'],['zoom'],14,0,16,.87]
   }}
 ]
}
function loadMap(){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='maplibre.css'
 document.head.append(css)
 const script=document.createElement('script')
 script.src='maplibre.js'
 script.onload=()=>{
  surface.hidden=false
  try{
   cityMap=new maplibregl.Map({container:surface,style:earthStyle,
    center:centers[0],zoom:11,scrollZoom:false,attributionControl:{compact:true}})
   for(const event of ['pointerdown','keydown','dblclick'])surface.addEventListener(event,stopCamera,true)
   cityMap.addControl(new maplibregl.NavigationControl(),'top-right')
   marker=new maplibregl.Marker({color:'#7141ed'}).setLngLat(centers[0]).addTo(cityMap)
   cityMap.once('load',()=>{
    ready=true
    surface.classList.add('ready')
    mapFrame.hidden=true
    fly(selected,requested)
   })
  }catch{surface.hidden=true}
 }
 document.head.append(script)
}
Array.from($('#zones').children).forEach((button,index)=>{
 button.onclick=()=>{requested=true;showLocation(index)}
})
showLocation(0,false)
const nearMap=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){nearMap.disconnect();loadMap()}
},{rootMargin:'800px'})
nearMap.observe($('.local'))
function updateClock(){
 $('#clock').textContent=new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata',weekday:'short',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
}
updateClock()
setInterval(updateClock,30000)
$('#copy').onclick=async e=>{
 const button=e.currentTarget
 try{
  await navigator.clipboard.writeText('AkshithIndla1560@gmail.com')
  button.textContent='Copied!'
  setTimeout(()=>button.textContent='Copy email',2000)
 }catch{button.textContent='AkshithIndla1560@gmail.com'}
}

// One cancellable sequence for the opening, replay and closing credits.
const film=$('#cinema'),cursor=$('#pointer')
const lights=$('#cinema video')
let animations=[],session=0,cancelVideo
function introQuality(){
 const width=innerWidth*devicePixelRatio
 return navigator.connection?.saveData?'hd':width>3840?'8k':width>1920?'4k':'hd'
}
function prepareIntro(size){
 const src='intro-'+size+'.mp4'
 if(lights.getAttribute('src')!==src||lights.error){
  lights.preload='auto'
  lights.src=src
 }
}
function rewindIntro(){
 lights.pause()
 if(lights.readyState>=1&&lights.currentTime>0)lights.currentTime=0
}
// A deep link skips the intro. Warm the video when the menu opens.
$('#menu').addEventListener('click',()=>{
 if(!reduced.matches&&!lights.hasAttribute('src'))prepareIntro(introQuality())
})
function showIntro(){
 return new Promise(resolve=>{
  let timer
  function finish(){
   clearTimeout(timer)
   lights.onended=lights.onerror=lights.onplaying=null
   cancelVideo=null
   resolve()
  }
  cancelVideo=finish
  function start(size){
   clearTimeout(timer)
   const fallback=()=>{if(lights.onerror===fallback)size==='hd'?finish():start('hd')}
   lights.onerror=fallback
   lights.onended=finish
   lights.onplaying=()=>{
    clearTimeout(timer)
    timer=setTimeout(finish,6500)
    lights.onplaying=null
   }
   timer=setTimeout(fallback,3000)
   prepareIntro(size)
   lights.play().catch(fallback)
  }
  start(introQuality())
 })
}
function stopFilm(){
 session++
 cancelDrawing?.()
 cancelVideo?.()
 rewindIntro()
 for(const a of animations)a.cancel()
 animations=[]
 film.hidden=cursor.hidden=true
}
function animatePart(el,frames,duration,delay=0){
 const animation=el.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.22,.72,.25,1)'})
 animations.push(animation)
 return animation
}
const ink=cursor.getContext('2d')
const palette=['#865cff','#ff645e','#299dff','#03bf95','#f79827','#ee53a3']
const clamp01=x=>Math.max(0,Math.min(1,x))
let cancelDrawing
function drawSequence(duration,paint){
 const ratio=Math.min(devicePixelRatio,2)
 cursor.width=innerWidth*ratio
 cursor.height=innerHeight*ratio
 cursor.hidden=false
 ink.setTransform(ratio,0,0,ratio,0,0)
 return new Promise(resolve=>{
  let handle
  const start=performance.now()
  function end(){
   cancelAnimationFrame(handle)
   cursor.hidden=true
   cancelDrawing=null
   resolve()
  }
  cancelDrawing=end
  function tick(now){
   const elapsed=Math.max(0,now-start)
   ink.clearRect(0,0,innerWidth,innerHeight)
   paint(elapsed)
   if(elapsed<duration)handle=requestAnimationFrame(tick)
   else end()
  }
  tick(start)
 })
}
const arrow=new Path2D('M0 0L16 12L8 13L4 19Z')
function drawArrow(x,y,color,size,angle,ink=cursor.getContext("2d")){
 ink.save()
 ink.translate(x,y)
 ink.rotate(angle)
 ink.scale(size,size)
 ink.fillStyle=color
 ink.strokeStyle='white'
 ink.lineWidth=1.5
 ink.fill(arrow)
 ink.stroke(arrow)
 ink.restore()
}
function buildHero(parts){
 const boxes=parts.map(el=>el.getBoundingClientRect())
 const delays=[410,560,715,985,1330,640]
 const durations=[360,430,660,650,440,1090]
 parts.forEach((el,i)=>{
  const typing=i===1||i===2
  const anim=animatePart(el,[
   {clipPath:'inset(-12% 103% -20% -3%)'},
   {clipPath:'inset(-12% -8% -20% -3%)'}
  ],durations[i],delays[i])
  if(typing)anim.effect.updateTiming({easing:'steps('+el.textContent.trim().length+',end)'})
 })
 animatePart($('h1 span'),[{color:'#ff7046'},{color:'#16ae9e'},{color:getComputedStyle($('h1 span')).color}],500,1270)
 return drawSequence(2150,t=>{
  boxes.forEach(({left:x,top:y,width:w,height:h},i)=>{
   const p=clamp01((t-delays[i])/durations[i])
   const trace=clamp01((t-i*49)/450)
   const color=palette[i]
   ink.save()
   ink.globalAlpha=clamp01((1-p)*2)
   ink.strokeStyle=color
   ink.lineWidth=1.25
   ink.beginPath()
   ink.roundRect(x-3,y-3,w+6,h+6,Math.min(16,h/3))
   ink.setLineDash([trace*2*(w+h+12),30000])
   ink.stroke()
   for(let j=0;j<3;j++){
    const u=1-Math.pow(1-trace,3)
    const tx=x+w*(j===0?p:j===1?trace:1-trace)
    const ty=y+h*(j===0?.55:j===1?0:1)
    const a=(i*3+j)*Math.PI/9
    const px=tx+(1-u)*innerWidth*.42*Math.cos(a)
    const py=ty+(1-u)*innerHeight*.4*Math.sin(a)
    ink.setLineDash([])
    drawArrow(px,py,color,j===0?1.1:.73,j===1?1.55:j===2?-1.6:0)
   }
   ink.restore()
  })
 })
}
function particleCredits(){
 const mask=document.createElement('canvas')
 mask.width=560
 mask.height=120
 const pen=mask.getContext('2d')
 pen.font='bold 94px Space, Arial'
 pen.textAlign='center'
 pen.fillText('Thank you',280,87,540)
 const data=pen.getImageData(0,0,560,120).data
 const dots=[]
 const scale=Math.min(innerWidth*.87/560,innerHeight*.55/120,2.5)
 for(let y=0;y<120;y+=4)for(let x=0;x<560;x+=4){
  if(data[(y*560+x)*4+3]>120)dots.push({x:(x-280)*scale,y:(y-60)*scale,a:Math.random()*6.28,r:Math.random()*innerWidth*.68,delay:Math.random()*390})
 }
 return drawSequence(3200,t=>{
  ink.globalAlpha=clamp01((3200-t)/550)*clamp01(t/300)
  dots.forEach(({x,y,a,r,delay},i)=>{
   const spread=Math.pow(1-clamp01((t-delay)/1150),3)+Math.pow(clamp01((t-2100-delay)/710),2)
   const angle=a+spread*1.6
   const px=innerWidth/2+x+Math.cos(angle)*r*spread
   const py=innerHeight/2+y+Math.sin(angle)*r*spread
   drawArrow(px,py,i%3===0?palette[i%5]:'#f4eeff',scale*.21+spread*.35,angle*spread)
  })
  ink.globalAlpha=1
 })
}
async function playFilm(outro=false){
 stopFilm()
 if(reduced.matches||!film.animate)return
 const run=session
 const parts=['.open','#greeting','h1','.degree','.actions','figure'].map($)
 film.hidden=false
 lights.style.display=outro?'none':'block'
 try{
  if(outro)await particleCredits()
  else await showIntro()
  if(run!==session)return
  lights.pause()
  const covers=outro?[]:parts.map(el=>animatePart(el,[{opacity:0},{opacity:0}],150))
  await animatePart(film,[{opacity:1},{opacity:0}],outro?240:120).finished
  if(run!==session)return
  film.hidden=true
  rewindIntro()
  covers.forEach(a=>a.cancel())
  if(!outro)await buildHero(parts)
 }catch{}finally{if(run===session)stopFilm()}
}
$('#skip').onclick=stopFilm
$('#replay').onclick=()=>{
 window.scrollTo({top:0,behavior:'instant'})
 playFilm()
}
$('#outro').onclick=()=>playFilm(true)
for(const event of ['wheel','touchstart','keydown','pointerdown']){
 addEventListener(event,e=>{
  if(!e.target.closest?.('#skip')&&(!film.hidden||animations.length))stopFilm()
 },{passive:true})
}
function motionPreference(){
 $('#outro').hidden=$('#replay').hidden=reduced.matches
 if(reduced.matches)stopFilm()
}
motionPreference()
reduced.addEventListener('change',motionPreference)
if(!location.hash&&scrollY===0)playFilm()

// Keep the project links directly usable outside the gallery.
const gallery=$('#gallery')
const projects=[...document.querySelectorAll('.cards a,.list a')]
let projectIndex=0
function selectProject(index){
 projectIndex=(index+projects.length)%projects.length
 const project=projects[projectIndex]
 const title=project.querySelector('h3')?.textContent||project.firstChild.textContent.trim()
 const slide=$('#slide')
 const visual=document.createElement('div')
 visual.className='visual'
 visual.setAttribute('aria-hidden','true')
 visual.style.setProperty('--hue',[255,174,19,214,318,135,46][projectIndex])
 const symbol=document.createElement('b')
 symbol.textContent=['✳','◈','✺','{ }','▰','∿','⌘'][projectIndex]
 visual.append(symbol)
 const heading=document.createElement('h2')
 heading.id='projectTitle'
 heading.textContent=title
 slide.replaceChildren(visual,heading,project.querySelector('p,em').cloneNode(true))
 const stack=project.querySelector('code')
 if(stack)slide.append(stack.cloneNode(true))
 slide.querySelectorAll('[style]').forEach(node=>node.style.removeProperty('clip-path'))
 $('#repository').href=project.href
 $('#count').textContent='Project '+(projectIndex+1)+' / '+projects.length
 if(!reduced.matches)slide.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'})
}
$('#explore').onclick=()=>{
 gallery.showModal()
 selectProject(0)
}
$('#dismiss').onclick=()=>gallery.close()
$('#previousProject').onclick=()=>selectProject(projectIndex-1)
$('#nextProject').onclick=()=>selectProject(projectIndex+1)
gallery.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  selectProject(projectIndex+(e.key==='ArrowRight'?1:-1))
 }
}
let swipeStart
gallery.ontouchstart=e=>swipeStart=e.touches[0]
gallery.ontouchend=e=>{
 if(!swipeStart)return
 const dx=e.changedTouches[0].clientX-swipeStart.clientX
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-swipeStart.clientY))selectProject(projectIndex-Math.sign(dx))
 swipeStart=null
}
gallery.onclick=e=>{
 const r=gallery.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close()
}

// Scroll builders share the opening's pointers but never own the page's input.
function installScrollBuild(){
 const sheet=document.createElement('canvas')
 sheet.id='build-layer'
 sheet.setAttribute('aria-hidden','true')
 document.body.append(sheet)
 const pen=sheet.getContext('2d')
 const targets='section>h2,.heading h2,.tiles article,ol li,.map,.groups article,#education article,#explore,.cards a,.list a,footer'
 const jobs=Array.from(document.querySelectorAll(targets),(el,i)=>{
  const single=el.matches('h2,.list a,#explore')
  const delay=el.matches('.groups article,.tiles article,.cards a')?i%3*16:0
  const nodes=single?[el]:[...el.querySelectorAll(':scope > h2,:scope > h3,:scope > p,:scope > small,:scope > code,:scope > .cover,:scope > .actions > *,:scope > button,:scope > a,:scope > div > span:not(#orbit span),:scope > #zones button')]
  const items=nodes.map(node=>{
   const chip=node.matches('span,button,.actions a')
   if(chip)node.classList.add('placed')
   return {node,chip,previous:null}
  })
  return {el,items,single,delay,index:i,color:palette[(i*5)%6],p:0}
 })
 let raf=0,lastScroll=0,lastTime=0,previousY=scrollY,down=true
 function schedule(){
  if(!raf)raf=requestAnimationFrame(render)
 }
 function scrollBuild(){
  if(scrollY!==previousY)down=scrollY>previousY
  previousY=scrollY
  lastScroll=performance.now()
  schedule()
 }
 function size(){
  const dpr=Math.min(devicePixelRatio,2)
  sheet.width=innerWidth*dpr
  sheet.height=innerHeight*dpr
  pen.setTransform(dpr,0,0,dpr,0,0)
  schedule()
 }
 function reveal(item,p){
  const {node,chip}=item
  const v=Math.round(p*100)
  if(item.previous===v)return
  item.previous=v
  if(v===100){
   node.style.removeProperty('clip-path')
   node.style.removeProperty('--place')
  }else if(chip)node.style.setProperty('--place',p)
  else node.style.clipPath='inset(-12px '+(100-v)+'% -12px 0)'
 }
 function render(now){
  raf=0
  pen.clearRect(0,0,innerWidth,innerHeight)
  const dt=Math.min(60,now-lastTime)
  lastTime=now
  const settle=clamp01((now-lastScroll-160)/450)
  const end=scrollY+innerHeight>=document.documentElement.scrollHeight-2
  const off=reduced.matches||!cursor.hidden||!film.hidden
  const visible=jobs.map(job=>({job,r:job.el.getBoundingClientRect()}))
  for(const {job,r} of visible){
   const {el,items,color,single}=job
   if(!r.width||r.bottom<0||r.top>=innerHeight){
    job.p=r.top>=innerHeight?0:1
    if(off)items.forEach(item=>reveal(item,1))
    continue
   }
   const full=off||el.matches(':focus-within')
   const depth=innerHeight-r.top
   const distance=Math.min(innerHeight*.45,Math.max(155,r.height*.88))
   const raw=clamp01((depth-6-job.delay)/distance)
   const goal=full||end?1:Math.max(down?job.p:0,raw+(1-raw)*settle)
   if(full||r.top<innerHeight*.35)job.p=1
   else job.p+=Math.sign(goal-job.p)*Math.min(Math.abs(goal-job.p),dt/430)
   const p=job.p
   if(p!==goal||(!full&&p<1))schedule()
   if(p===1){
    items.forEach(item=>reveal(item,1))
    continue
   }
   const boxes=items.map(({node})=>node.getBoundingClientRect())
   pen.save()
   pen.globalAlpha=clamp01((1-p)*6)
   pen.strokeStyle=color
   pen.lineWidth=1.4
   const {left:x,top:y,width:w,height:h}=r
   const line=clamp01(p*2.55)
   if(!single){
    // Opposite corners draw the perimeter in tandem.
    for(const sign of [1,-1]){
     const sx=sign===1?x:x+w,sy=sign===1?y:y+h
     const edge=line*(w+h)
     const px=sx+sign*Math.min(w,edge),py=sy+sign*Math.max(0,edge-w)
     pen.beginPath()
     pen.moveTo(sx,sy)
     pen.lineTo(px,sy)
     pen.lineTo(px,py)
     pen.stroke()
     pen.fillStyle=color
     pen.fillRect(sx-3,sy-3,6,6)
     if(line<1)drawArrow(px,py,color,.92,sign===1?0:Math.PI,pen)
    }
   }
   items.forEach((item,i)=>{
    const b=boxes[i]
    const start=single?0:.16+.51*i/Math.max(1,items.length-1)
    const duration=single ? .91 : item.chip ? .16 : .30
    const t=clamp01((p-start)/duration)
    reveal(item,t)
    if(t<=0||t>=1||!b.width||b.top>innerHeight)return
    const shade=palette[(i+job.index)%palette.length]
    const px=b.left+b.width*t,py=b.top+b.height*.55
    pen.fillStyle=pen.strokeStyle=shade
    pen.strokeRect(b.left,b.top,b.width,b.height)
    if(!item.chip)pen.fillRect(px,b.top,1.5,b.height)
    drawArrow(px,py,shade,innerWidth<600 ? .8 : 1.05,-.16,pen)
   })
   pen.restore()
  }
 }
 addEventListener('scroll',scrollBuild,{passive:true})
 addEventListener('resize',size)
 addEventListener('focusin',schedule)
 reduced.addEventListener('change',schedule)
 new ResizeObserver(size).observe($('main'))
 size()
}
installScrollBuild()
