import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

function village(root,tower,grass,stone,path){
  grass.repeat.set(48,48)
  const y=(x,z)=>Math.min(1,Math.hypot(x,z)/12)*(
    Math.sin(x*.089)*1.3+Math.sin(z*.17+x*.054)*.46-.045*z-.06*x)-.16
  const slope=new THREE.PlaneGeometry(600,600,220,220)
  const pos=slope.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,y(pos.getX(i),-pos.getY(i)))
  slope.computeVertexNormals()
  const meadow=new THREE.Mesh(slope,new THREE.MeshStandardMaterial({map:grass,roughness:1}))
  meadow.rotation.x=-Math.PI/2
  meadow.receiveShadow=true
  root.add(meadow)
  let seed=210
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  tower.traverse(o=>{
    if(o.name.startsWith('Rocky'))o.visible=false
    if(o.isMesh){o.castShadow=true;o.receiveShadow=true}
  })
  root.add(tower)
  for(const [x,z,size,turn] of [[-31,-28,.93,.5],[17,-54,1.1,-.1],[-58,13,.9,.28],[52,27,1.12,.34],[44,-27,.84,-.32]]){
    const other=tower.clone()
    other.position.set(x,y(x,z)-.3,z)
    other.rotation.y=turn
    other.scale.setScalar(size)
    root.add(other)
  }
  const homes=[]
  const walls=[]
  function box(w,h,d,x,alt,z,color,turn=0,tilt=0){
    const g=new THREE.BoxGeometry(w,h,d)
    const colors=new Float32Array(3*g.attributes.position.count)
    const c=new THREE.Color(color)
    for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
    g.setAttribute('color',new THREE.BufferAttribute(colors,3))
    g.rotateX(tilt)
    g.rotateY(turn)
    g.translate(x,alt,z)
    if(h>3){g.attributes.uv.array.forEach((v,i,a)=>a[i]=v*2);walls.push(g)}else homes.push(g)
  }
  const occupied=[[0,0],[-31,-28],[17,-54],[-58,13],[52,27],[44,-27]]
  for(let i=0;i<135;i++){
    const x=(rnd()-.5)*180,z=(rnd()-.58)*150
    if(Math.hypot(x,z)<34 || occupied.some(([u,v])=>Math.hypot(x-u,z-v)<14))continue
    occupied.push([x,z])
    const h=3.7+rnd()*4,base=y(x,z),w=7+4*rnd(),angle=rnd()*.96-.48
    const stone=[0xb6a58d,0x93846e,0xa5a19a,0xb1a593][i%4]
    const roof=[0x383634,0x4c4947,0x625851,0x746662,0x69544a][i%5]
    const part=(a,b,c,u,v,l,col,tilt)=>box(a,b,c,x+Math.cos(angle)*u+Math.sin(angle)*l,base+v,z-Math.sin(angle)*u+Math.cos(angle)*l,col,angle,tilt)
    part(w,h+2,7.8,0,(h-2)/2,0,stone)
    part(w+.17,.24,8,0,h-1.54,0,0x625446)
    for(const s of [-1,1]){
      part(w+.9,.36,4.65,0,h+.47,2.14*s,roof,s*.31)
      part(w,.94,4.36,0,h+.23,1.06*s,stone)
      for(const u of [-.32,0,.32])part(.9,1.24,.12,w*u,h-1.36,3.91*s,0x25241f)
      part(1.44,2.54,.15,1,1,3.92*s,0x43332c)
      part(.14,1.1,.87,w*.5*s,h-1.38,0,0x302e28)
    }
  }
  const facades=new THREE.Mesh(mergeGeometries(walls),new THREE.MeshStandardMaterial({map:stone,vertexColors:true}))
  facades.castShadow=facades.receiveShadow=true
  root.add(facades)
  const lane=new THREE.PlaneGeometry(2.6,102,4,120)
  const lp=lane.attributes.position
  for(let i=0;i<lp.count;i++){
    const z=-lp.getY(i),x=6-.17*z+lp.getX(i)+rnd()*.32
    lp.setXYZ(i,x,y(x,z)+.095,z)
  }
  lane.computeVertexNormals()
  path.repeat.set(1,36)
  const road=new THREE.Mesh(lane,new THREE.MeshStandardMaterial({map:path,side:THREE.DoubleSide}))
  road.receiveShadow=true
  root.add(road)
  trees(root,140,25,90,y)
  const buildings=new THREE.Mesh(mergeGeometries(homes),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}))
  homes.forEach(g=>g.dispose())
  buildings.castShadow=buildings.receiveShadow=true
  root.add(buildings)
  const blades=[],colors=[]
  for(let i=0;i<18000;i++){
    const x=(rnd()-.5)*47,z=(rnd()-.5)*47
    if(Math.abs(x+.17*z-6)<1.35)continue
    const base=y(x,z)-.05,h=.12+rnd()*.52
    const c=.4+rnd()*.58
    blades.push(x-.08,base,z,x+.07,base,z+.06,x+h*.31,base+h,z)
    colors.push(.11*c,.16*c,.04*c,.14*c,.19*c,.05*c,.42*c,.47*c,.12*c)
  }
  const grasses=new THREE.BufferGeometry()
  grasses.setAttribute('position',new THREE.Float32BufferAttribute(blades,3))
  grasses.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  root.add(new THREE.Mesh(grasses,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})))
  return root
}

function trees(root,count,inner,outer,ground,filter=()=>true){
  const canopy=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({flatShading:true}),count*11)
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.1,.24,1,6),new THREE.MeshStandardMaterial({color:0x584538}),count)
  const obj=new THREE.Object3D()
  let seed=236, n=0,k=0
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<count;i++){
    const a=rand()*6.283,r=inner+(outer-inner)*rand(),x=r*Math.cos(a),z=r*Math.sin(a)
    if(!filter(x,z))continue
    const y=ground(x,z),h=3+rand()*8
    obj.position.set(x,y+h*.24,z)
    obj.scale.set(1,h*.52,1)
    obj.updateMatrix()
    trunks.setMatrixAt(n++,obj.matrix)
    const hue=.2+rand()*.065
    for(let j=0;j<11;j++){
      const s=h*(.105+.085*rand())
      obj.scale.set(s,s*1.35,s)
      obj.position.set(x+h*.31*(rand()-.5),y+h*(.45+.34*rand()),z+h*.31*(rand()-.5))
      obj.updateMatrix()
      canopy.setColorAt(k,new THREE.Color().setHSL(hue,.38,.052+rand()*.075))
      canopy.setMatrixAt(k++,obj.matrix)
    }
  }
  canopy.count=k
  trunks.count=n
  for(const o of [canopy,trunks]){o.castShadow=o.receiveShadow=true;root.add(o)}
}

function textureObject(o,map,scale,tint){
  const {position:p,normal:n}=o.geometry.attributes
  const uv=new Float32Array(2*p.count)
  const v=new THREE.Vector3(),d=new THREE.Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
    d.fromBufferAttribute(n,i).transformDirection(o.matrixWorld)
    const top=Math.abs(d.y)>.72
    uv[2*i]=(top||Math.abs(d.z)>Math.abs(d.x)?v.x:v.z)/scale
    uv[2*i+1]=(top?v.z:v.y)/scale
  }
  o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  o.material.map=map
  if(tint)o.material.color.set(tint)
  else o.material.color.multiplyScalar(2.1)
  o.material.bumpMap=map
  o.material.bumpScale=.024
}

function sky(scene){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const ctx=canvas.getContext('2d')
  const g=ctx.createLinearGradient(0,0,0,512)
  for(const [t,c] of [[0,'#23679b'],[.38,'#74b7df'],[.5,'#fce6c7'],[.51,'#849083'],[1,'#383934']])g.addColorStop(t,c)
  ctx.fillStyle=g
  ctx.fillRect(0,0,1024,512)
  const sun=ctx.createRadialGradient(110,159,4,110,159,153)
  sun.addColorStop(0,'white')
  sun.addColorStop(.12,'#fff5cb99')
  sun.addColorStop(1,'#ffefbc00')
  ctx.fillStyle=sun
  ctx.fillRect(0,0,1024,512)
  const env=new THREE.CanvasTexture(canvas)
  env.colorSpace=THREE.SRGBColorSpace
  env.mapping=THREE.EquirectangularReflectionMapping
  scene.background=scene.environment=env
  scene.environmentIntensity=.44
}

function water(root,sea){
  const surface=new THREE.PlaneGeometry(sea?4900:1700,sea?6200:2400,320,320)
  const p=surface.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.27*Math.sin(i*327.32)+.21*Math.cos(i*55.11))
  surface.computeVertexNormals()
  const mesh=new THREE.Mesh(surface,new THREE.MeshStandardMaterial({color:sea?0x186989:0x387571,metalness:.48,roughness:.27}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.set(sea?-2320:0,-.65,0)
  mesh.receiveShadow=true
  root.add(mesh)
}

export async function landscape(model,name,scene){
  const root=new THREE.Group()
  const svan=name==='ushguli',church=name==='Gergeti',wine=name==='Kakheti',sea=name==='Batumi',city=name==='Tbilisi'
  const files=[name+'-height.png','aerial_grass_rock.jpg']
  if(church||svan)files.push('rock_wall_08.jpg',svan?'rocky_terrain_02.jpg':'roof_07.jpg')
  if(svan)files.push('ushguli-valley.webp')
  if(wine)files.push('brown_mud_dry.jpg','concrete_wall_007.jpg')
  if(city||sea)files.push('cobblestone_floor_08.jpg')
  if(city)files.push('brown_planks_03.jpg')
  const loader=new THREE.TextureLoader()
  const [dem,grass,detail,accent,photo]=await Promise.all(files.map(f=>loader.loadAsync('/images/'+f)))
  sky(scene)
  for(const t of [grass,detail,accent,photo].filter(Boolean)){
    t.colorSpace=THREE.SRGBColorSpace
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.anisotropy=4
  }
  const grid=document.createElement('canvas')
  grid.width=grid.height=601
  const ctx=grid.getContext('2d')
  ctx.drawImage(dem.image,0,0,601,601)
  const data=ctx.getImageData(0,0,601,601).data
  dem.dispose()
  const range=svan?30000:33600
  const hills=new THREE.PlaneGeometry(range,range,300,300)
  const p=hills.attributes.position
  const offset=svan?3000:0
  const origin=svan?1244:data[4*(300*601+300)]*(church?22:11)
  const colors=[]
  for(let i=0;i<p.count;i++){
    const d=Math.hypot(p.getX(i)+offset,p.getY(i))
    const h=data[8*(Math.floor(i/301)*601+i%301)]*(svan?18:church?22:11)
    const fade=THREE.MathUtils.smoothstep(d,220,church?740:1250)
    p.setZ(i,THREE.MathUtils.lerp(sea?-9:church?-470:-28,h-origin+(church?15*Math.sin(42*i)+9*Math.cos(i*524):0),fade))
    if(sea&&p.getX(i)<0)p.setZ(i,-16)
    const snow=THREE.MathUtils.smoothstep(h+130*Math.sin(i*43),3050,3480)
    colors.push(...new THREE.Color(0x64774d).lerp(new THREE.Color(0x786f67),THREE.MathUtils.smoothstep(h,2100,2960)).lerp(new THREE.Color(0xf2f9ff),snow).toArray())
  }
  hills.computeVertexNormals()
  hills.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  const terrainMaterial=photo?new THREE.MeshBasicMaterial({map:photo}):new THREE.MeshStandardMaterial({vertexColors:true})
  if(church){
    const rock=detail.clone()
    rock.repeat.set(105,105)
    terrainMaterial.map=rock
    terrainMaterial.color.setScalar(3.4)
  }
  const mountains=new THREE.Mesh(hills,terrainMaterial)
  mountains.rotation.x=-Math.PI/2
  mountains.position.x=offset
  root.add(mountains)
  model.updateMatrixWorld()
  model.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=o.receiveShadow=true
    const m=o.material,k=m.name
    if(svan&&/^(958273|ae9885|baa895|9d9187|c4b7a3|81776c|62584e)$/.test(k))textureObject(o,detail,3)
    if(k==='stone')textureObject(o,detail,4,0xffe4c7)
    if(k==='slate')textureObject(o,accent,3,0x9ca3ac)
    if(k==='wood'&&city)textureObject(o,accent,3,0xffdabc)
    if(k==='concrete')textureObject(o,detail,7,0xf7ebdc)
    if(k==='clay'||k==='rim'){textureObject(o,accent,1.6);m.color.set(k==='rim'?0xffab77:0xef884d);m.bumpScale=.005}
    if(k==='glazing')Object.assign(m,{transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide,metalness:.28})
    if(k==='glass'||k==='silver')m.envMapIntensity=1.6
    if(k.startsWith('leaf'))m.side=THREE.DoubleSide
  })
  if(svan)return village(root,model,grass,detail,accent)
  root.add(model)
  function plane(w,d,x,y,map,repeat){
    const tex=map.clone()
    tex.repeat.set(w/repeat,d/repeat)
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:tex}))
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,y,0)
    mesh.receiveShadow=true
    root.add(mesh)
  }
  if(city||sea){
    water(root,sea)
    town(root,sea)
    if(city){
      for(const sign of [-1,1])plane(960,2100,sign*559,3.13,grass,23)
      trees(root,1700,85,440,()=>3.1,x=>Math.abs(x)>105)
    }else{
      plane(1250,2100,562,0,grass,24)
      plane(51,51,0,.04,detail,7)
      trees(root,900,36,430,()=>0,x=>x>-41&&Math.abs(x-81)>9)
    }
  }else{
    const field=new THREE.PlaneGeometry(1200,1200,240,240)
    const v=field.attributes.position
    const ground=(x,z)=>{
      const r=Math.max(0,Math.hypot(x,z)-25)
      return -.035+r*((church?-.36:-.02)+.08*Math.sin(.03*x)*Math.sin(.033*z))
    }
    for(let i=0;i<v.count;i++)v.setZ(i,ground(v.getX(i),-v.getY(i)))
    field.computeVertexNormals()
    grass.repeat.set(80,80)
    const mesh=new THREE.Mesh(field,new THREE.MeshStandardMaterial({map:grass}))
    mesh.rotation.x=-Math.PI/2
    mesh.receiveShadow=true
    root.add(mesh)
    if(wine){
      plane(5.4,12,0,-.022,detail,4)
      trees(root,370,32,170,ground)
    }else plane(3.4,36,0,-.013,detail,4)
  }
  return root
}

// Stylised city blocks beyond the landmark. Keep a clear radius for the flight path.
function town(root,sea){
  let seed=72
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const blocks=[],base=sea?0:3.14
  function block(x,y,z,w,h,d,color){
    blocks.push([x,y+base,z,w,h,d,color])
  }
  for(const side of sea?[1]:[-1,1]){
    const bank=sea?-55:79*side
    block(bank,-2,0,4,5,2050,0xb0a38c)
    block(bank+6*side,.1,0,10,.33,2050,0xd7c5a3)
    const street=sea?81:side*96
    block(street,.05,0,14,.18,2050,0x555452)
    for(let j=-75;j<=75;j++){
      block(street,.155,j*12,.23,.02,6,0xffe9bf)
      if(rand()<.4){
        const x=street+(rand()<.5?-3:3)
        block(x,.62,j*12,1.9,1.1,4.4,[0xf9f3e7,0x4b5256,0x934536][(j+75)%3])
        block(x,1.35,j*12,1.66,.59,2.5,0x475461)
      }
    }
    for(let i=0;i<10;i++)for(let j=-23;j<24;j++){
      const x=side*((sea?128:125)+i*46),z=j*36+rand()*7
      if(Math.hypot(x,z)<(sea?255:187)||rand()<.22)continue
      const w=17+rand()*16,d=15+rand()*13
      const floors=sea?Math.floor(4+rand()**3*25):Math.floor(2+rand()*4)
      const h=floors*3.4
      const color=[0xe7d7bd,0xc9b19c,0xefdfcf,0xc49070,0xa39986][Math.floor(rand()*5)]
      block(x,h/2,z,w,h,d,color)
      block(x,h,z,w+1,1,d+1,sea?0x8c8881:rand()<.5?0x97533a:0x624a43)
      if(!sea)block(x,h+1,z,w*.77,1.27,d*.8,0x995639)
      for(let k=0;k<floors;k++){
        const tint=rand()<.6?0x40525b:0x63767a
        block(x-side*w/2,2+3.4*k,z,.24,1.8,d*.88,tint)
        block(x,2+3.4*k,z-Math.sign(z)*d/2,w*.86,1.8,.24,tint)
      }
      for(let m=-2;m<=2;m++){
        block(x-side*w/2,h/2,z+m*d/6,.48,h,.89,color)
        block(x+m*w/6,h/2,z-Math.sign(z)*d/2,.89,h,.48,color)
      }
    }
  }
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),blocks.length)
  const obj=new THREE.Object3D()
  blocks.forEach(([x,y,z,w,h,d,color],i)=>{
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    mesh.setMatrixAt(i,obj.matrix)
    mesh.setColorAt(i,new THREE.Color(color))
  })
  mesh.receiveShadow=true
  root.add(mesh)
}
