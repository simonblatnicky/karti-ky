import * as T from './three.js'
const V=(...a)=>new T.Vector3(...a), M=()=>new T.Matrix4(), rad=Math.PI/180
const shift=(...p)=>M().makeTranslation(...p)
function turn(p,v,a){return shift(...p).multiply(M().makeRotationAxis(V(...v).normalize(),a*rad)).multiply(shift(...p.map(x=>-x)))}
const X=[1,0,0], Y=[0,1,0], Z=[0,0,1], neck=[0,1505,-8], head=[0,1554,-14], torso=[0,1045,3],hip=[-73,886,0],shoulder=[-165,1390,-5],scap=[-107,1360,-48],wrist=[-252,885,37],elbow=[-216,1130,-8],ankle=[-77,71,0]
const armAxis=[51,260,3],legAxis=[8,435,-11],foreAxis=[6,214,-52]
const plans={
 scm:[neck,Y,46,16],neckOpp:[neck,Y,49],neckSame:[neck,Y,-49],tilt:[neck,Z,24],chin:[neck,X,23],headBack:[neck,X,-25],aa:[[0,1543,-8],Y,-33],ao:[head,X,-14],aoTilt:[head,Z,7],
 opp:[torso,Y,30],same:[torso,Y,-30],multi:[torso,Y,14],lean:[torso,Z,18],bend:[torso,X,24],straight:[torso,X,-12],hike:[[73,886,0],Z,-9],retro:[[0,886,0],X,-15],
 er:[shoulder,armAxis,-54],ir:[shoulder,armAxis,43],abd15:[shoulder,Z,-15],add:[shoulder,Z,38],extArm:[shoulder,X,28],armFlex:[shoulder,X,-52],
 up:[scap,Z,-20],pro:[[0,1350,14],Y,17],retract:[[0,1350,14],Y,-10],elev:[scap,Y,0],depress:[scap,Y,0],
 hipER:[hip,legAxis,-32],hipIR:[hip,legAxis,26],hipFlex:[hip,X,-43],pelvis:[[0,886,0],X,21],hipAdd:[hip,Z,26],hipExt:[hip,X,16],hipAbd:[hip,Z,-32],pir:[hip,Y,-29],
 pron:[[-232,1103,-12],foreAxis,136],sup:[[-232,1103,-12],foreAxis,-136],
 wrist:[wrist,X,-42],rad:[wrist,X,-32,-17],uln:[wrist,X,-32,23],ta:[ankle,X,-15,21],tp:[ankle,X,20,21],fl:[ankle,X,21,-14]
}
const hand=[5,6,8,9,12,15,16,18,19,22,139,140,142,143,147,148,150,151,160,161,163,164,167,170,171,173,174,177,179,188,192,196,199,214,223,225,229,240,244,245]
const fore=[224,247,...hand],arm=[201,...fore],leg=[185,186,222,243],pelvic=[200,256]
const fade=(lo,hi,y)=>Math.min(1,Math.max(0,(y-lo)/(hi-lo)))
const mat=(color,opacity=1)=>new T.MeshStandardMaterial({color,roughness:.72,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
export async function makeRig(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,8000)
 scene.add(new T.HemisphereLight(0xfffaff,0xb6b8cf,1.3))
 const key=new T.DirectionalLight(0xfff7e9,2.1),rim=new T.DirectionalLight(0x9fdfff,1.8)
 key.position.set(-3,6,5);rim.position.set(3,2,-5);cam.add(key,rim);scene.add(cam)
 const bone=mat(0xe4d8c8),dim=mat(0xd0c8bf,.29),muscle=mat(0xf55c40),ghost=mat(0xb57977,.115),passive=mat(0x788da0)
 dim.forceSinglePass=ghost.forceSinglePass=true
 const r=await fetch('./body.bin')
 if(!r.ok)throw Error('Chybí model')
 const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const data=new DataView(buf),meshes=[]
 for(let o=0;o<buf.byteLength;){
  const id=data.getUint16(o,true),pair=data.getUint16(o+2,true),n=data.getUint32(o+4,true),count=data.getUint32(o+8,true)
  o+=12
  const p=new Int16Array(buf,o,3*n);o+=6*n
  const f=new Uint16Array(buf,o,count);o+=2*count
  for(let k=3;k<p.length;k++)p[k]+=p[k-3]
  for(let k=1;k<f.length;k++)f[k]+=f[k-1]
  for(const s of pair?[1,-1]:[1]){
   const g=new T.BufferGeometry(),a=Float32Array.from(p,(v,k)=>v*(k%3?1:s)/10),idx=f.slice()
   if(s<0)for(let k=0;k<count;k+=3){let tmp=idx[k];idx[k]=idx[k+1];idx[k+1]=tmp}
   g.setIndex(new T.BufferAttribute(idx,1));g.setAttribute('position',new T.BufferAttribute(a.slice(),3));g.computeVertexNormals();g.computeBoundingBox()
   const m=new T.Mesh(g,bone),center=g.boundingBox.getCenter(V())
   m.matrixAutoUpdate=false;m.frustumCulled=id<272;scene.add(m)
   meshes.push({id,s,m,a,center,foot:center.y<180&&!leg.includes(id),isBone:id<272})
  }
 }
 const overlay=new T.Group();scene.add(overlay)
 const dot=color=>{let m=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color,depthTest:false,transparent:true}));m.renderOrder=10;overlay.add(m);return m}
 const start=dot(0x35edd0),end=dot(0xffc15e)
 const line=(color,dashed=false)=>{
  let g=new T.BufferGeometry().setFromPoints([V(),V()]),opts={color,transparent:true,opacity:.88,depthTest:false}
  let l=new T.Line(g,dashed?new T.LineDashedMaterial({...opts,dashSize:7,gapSize:5}):new T.LineBasicMaterial(opts))
  l.renderOrder=8;overlay.add(l);return (a,b)=>{g.setFromPoints([a,b]);l.computeLineDistances()}
 }
 const axis=line(0x8bcaff,true),pull=new T.ArrowHelper(V(0,1,0),V(),1,0xffc15e)
 for(let m of pull.children){m.material.transparent=true;m.material.depthTest=false;m.renderOrder=9}
 overlay.add(pull)
 const tracking=dot(0xffffff)
 const path=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:25},()=>V())),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthTest:false}))
 path.frustumCulled=false;path.renderOrder=9;overlay.add(path)
 let move,action,side,parts,active,config={},yaw,pitch,zoom,focus,size,t=0,dirty=true
 function fit(){
  let a=move.area,v=move.view
  const close=move.parts.some(i=>[379,380,392,393].includes(i))
  let [x,y,z,h]=[[0,1520,0,460],[0,1170,0,700],[-92,1280,0,610],[-55,800,0,825],[-245,935,30,484]][a]
  if(close)[x,y,z,h]=[-10,1550,-26,213]
  if(a===4&&move.parts.some(i=>[412,569,613].includes(i)))[x,y,z,h]=[-84,214,20,529]
  if(['er','ir'].includes(action)){h=735;y=1243;z=60;v=move.view< -100?-127:-42}
  if(action==='pir'){y=838;z=117;h=1020;v=-20}
  if(['hipER','hipIR'].includes(action)){v=move.view< -100?-155:-10;y=752;h=862}
  if(side===0){x=0;h*=a===4?1.5:1.13}
  focus=V(x*(side||1),y,z);size=h;yaw=rad*v*(side||1);pitch=rad*(['er','ir'].includes(action)?34:action==='pir'?32:8);zoom=1
 }
 function select(m,a,s,opts,reset=true){
  move=m;action=a;side=s;config=opts
  parts=({wrist:[453,632,571],armFlex:[444],elev:[446],depress:[440],retract:[629],up:[440,446]})[a]
  if(!parts||a!=='wrist'&&!parts.some(i=>m.parts.includes(i)))parts=m.parts
  active=[]
  for(const item of meshes){
   let {m:obj,id,s:sign,isBone}=item
   const target=parts.includes(id)&&(!s||s===sign)
   obj.visible=isBone||target||opts.context
   obj.material=isBone?(opts.xray?dim:bone):target?(opts.quiz?passive:muscle):ghost
   if(opts.quiz&&!isBone)obj.visible=false
   if(!isBone&&!target){
    // Leave distant regions out of the contextual layer.
    const {x,y}=item.center
    if([y<1340,y<835||y>1490||Math.abs(x)>175,y<1020,y<445||y>1175||Math.abs(x)>185,Math.abs(m.from[1]-y)>380||Math.abs(x)<(m.from[1]>800?176:0)][m.area])obj.visible=false
   }
   obj.renderOrder=target?1:0
   if(obj.visible)active.push(item)
  }
  overlay.visible=opts.guides&&!opts.quiz
  if(reset)fit()
  dirty=true
 }
 function animate(value){
  t=value
  const [origin,dir,degrees,secondary]=plans[action]
  const mirror=shift(0,0,0).makeScale(-1,1,1)
  const transforms={}
  for(const s of [1,-1]){
   let theta=t*degrees
   if(['add','hipAdd','sup'].includes(action))theta-=degrees
   let mat=turn(origin,dir,theta)
   if(secondary)mat.premultiply(turn(origin,Z,secondary*t))
   if(action==='elev'||action==='depress')mat=shift(0,(action==='elev'?34:-22)*t,0)
   if(action==='pir')mat.multiply(turn(hip,X,-78))
   if(s===-1)mat.premultiply(mirror).multiply(mirror)
   transforms[s]=mat
  }
  const axial=move.area<2||action==='pelvis',both=side===0,scapular=['elev','depress','up','pro','retract'].includes(action)
  const q=V(),tmp=V(),rot=new T.Quaternion(),offset=V(),unit=V(1,1,1),identity=new T.Quaternion()
  function weight(id,s,x,y,z,soft,foot){
   if(!axial&&!both&&s!==side)return 0
   if(soft&&move.area===2&&Math.abs(x)<20)return 0
   if(move.area===0){
    if(soft)return fade(action==='aa'?1520:action.startsWith('ao')?1548:1430,action==='aa'?1545:1562,y)
    if([25,26,35,136,157,181,202,204,206,207,208,209,210,211,212,213,215,216,218,220,221,227,237,248,249,250,251,252,253,254,255,259,264,270].includes(id))return 1
    if(action==='aa')return +(id===0)
    if(action.startsWith('ao'))return 0
    return fade(1445,1548,y)
   }
   if(axial){
    const lower=leg.includes(id)||foot,upper=arm.includes(id)||[180,226].includes(id)
    if(action==='pelvis')return soft?fade(833,925,y):+!lower
    if(action==='hike'||action==='retro')return upper?0:lower?+(action==='hike'):1-fade(970,1135,y)
    return upper?1:lower||pelvic.includes(id)?0:fade(980,action==='multi'?1420:1190,y)
   }
   if(move.area===2){
    if(scapular){
     if(!soft)return id===180?.45:+(id===226||arm.includes(id))
     if(id===601)return fade(24,-62,z)
     return fade(10,parts.includes(394)||parts.includes(395)?62:132,Math.abs(x))
    }
    return soft?fade(133,id===408?160:181,Math.abs(x)):+arm.includes(id)
   }
   if(move.area===3){
    if(!soft)return +(leg.includes(id)||foot)
    if([385,578,365].includes(id))return fade(92,132,Math.abs(x))*fade(985,900,y)
    if(id===548)return fade(834,655,y)
    return fade(940,818,y)
   }
   if(action==='pron'||action==='sup')return soft?fade(1125,1031,y):+(id===224||hand.includes(id))
   if(['ta','tp','fl'].includes(action))return soft?fade(94,42,y):+foot
   return soft?fade(925,866,y):+hand.includes(id)
  }
  const mix=(v,w,m)=>w===0?v:w===1?v.applyMatrix4(m):v.lerp(tmp.copy(v).applyMatrix4(m),w)
  const transform=s=>transforms[axial?side||1:s]
  const bent=['er','ir'].includes(action),bendArm={1:turn(elbow,X,-79),'-1':turn([216,1130,-8],X,-79)}
  const bentLeg={1:turn([-82,450,0],X,78),'-1':turn([82,450,0],X,78)}
  for(const item of active){
   const {id,s,m,a,center,foot,isBone}=item,mat=transform(s),chosen=both||s===side
   if(isBone){
    const w=weight(id,s,center.x,center.y,center.z,false,foot)
    if(w===1)m.matrix.copy(mat)
    else if(!w)m.matrix.identity()
    else{rot.setFromRotationMatrix(mat).slerp(identity,1-w);offset.setFromMatrixPosition(mat).multiplyScalar(w);m.matrix.compose(offset,rot,unit)}
    if(chosen&&bent&&fore.includes(id))m.matrix.multiply(bendArm[s])
    if(chosen&&action==='pir'&&(foot||[186,243].includes(id)))m.matrix.multiply(bentLeg[s])
    m.matrixWorldNeedsUpdate=true
   }else{
    const attr=m.geometry.attributes.position
    for(let i=0;i<a.length;i+=3){
     q.fromArray(a,i)
     const w=weight(id,s,q.x,q.y,q.z,true,foot)
     if(chosen&&bent&&Math.abs(q.x)>175&&q.y>705)mix(q,fade(1140,1085,q.y),bendArm[s])
     if(chosen&&action==='pir'&&q.y<480)mix(q,fade(480,416,q.y),bentLeg[s])
     mix(q,w,mat).toArray(attr.array,i)
    }
    attr.needsUpdate=true
   }
  }
  const sign=side||1
  function point(coords){
   const [x,y,z]=coords,v=V(x*sign,y,z)
   return mix(v,weight(parts[0],sign,v.x,y,z,true,false),transform(sign))
  }
  const markers=({elev:[[-10,1570,-56],[-124,1421,-12]],depress:[[-6,1150,-64],[-97,1398,-66]],armFlex:[[-58,1403,59],[-187,1348,12]]})[action]
  const useMarker=move.parts.includes(446)||action==='armFlex' ? markers : null
  start.position.copy(point(useMarker?.[0]||move.from));end.position.copy(point(useMarker?.[1]||move.to))
  const reverse=['pelvis','hike','retro'].includes(action)
  pull.position.copy(reverse?start.position:end.position)
  const delta=V().subVectors(reverse?end.position:start.position,pull.position)
  pull.setLength(delta.length()*.72,Math.min(size*.027,delta.length()*.23),size*.015);pull.setDirection(delta.normalize())
  const mid=V(...origin);mid.x*=sign
  const half=V(...dir);half.x*=sign;half.setLength(size*.27)
  axis(mid.clone().sub(half),mid.clone().add(half))
  const tracked=action==='hipER'||action==='hipIR'
  path.visible=tracking.visible=tracked
  if(tracked){
   for(let i=0;i<=24;i++){
    const v=V(-82,458,44).applyMatrix4(turn(hip,legAxis,degrees*t*i/24))
    v.x*=sign
    path.geometry.attributes.position.setXYZ(i,v.x,v.y,v.z)
    if(i===24)tracking.position.copy(v)
   }
   path.geometry.attributes.position.needsUpdate=true
  }
  overlay.children[2].visible=!['elev','depress'].includes(action)
  dirty=false
 }
 function render(v=t){
  if(v!==t||dirty)animate(v)
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  const half=size/zoom/2*Math.max(1,.84*h/w)
  cam.top=half;cam.bottom=-half;cam.right=half*w/h;cam.left=-cam.right
  cam.position.setFromSphericalCoords(3500,Math.PI/2-pitch,yaw).add(focus);cam.lookAt(focus);cam.updateProjectionMatrix()
  start.scale.setScalar(half*.024);end.scale.copy(start.scale);tracking.scale.setScalar(half*.015)
  renderer.render(scene,cam)
 }
 function scale(f){zoom=T.MathUtils.clamp(zoom*f,.19,4);render()}
 const pointers=new Map()
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return
  pointers.set(e.pointerId,e)
  const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
  if(pointers.size===2||e.shiftKey||e.buttons===2){
   const other=[...pointers.values()].find(x=>x.pointerId!==e.pointerId)
   if(other){const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);scale(Math.max(1,dist(e))/Math.max(1,dist(old)))}
   const k=2*cam.top/canvas.clientHeight/(other?2:1)
   focus.addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,0),-dx*k).addScaledVector(V().setFromMatrixColumn(cam.matrixWorld,1),dy*k)
  }else{yaw-=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.009,-1.54,1.54)}
  render()
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}
 return {select,render,scale,view(a){if(a==='reset')fit();else{yaw=+a*rad;pitch=.1}render()},whole(){focus=V(0,857,0);size=1850;zoom=1;render()}}
}
