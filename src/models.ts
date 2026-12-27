import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const PI=Math.PI,tau=2*PI,{sin,cos}=Math
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const anchors:Record<string,[number,number,number,string,string,number,number]>={
mem:[-1.55,1.92,.25,"Cell membrane","#55e8ff",-.75,.83],
nuc:[-.72,.35,1.65,"Nucleus","#c899ff",-.94,.28],
rough:[-1.45,-.65,1.2,"Rough ER","#7cb5ff",-.88,-.52],
mito:[1.1,1.66,1.1,"Mitochondrion","#ff9466",.72,.88],
golgi:[1.7,.12,1,"Golgi apparatus","#ffd874",.91,.33],
lyso:[1.99,-1.13,.7,"Lysosome","#7aeec0",.83,-.56],
smooth:[.33,-1.77,1,"Smooth ER","#5bd0ff",.18,-.99],
skel:[-2,-1.5,.1,"Cytoskeleton","#6debcf",-.7,-.8],
ribo:[-1.6,.87,1.1,"Ribosomes","#ef9eff",-.93,.55]}
type Pt=T.Vector3
type Color=number|string
export function model(type:string,level:number,simple:boolean,slice:boolean,transparent:boolean){
let seed=731
const random=()=> (seed=seed*16807%2147483647)/2147483647
const rnd=(a=1)=>a*(random()-.5)*2
const root=new T.Group(),parts:Record<string,T.Group>={},anims:((s:number,t:number,time:number)=>void)[]=[]
const group=(id:string)=>{if(!parts[id]){let g=new T.Group(); g.name=id;root.add(g);parts[id]=g}return parts[id]}
const batches=new Map<string,{id:string,m:T.Material,geos:T.BufferGeometry[]}>()
const smooth=level*4+8
function mat(c:Color,o=1,gloss=32,shine=0x4a5c74){
 const m=new T.MeshPhongMaterial({color:c,shininess:gloss,specular:shine,emissive:new T.Color(c).multiplyScalar(.12),side:T.DoubleSide,transparent:o<1,opacity:o,depthWrite:o===1})
 if(!simple&&level>1)m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vObj;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vObj=position;')
 shader.fragmentShader='varying vec3 vObj;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float a = dot(vObj,vec3(4.0,3.0,4.0));
 float g = sin(a*5. + sin(vObj.x*13.)*2.+sin(vObj.y*16.))*sin(vObj.z*24. + cos(a))*sin(vObj.y*17.);
 float n = fract(sin(dot(floor(vObj*145.), vec3(12.9898,78.233,3.414)))*43758.5453);
 float edge=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.),2.5);
 outgoingLight=outgoingLight*(.93+g*.17+.16*n)+edge*(diffuseColor.rgb*0.65+vec3(.04,.10,.17));
 #include <opaque_fragment>`)
 }
 return m
}
function add(id:string,geo:T.BufferGeometry,col:Color|T.Material,o=1){
 if(typeof col=='object'){let ob=new T.Mesh(geo,col);group(id).add(ob);return ob}
 const key=id+col+o
 if(!batches.has(key))batches.set(key,{id,m:mat(col,o),geos:[]})
 batches.get(key)!.geos.push(geo)
}
const ball=(id:string,p:Pt,r:number,c:Color|T.Material,o=1,sy=1,sz=1,n=r>.26?smooth*2:r>.09?smooth:7)=>add(id,new T.SphereGeometry(r,n,Math.max(4,Math.floor(n*.66))).scale(1,sy,sz).translate(p.x,p.y,p.z),c,o)
const tube=(id:string,pts:Pt[],r:number,c:Color|T.Material,o=1,n=7)=>add(id,new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*2,r,n,false),c,o)
const span=(n:number,fn:(u:number,i:number)=>Pt)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function shell(id:string,geo:T.BufferGeometry,color:string,opacity:number,edge:number,back=false){
const m=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(color)},alpha:{value:opacity},strength:{value:edge}},transparent:true,depthWrite:false,side:back?T.BackSide:T.FrontSide,
vertexShader:`varying vec3 n; varying vec3 v; varying vec3 p;
void main(){n=normalize(normalMatrix*normal); p=position; vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}`,
fragmentShader:`varying vec3 n; varying vec3 v; varying vec3 p; uniform vec3 tint; uniform float alpha;uniform float strength;
void main(){vec3 N=normalize(n); float d=abs(dot(N,normalize(v)));float f=pow(1.-d,2.);
float r=sin(56.*p.y+8.*sin(p.x*17.)+sin(10.*p.z))*sin(50.*p.z+sin(19.*p.y))*cos(62.*p.x);
float h=pow(max(dot(N,normalize(vec3(-.45,.7,.6))),0.),30.)+pow(max(dot(N,normalize(vec3(.8,.2,.55))),0.),72.);
gl_FragColor=vec4(tint*(.35+1.04*f+.22*r)+vec3(.6,.85,1.)*(.42*f+.45*h),min(.97,alpha+strength*(f+.4*h+.08*r)));
#include <colorspace_fragment>
}`})
let ob=add(id,geo,m)!; ob.renderOrder=back?-3:3;return ob}
const distort=(g:T.BufferGeometry,fn:(p:Pt)=>Pt)=>{let a=g.attributes.position;for(let i=0;i<a.count;i++){const p=fn(V().fromBufferAttribute(a,i));a.setXYZ(i,p.x,p.y,p.z)}g.computeVertexNormals();return g}
function mito(x:number,y:number,z:number,angle:number,scale=1){
 const p=(a:number,b:number,d:number)=>{b+=a*a*.31+.04*sin(6*a);return V((a*cos(angle)-b*sin(angle))*scale+x,(a*sin(angle)+b*cos(angle))*scale+y,z+d*scale)}
 const skin=(f:number,cut:boolean)=>distort(new T.SphereGeometry(1,44,28,cut?PI:0,cut?PI:tau),v=>p(v.x*.69*f,v.y*.31*f*(1+.09*sin(9*v.x)),v.z*.32*f))
 add('mito',skin(1,true),'#ff461b')
 add('mito',skin(.93,true),'#972243')
 tube('mito',span(54,u=>p(.676*cos(u*tau),.293*sin(u*tau)*(1+.09*sin(9*cos(u*tau))),0)),.035*scale,'#ff8a48')
 for(let i=0;i<9;i++){
 const a=(i-4)*.122,h=Math.sqrt(1-a*a/.44)*.26,b=i%2?-1:1
 tube('mito',span(9,u=>p(a+.03*sin(u*5+i),b*h*(1-u*1.63),-.02+.07*sin(u*PI))),.037*scale,i%3?'#ff7131':'#ff9850')
 }
 if(!simple)shell('mito',skin(1.02,false),'#ff672f',.07,.62)
}
function cell(){
 const form=(s:number)=>distort(new T.SphereGeometry(1,level*28+32,level*18+24, slice?PI*.56:0,slice?PI*1.44:tau),p=>{
 let f=s*(1+.045*sin(4*p.x+2*p.y+.9)*cos(4*p.y-3*p.z)+.027*sin(p.x*8+p.y*6+5*p.z)+.016*cos(11*p.y-3*p.z)*sin(8*p.x))
 return V(3.02*p.x*f,2.51*p.y*f+.23*p.x,2.05*p.z*f)})
 shell('mem',form(1.004),'#19ade4',transparent?.022:.57,1.13)
 shell('mem',form(.958),'#26b8dd',transparent?.025:.25,.77)
 shell('mem',form(1),'#1054a5',.36,1,true)
 if(!simple){
 for(let i=0;i<level*400;i++){
 const v=V(rnd(),rnd(),rnd()).normalize(),r=random()**.29
 let p=v.multiplyScalar(r);p.set(p.x*2.89,p.y*2.36+.2*p.x,p.z*1.97)
 if(p.z>1.1&&r<.85)continue
 ball('mem',p,random()**4*.052+.009,i%4?'#58d7ff':'#d8ecff',i%3?.36:.66)
 }
 for(let i=0;i<42;i++){let a=rnd(PI),b=rnd(PI),z=rnd(.7)-.64
 tube('skel',span(12,u=>V(2.84*(cos(a)*(1-u)+cos(b)*u)+.11*sin(u*11+i),2.26*(sin(a)*(1-u)+sin(b)*u)+.2*cos(5*u+i),z+.35*sin(u*7))),.012,i%2?'#40b4cf':'#23c1bc',.43)}
 }
 const ctr=V(-.42,.21,.69)
 const atom=(r:number)=>distort(new T.SphereGeometry(r,54,42),p=>p.multiplyScalar(1+.023*sin(p.x*9)*cos(p.y*8)*sin(7*p.z)).add(ctr))
 add('nuc',atom(.82),'#7433be')
 shell('nuc',atom(.925),'#cf75ff',.21,.91)
 ball('nuc',V(-.5,.25,1.36),.354,'#9326b6')
 shell('nuc',new T.SphereGeometry(.37,38,28).translate(-.5,.25,1.36),'#ffb3fd',.1,.78)
 for(let i=0;i<(simple?40:225);i++){
 const v=V(rnd(),rnd(),rnd()).normalize(),p=v.clone().multiplyScalar(.86).add(ctr)
 if(i%4===0){let torus=new T.TorusGeometry(.059,.019,6,12);torus.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),v));add('nuc',torus.translate(...p.toArray()),'#d193fb')}
 else ball('nuc',p,.018+random()*.045,i%2?'#913cd8':'#de89fc',.62)
 }
 if(!simple)for(let i=0;i<26;i++){let a=rnd(PI),b=rnd(PI)
 tube('nuc',span(27,u=>V(cos(a+u*2)*sin(b+u+.15*sin(15*u)),cos(b+u+.15*sin(u*15)),sin(a+u*2)*sin(b+u+.15*sin(u*15))).multiplyScalar(.833).add(ctr)),.014,'#cc7bff',.53)}
 // Flattened cisternae curve around the nuclear envelope.
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
 let rr=1.01+i*.118
 const p=(u:number,t:number)=>{let a=(j?-.91:1.41)+u*(j?1.85:2.89)+.12*sin(i*2+.4)-.038*i;
 const r=rr+.087*cos(7*a+i*.38)+.044*sin(5*a+t*2)+.15*t
 return V(-.42+r*cos(a),.21+r*sin(a)*.93,.92+.1*sin(4*a+i*.63)+t*.36-i*.031+.097*cos(9*a))}
 const g=distort(new T.PlaneGeometry(1,1,52,10),v=>p(v.x+.5,v.y*2))
 add('rough',g,j?'#3a68c8':'#3456ae')
 tube('rough',span(44,u=>p(u,1)),.046,i%2?'#719cfb':'#638af2')
 for(let k=0;k<(simple?6:27);k++)ball('ribo',p(random(),1).add(V(rnd(.039),rnd(.04),.045)),.028+random()*.013,k%3?'#a2c9ff':'#eca9ff')
 }
 for(let i=0;i<6;i++){
 const p=(u:number,t=0)=>V(1.12+1.08*u+.115*sin(u*6+i*.5)+t*.04,.68-.153*i-.4*u+.14*cos(PI*2*u+.22*i)+.078*t,1.02+.12*sin(5*u+i*.8)+.23*t)
 add('golgi',distort(new T.PlaneGeometry(1,1,32,8),v=>p(v.x+.5,v.y*2)),'#eb7726')
 tube('golgi',span(27,u=>p(u,1)),.059,i%2?'#ffb741':'#ffce60')
 for(let u of [0,1]){ball('golgi',p(u,1),.087,'#ffac35')
 ball('golgi',p(u,1).add(V(u?.17:-.13,rnd(.26),rnd(.2))),random()*.064+.035,'#ffb343')}
 }
 for(let i=0;i<13;i++){let a=i*.36
 tube('smooth',span(33,u=>V(-.89+u*1.97+.08*sin(u*19+i*2),-1.95+.052*i+.14*sin(u*14+a)+.26*u+.065*cos(u*24+i),.64+.18*sin(9*u+i)+.12*cos(u*22))),.047,i%3?'#249dd4':'#60b4e4')}
 mito(1.04,1.65,.94,-.32,1.02);mito(-2.17,.84,.74,1.12,.84);mito(1.1,-1.32,1.05,.64,.9);mito(-1.48,-1.54,.74,-.74,.79);mito(2.38,.86,-.03,-1.35,.68);mito(-.72,1.79,-.12,.38,.66)
 for(const [x,y,z,r] of [[2,-1.05,.72,.25],[-2.44,-.39,.76,.208],[.22,1.95,.17,.23],[-1.5,1.48,.54,.16],[.39,-.88,1.34,.155],[2.52,.04,.71,.154],[-.14,-2.06,.63,.127]]){
 const p=V(x,y,z)
 ball('lyso',p,r*.81,'#078c90')
 shell('lyso',new T.SphereGeometry(r,24,16).translate(x,y,z),'#49ffcd',.16,1)
 for(let i=0;i<34;i++)ball('lyso',V(rnd(),rnd(),rnd()).normalize().multiplyScalar(r*.83).add(p),r*.107,i%2?'#30d9ac':'#87ffc3')
 }
 if(!simple)for(let i=0;i<130;i++){
 const a=rnd(PI),r=.7+random()*.22
 const p=V(3*r*cos(a),2.45*r*sin(a)+.18*cos(a),rnd(.76)),s=random()**3*.126+.026
 ball('traffic',p,s,['#48cadd','#7c82e7','#5aaccf','#218ca8','#9780e0'][i%5],.78)
 }
 for(let i=0;i<8;i++){const ob=ball('traffic',V(),.056,mat('#fff599'))!
 anims.push((s,t,time)=>{const u=(i*.125+time*.04)%1;ob.position.set(.5+2.05*u,.48*sin(6*u+i*.2)+.21,1.31)})}
}
function dna(){
 for(let j=0;j<2;j++){
 const path=(u:number)=>V((u-.5)*5.5,cos(10*u+PI*j)*.92,sin(10*u+PI*j)*.92)
 tube('dna',span(78,u=>path(u)),.078,j?'#579aff':'#ba77ff')
 for(let i=0;i<=28;i++){
 const p=path(i/28),mid=V(p.x,0,0)
 ball('dna',p,.121,j?'#86dcff':'#f2acff')
 const b=([0,1,3,2,1,0,3,1,2][i%9])^j
 tube(['A','T','G','C'][b],[p,mid.lerp(p,.04)],.071,['#f2aa44','#fa5b8c','#5eeabf','#2bb6ff'][b])
 }}
 root.rotation.z=.52
}
function chromosome(){
 for(let j of [-1,1]){for(let i=0;i<28;i++){
 const u=i/27, p=(t:number)=>V(j*(.28+Math.abs(t-.61)*1.43),-2.2+t*4.35,.14*sin(t*9))
 ball('chrom',p(u),.303,i%6<2?'#8453cb':'#bb87f9')
 for(let k=0;k<6;k++)ball('chrom',p(u).add(V(rnd(.18),rnd(.13),rnd(.18))),.164,'#ab79fa')
 }ball('Centromere',V(j*.32,.45,.2),.24,'#ff9661')}
}
function membrane(){
 for(let i=-12;i<=12;i++)for(let k=-4;k<=4;k++)for(let j of [-1,1]){
 if(Math.abs(i)<4&&Math.abs(k)<3)continue
 const x=i*.25,y=j*.61+sin(i*.2)*.09,z=k*.28
 ball('mem',V(x,y,z),.135,'#3cbfd6')
 for(let d of [-1,1])tube('bilayer',[V(x+d*.05,y,z),V(x+d*.05,y-j*.26,z),V(x+d*.08,y-j*.51,z+.03)],.033,'#bea2ff')
 }
 for(let j of [-1,1]){
 const ob=ball('pump',V(),.396,mat(j>0?'#8655cc':'#9972f0'),1,2.7,1.8)!
 anims.push((s,t)=>{ob.position.x=j*.491;ob.rotation.z=j*.43*(s<2?1:s===2?1-2*t:s<5?-1:2*t-1)})
 }
 for(let j=0;j<5;j++){
 const na=j<3,ob=ball(na?'Na⁺':'K⁺',V(),.154,mat(na?'#ff9458':'#48ffbd'))!
 anims.push((s,t)=>{const f=na?(s===0?t:s<3?1:s===3?1+t:2):(s<4?0:s===4?t:1+t)
 ob.position.set(((na?j:j-3)-(na?1:.5))*(.34+Math.abs(f-1)*.22),(na?1:-1)*(f-1)*1.84,.54+.25*(1-Math.abs(f-1)))})
 }
 const atp=ball('ATP',V(),.212,mat('#ffde60'))!
 anims.push((s,t)=>{atp.visible=s>=1&&s<=4;atp.position.set(s===1?-1.3+t*.74:-.56,-.69,.85)})
 root.rotation.x=.19
}
if(type==='cell')cell()
if(type==='dna')dna()
if(type==='chrom')chromosome()
if(type==='pump')membrane()
if(type==='nucleotide'||type==='molecule'){
 const points=[V(-2,.64),V(-1.3,.16),...span(4,u=>V(-.5+.78*cos(u*5.026),.78*sin(u*5.026),.2)),...span(5,u=>V(1.85+.88*cos(u*5.236),.88*sin(u*5.236)))]
 if(type==='nucleotide'){
 ball('Phosphate',points[0],.55,'#ffb959')
 tube('Sugar',[points[0],points[1],...points.slice(4,7),points[2],points[3],points[4]],.115,'#62d5e5')
 tube('Base',[...points.slice(7),points[7]],.14,'#b889ff')
 tube('Base',[points[2],points[10]],.11,'#ddd1ff')
 }else{
 ball('P',V(),.59,'#ffad48')
 for(let [x,y,z] of [[1,1,1],[-1,-1,1],[1,-1,-1],[-1,1,-1]]){tube('O',[V(),V(x,y,z)],.1,'#ffffff');ball('O',V(x,y,z),.41,'#ff5151')}
 }
}
for(const {id,m,geos} of batches.values()){
 const geo=mergeGeometries(geos)
 const mesh=new T.Mesh(geo,m);group(id).add(mesh)
}
for(let [id,g] of Object.entries(parts)){
 const center=new T.Box3().setFromObject(g).getCenter(V())
 g.userData.center=center;g.userData.id=id
}
return {root,parts,anims}
}
