declare const tilt:number, ctx:CanvasRenderingContext2D;
type Point2 = [number,number];
const tau=Math.PI*2
// Orthographic projection of the miniature circuit. Heights are in world units.
function point(x:number,y:number,z=0):Point2{
 const angle=.61+tilt,c=Math.cos(angle),s=Math.sin(angle)
 return [300+c*x-s*y,227+.55*(s*x+c*y)-z*.835]
}
function face(points:Point2[],color:string){
 ctx.beginPath()
 for(const p of points)ctx.lineTo(...p)
 ctx.closePath()
 ctx.fillStyle=color
 ctx.fill()
}
function box(x:number,y:number,z:number,w:number,d:number,h:number,colors:string[],angle=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 const corners:Point2[]=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*c-j*d*s)/2,y+(i*w*s+j*d*c)/2])
 const base=corners.map(p=>point(...p,z)),roof=corners.map(p=>point(...p,z+h))
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  if(base[i][0]>base[j][0])face([base[i],base[j],roof[j],roof[i]],colors[i%2+1])
 }
 face(roof,colors[0])
}
function circle(x:number,y:number,z:number,r:number,color:string){
 ctx.beginPath();ctx.ellipse(...point(x,y,z),r,r*.55,0,0,tau);ctx.fillStyle=color;ctx.fill()
}
function route(t:number):Point2{
 const a=t*tau/4+Math.PI/2
 return [151*Math.cos(a),151*Math.sin(a)]
}
const navy=['#344968','#142138','#21304e'],mint=['#a4ffe0','#20a697','#55d6bb'],white=['#faf9ed','#91b3bf','#cee5dc'],orange=['#ffbd69','#ed5537','#ff8651']
