import {meadow, stream, terrainNoise} from './meadow'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const mobileScene=()=>window.innerWidth<700

// East is +X, south is +Z. Zero is the western tower, OSM way 799162975.
async function village(root,model,grass,stone,path,photo,scene){
  const [buffer,roof,wood,lime]=await Promise.all([
    new THREE.FileLoader().setResponseType('arraybuffer').loadAsync('/models/chazhashi.bin'),
    ...['roof_07','brown_planks_03','chazhashi/old_stone_wall'].map(k=>new THREE.TextureLoader().loadAsync('/images/'+k+'.jpg'))
  ])
  for(const t of [roof,wood,lime]){
    t.colorSpace=THREE.SRGBColorSpace
    t.wrapS=t.wrapT=THREE.RepeatWrapping
    t.anisotropy=4
  }
  // The editable Blender scene keeps OSM way IDs. Batch by material for WebGL.
  const batches=new Map()
  model.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    const g=o.geometry
    g.applyMatrix4(o.matrixWorld)
    if(!batches.has(m.name))batches.set(m.name,{m,parts:[]})
    batches.get(m.name).parts.push(g)
  })
  for(const [name,{parts,m}] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m)
    parts.forEach(g=>g.dispose())
    mesh.name=name
    mesh.castShadow=mesh.receiveShadow=true
    if(['sand','granite','masonry','lime'].includes(name)){
      textureObject(mesh,stone,4.55)
      m.color.multiplyScalar(1.35)
      m.bumpScale=.14
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 vWall;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWall=position;')
        shader.uniforms.plaster={value:lime}
        shader.fragmentShader='varying vec3 vWall;\n'+terrainNoise+'uniform sampler2D plaster;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 block=texture2D(map,vMapUv).rgb;
          vec3 old=texture2D(plaster,vMapUv*vec2(1.07,1.31)).rgb;
          vec3 stains=texture2D(plaster,vMapUv*.19).rgb;
          float wear=smoothstep(.085,.27,stains.g+.56*old.g-.43*block.g);
          vec3 wall=mix(block*1.27,old*.85,wear);
          wall=mix(wall,vec3(dot(wall,vec3(.27,.6,.13))),.5);
          wall*=.4+clamp(stains.r*3.4,.04,1.18);
          float rain=erosion(vec2((vWall.x+vWall.z)*.45,vWall.y*.09));
          wall*=mix(.78,1.04,smoothstep(.25,.75,rain));
          wall*=vec3(1.07,1.0,.9);
          float moss=smoothstep(.42,.68,relief(vec2(vWall.x+vWall.z,vWall.y)*.9))*smoothstep(0.,1.2,vWall.y)*(1.-smoothstep(1.,5.,vWall.y));
          wall=mix(wall,wall*vec3(.63,.78,.5),moss*.62);
          diffuseColor.rgb*=wall;
        `)
      }
      if(name==='masonry')m.addEventListener('dispose',()=>lime.dispose())
    }
    if(name==='gravel')textureObject(mesh,path,4,0xf7e7d0)
    if(name==='slate')textureObject(mesh,roof,3.7,0xa9a196)
    if(name==='timber')textureObject(mesh,wood,3,0x95795e)
    if(name==='water')stream(m,mesh,path)
    if(name==='tin'||name==='rust')Object.assign(m,{roughness:.55,metalness:.34})
    root.add(mesh)
  }
  await meadow(root,new Int16Array(buffer),grass,photo,scene)
  return root
}


function trees(root,count,inner,outer,ground,filter=()=>true){
  if(mobileScene())count=Math.max(24,Math.ceil(count*.48))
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

// Sparse Caucasus conifers keep the Gergeti valley readable while adding a
// believable scale cue around the church. Three instanced tiers share one mesh.
function conifers(root,count,inner,outer,ground,filter=()=>true){
  if(mobileScene())count=Math.max(18,Math.ceil(count*.55))
  const crown=new THREE.InstancedMesh(
    new THREE.ConeGeometry(1,2.2,7),
    new THREE.MeshStandardMaterial({color:0x294637,roughness:.94,flatShading:true}),
    count*3
  )
  const trunks=new THREE.InstancedMesh(
    new THREE.CylinderGeometry(.09,.16,1,6),
    new THREE.MeshStandardMaterial({color:0x4a3528,roughness:1}),
    count
  )
  const obj=new THREE.Object3D()
  let seed=781,n=0,k=0
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let i=0;i<count;i++){
    const a=rand()*Math.PI*2,r=inner+(outer-inner)*Math.sqrt(rand()),x=Math.cos(a)*r,z=Math.sin(a)*r
    if(!filter(x,z))continue
    const y=ground(x,z),h=4.5+rand()*6.5
    obj.position.set(x,y+h*.25,z);obj.scale.set(1,h*.5,1);obj.updateMatrix();trunks.setMatrixAt(n++,obj.matrix)
    for(let tier=0;tier<3;tier++){
      const s=h*(.2-.035*tier)
      obj.position.set(x+(rand()-.5)*.22,y+h*(.38+.18*tier),z+(rand()-.5)*.22)
      obj.scale.set(s,s*(.65+.12*rand()),s);obj.updateMatrix();crown.setMatrixAt(k++,obj.matrix)
    }
  }
  crown.count=k;trunks.count=n
  for(const mesh of [crown,trunks]){mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;root.add(mesh)}
}

// Qvevri-country vineyard rows: repeated low-poly vines are cheaper and more
// natural than hundreds of separate meshes, with a gentle stagger per row.
function vineyard(root,ground){
  const rows=13,perRow=20,count=rows*perRow
  const posts=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.055,1,5),new THREE.MeshStandardMaterial({color:0x5f4633,roughness:.98}),count)
  const leaves=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x4f743f,roughness:.92,flatShading:true}),count*2)
  const obj=new THREE.Object3D();let k=0,leaf=0
  for(let row=0;row<rows;row++){
    const z=(row-(rows-1)/2)*9
    for(let i=0;i<perRow;i++){
      const x=(i-(perRow-1)/2)*10+(row%2)*2.8,y=ground(x,z)
      obj.position.set(x,y+.65,z);obj.scale.set(1,.9,1);obj.updateMatrix();posts.setMatrixAt(k++,obj.matrix)
      for(const side of [-1,1]){
        obj.position.set(x+side*.34,y+1.15,z);obj.scale.set(.48,.27,.24);obj.updateMatrix();leaves.setMatrixAt(leaf++,obj.matrix)
      }
    }
  }
  posts.castShadow=posts.receiveShadow=true;leaves.castShadow=leaves.receiveShadow=true
  posts.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true
  root.add(posts,leaves)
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
  const subdivisions=mobileScene()?160:320
  const surface=new THREE.PlaneGeometry(sea?4900:1700,sea?6200:2400,subdivisions,subdivisions)
  const p=surface.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.27*Math.sin(i*327.32)+.21*Math.cos(i*55.11))
  surface.computeVertexNormals()
  const waveTime={value:0}
  const material=new THREE.MeshStandardMaterial({color:sea?0x186989:0x387571,metalness:.48,roughness:.27})
  material.onBeforeCompile=shader=>{
    shader.uniforms.uWaveTime=waveTime
    shader.vertexShader='uniform float uWaveTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float waveA=sin(position.x*.035+uWaveTime*.82)*cos(position.y*.027-uWaveTime*.54);
      float waveB=sin(position.x*.091-uWaveTime*.37+position.y*.018)*.35;
      transformed.z+=(waveA+waveB)*.16;
    `)
  }
  const mesh=new THREE.Mesh(surface,material)
  mesh.userData.animate=time=>{waveTime.value=time}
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
  if(!svan)sky(scene)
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
  const terrainSubdivisions=mobileScene()?180:300
  const hills=new THREE.PlaneGeometry(range,range,terrainSubdivisions,terrainSubdivisions)
  const p=hills.attributes.position
  const offset=svan?3630.1:0
  const origin=svan?2075:data[4*(300*601+300)]*(church?22:11)
  const gridSide=terrainSubdivisions+1
  const colors=[]
  for(let i=0;i<p.count;i++){
    const gridRow=Math.floor(i/gridSide)
    const gridCol=i%gridSide
    const sampleRow=Math.min(600,Math.round(gridRow*600/terrainSubdivisions))
    const sampleCol=Math.min(600,Math.round(gridCol*600/terrainSubdivisions))
    const d=Math.hypot(p.getX(i)+offset,p.getY(i))
    // Canvas ImageData has four bytes per pixel; coordinates already span 0–600.
    const h=data[4*(sampleRow*601+sampleCol)]*(svan?21:church?22:11)
    const fade=THREE.MathUtils.smoothstep(d,220,church?740:1250)
    p.setZ(i,THREE.MathUtils.lerp(sea?-9:church?-470:-28,h-origin+(church?15*Math.sin(42*i)+9*Math.cos(i*524):0),fade))
    if(svan)p.setZ(i,h-origin+(Math.sin(i*72.251)+Math.cos(i*3.21))*6.5-95*(1-THREE.MathUtils.smoothstep(Math.max(Math.abs(p.getX(i)+offset),Math.abs(p.getY(i)+599)),200,410)))
    if(sea&&p.getX(i)<0)p.setZ(i,-16)
    const snow=THREE.MathUtils.smoothstep(h+130*Math.sin(i*43),3050,3480)
    colors.push(...new THREE.Color(0x64774d).lerp(new THREE.Color(0x786f67),THREE.MathUtils.smoothstep(h,2100,2960)).lerp(new THREE.Color(0xf2f9ff),snow).toArray())
  }
  hills.computeVertexNormals()
  hills.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  const terrainMaterial=svan
    ?new THREE.MeshStandardMaterial({map:photo,vertexColors:true,roughness:.96,metalness:0})
    :(photo?new THREE.MeshBasicMaterial({map:photo}):new THREE.MeshStandardMaterial({vertexColors:true}))
  if(svan){
    // Layer real rock scans over the DEM/satellite base so the distant range has
    // broken strata, scree and snow transitions instead of one smooth color wash.
    terrainMaterial.onBeforeCompile=shader=>{
      shader.uniforms.groundDetail={value:grass}
      shader.uniforms.mountainRock={value:accent}
      shader.uniforms.mountainWall={value:detail}
      shader.vertexShader='varying vec3 vTerrainNormal;\n'+terrainNoise+shader.vertexShader
        .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvTerrainNormal=normalize(mat3(modelMatrix)*objectNormal);')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
        float farMask=smoothstep(650.0,2400.0,length(position.xy+vec2(3630.1,0.0)));
        float macro=relief(position.xy*.0021+vec2(7.1,2.4));
        float strata=relief(position.xy*.0064+vec2(3.5,9.2));
        transformed.z+=(macro-.5)*9.0*farMask+(strata-.5)*3.2*farMask;
      `)
      shader.fragmentShader='varying vec3 vTerrainNormal;\n'+terrainNoise+'uniform sampler2D groundDetail;\nuniform sampler2D mountainRock;\nuniform sampler2D mountainWall;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 src=diffuseColor.rgb;
        float weight=1.0-smoothstep(1500.0,8400.0,vFogDepth);
        vec2 st=vMapUv*30000.;
        float ridge=relief(st*.029);
        float rocky=relief(st*.24);
        vec2 warp=vec2(relief(st*.0125+1.7),relief(st*.0151+7.3))-.5;
        vec3 grain=texture2D(groundDetail,vMapUv*230.0+ridge*.21+warp*.3).rgb;
        vec3 dust=texture2D(groundDetail,vMapUv*493.0+rocky*.12+warp*.2).rgb;
        vec3 rockTex=texture2D(mountainRock,vMapUv*61.0+warp*.34).rgb;
        vec3 wallTex=texture2D(mountainWall,vMapUv*93.0-warp*.2).rgb;
        float variation=clamp(1.9*grain.g+2.0*dust.g+.45,.42,1.56);
        float snow=smoothstep(.27,.52,min(src.r,src.b));
        float land=weight*(1.-snow*.85);
        float slope=1.-clamp(abs(vTerrainNormal.y),0.,1.);
        float scree=smoothstep(.39,.72,slope+rocky*.3+rockTex.r*.18+rockTex.g*.22);
        float strata=smoothstep(.34,.7,wallTex.r*.42+wallTex.g*.3+rocky*.32);
        float swale=.74+.38*relief(st*.011+vec2(4.2,1.1))+.18*relief(st*.043+vec2(1.3,9.4));
        src=mix(src,src*vec3(1.02,1.05,1.11)+.01,snow);
        src=mix(src,vec3(.128,.185,.06),.34*land);
        src*=mix(vec3(1.),vec3(variation*swale*(.3+.64*ridge+.78*rocky)),land);
        src=mix(src,src*vec3(.66,.69,.68)+vec3(.03,.035,.033),scree*land*.58);
        src=mix(src,src*vec3(.82,.85,.83),strata*land*.22);
        float haze=smoothstep(1100.0,5600.0,vFogDepth);
        vec3 hazeCol=mix(vec3(.9,.8,.64),vec3(.6,.7,.86),smoothstep(1800.0,5200.0,vFogDepth));
        src=mix(src,hazeCol,haze*.17*(1.-snow*.35));
        diffuseColor.rgb=src;
      `)
    }
  }
  if(church){
    const rock=detail.clone()
    rock.repeat.set(105,105)
    terrainMaterial.map=rock
    terrainMaterial.color.setScalar(3.4)
  }
  const mountains=new THREE.Mesh(hills,terrainMaterial)
  mountains.rotation.x=-Math.PI/2
  mountains.position.x=offset
  if(svan)mountains.position.z=-599.4
  root.add(mountains)
  model.updateMatrixWorld()
  if(svan)return village(root,model,grass,detail,accent,photo,scene)
  model.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=o.receiveShadow=true
    const m=o.material,k=m.name
    if(k==='stone')textureObject(o,detail,4,0xffe4c7)
    if(k==='slate')textureObject(o,accent,3,0x9ca3ac)
    if(k==='wood'&&city)textureObject(o,accent,3,0xffdabc)
    if(k==='concrete')textureObject(o,detail,7,0xf7ebdc)
    if(k==='clay'||k==='rim'){textureObject(o,accent,1.6);m.color.set(k==='rim'?0xffab77:0xef884d);m.bumpScale=.005}
    if(k==='glazing')Object.assign(m,{transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide,metalness:.28})
    if(k==='glass'||k==='silver')m.envMapIntensity=1.6
    if(k.startsWith('leaf'))m.side=THREE.DoubleSide
  })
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
    const fieldSubdivisions=mobileScene()?130:240
    const field=new THREE.PlaneGeometry(1200,1200,fieldSubdivisions,fieldSubdivisions)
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
      vineyard(root,ground)
      trees(root,160,42,180,ground,(x,z)=>Math.abs(x)>112||Math.abs(z)>72)
    }else{
      plane(3.4,36,0,-.013,detail,4)
      if(church)conifers(root,120,42,250,ground,(x,z)=>Math.hypot(x,z)>58&&Math.abs(x)<205)
    }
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
