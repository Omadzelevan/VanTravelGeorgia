import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

// Continuous world-space breakup avoids repeated aerial texture stripes.
export const terrainNoise=`
  float rand2D(vec2 p) {
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float erosion(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(rand2D(i),rand2D(i+vec2(1,0)),f.x),mix(rand2D(i+vec2(0,1)),rand2D(i+1.),f.x),f.y);
  }
  float relief(vec2 p){
    mat2 rot=mat2(1.63,-1.2,1.2,1.63);
    return .5*erosion(p)+.28*erosion(rot*p)+.15*erosion(rot*rot*p)+.07*erosion(8.1*p);
  }
`

export function stream(m,mesh,track){
  const p=mesh.geometry.attributes.position
  const uv=new Float32Array(p.count*2)
  for(let i=0;i<p.count;i++){
    uv[2*i]=p.getX(i)
    uv[2*i+1]=p.getZ(i)
  }
  mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  m.map=track
  m.roughness=.42
  m.envMapIntensity=1.8
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=terrainNoise+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 q=vMapUv;
      vec2 ripple=vec2(.44*q.x+q.y,1.7*q.y-.81*q.x);
      vec2 current=ripple+vec2(3.*relief(q*.52),relief(q*1.3));
      float light=texture2D(map,current*vec2(.25,1.3)).g;
      float streak=texture2D(map,current*vec2(.1,.72)).g;
      float shallow=relief(q*.53);
      float glint=smoothstep(.5,.76,streak*.68+relief(q*.91)*.32);
      float foam=smoothstep(.6,.88,light*.66+.34*erosion(current*3.1)+.18*shallow);
      vec3 water=mix(vec3(.012,.038,.048),vec3(.055,.155,.175),shallow);
      water=mix(water,vec3(.42,.55,.66),glint*.4);
      water=mix(water,vec3(.58,.67,.65),foam*.44);
      diffuseColor.rgb=water;
    `)
  }
  mesh.castShadow=false
}


const folder='/images/chazhashi/'
const smooth=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp
const hash=(x,z)=>Math.sin(x*127.1+z*311.7)*43758.5453%1
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i,0,1),v=smooth(z-j,0,1)
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)
}
function cover(x,z){
  return .55+.43*noise(x*.33,z*.33)+.28*noise(x*.09+4,z*.09)+.19*noise(x*1.7,z*1.7)
}
const trail=x=>-5.4+Math.sin(.22*x+.6)*1.3+.08*x
const trailMargin=(x,z)=>Math.abs(z-trail(x))+.21*noise(x*2,z*2)
const waterline=x=>-10.45+x*.058

// Use the same diagonal as PlaneGeometry's triangles on steep banks.
function sampler(heights){
  return (x,z)=>{
    const a=x/2+180,b=z/2+180,i=Math.floor(a),j=Math.floor(b)
    const k=i+361*j,u=a-i,v=b-j
    return .01*(u+v<1 ? heights[k]*(1-u-v)+heights[k+1]*u+heights[k+361]*v
      : heights[k+362]*(u+v-1)+heights[k+1]*(1-v)+heights[k+361]*(1-u))
  }
}

function field(root,heights,grass,leafy,track,photo){
  const land=new T.PlaneGeometry(720,720,360,360)
  const p=land.attributes.position
  const colors=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=-p.getY(i),edge=Math.max(Math.abs(x),Math.abs(z))
    p.setZ(i,heights[i]*.01-60*smooth(edge,315,360))
    const c=cover(x,z)
    colors.set([Math.max(.12,c),smooth(heights[i]*.01-waterline(x),0,2),smooth(edge,185,332)],i*3)
  }
  land.setAttribute('color',new T.BufferAttribute(colors,3))
  land.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({map:grass,vertexColors:true,roughness:1})
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{valley:{value:photo},leafy:{value:leafy},track:{value:track}})
    shader.fragmentShader=terrainNoise+'uniform sampler2D valley,leafy,track;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 pos=(vMapUv-.5)*720.;
        float lush=smoothstep(.16,.94,vColor.r);
        float wide=relief(pos*.044);
        float tuftNoise=relief(pos*.37);
        float grit=erosion(pos*3.82);
        vec2 bent=pos+vec2(wide*21.,tuftNoise*3.)+vec2(grit-.5,tuftNoise-.5)*2.4;
        lush=clamp(.43*lush+.64*tuftNoise+.48*wide-.22,0.,1.);
        vec3 broad=texture2D(map,bent*.031).rgb;
        vec3 shadow=texture2D(map,mat2(.531,-.847,.847,.531)*bent*.0119).rgb;
        vec3 detail=texture2D(leafy,mat2(.8,-.6,.6,.8)*pos*.27).rgb;
        vec3 detail2=texture2D(leafy,mat2(-.5,.86,-.86,-.5)*pos*.63).rgb;
        float variation=clamp(.12+1.5*broad.g+.82*detail.g+.46*detail2.g,.36,1.45);
        variation*=clamp(.16+1.02*tuftNoise+.54*wide+.26*grit,.23,1.9);
        vec3 turf=mix(vec3(.142,.19,.048),vec3(.05,.138,.03),lush)*variation;
        turf*=clamp(.12+detail.g*1.8+shadow.g*1.75+detail2.g*.32,.2,1.62);
        float broken=relief(pos*.94+wide*4.);
        float hillShade=smoothstep(.24,.77,relief(pos*.025+1.67)+.24*(broken-.5));
        turf*=mix(.58,1.28,hillShade);
        turf=mix(turf,turf*vec3(.52,.72,.5),smoothstep(.53,.75,broken)*.6);
        float foot=max(abs(pos.x),abs(pos.y));
        turf*=mix(.28,1.,smoothstep(2.39,4.42,foot));
        float bloom=smoothstep(.6,.86,relief(pos*.19+3.7));
        float flecks=smoothstep(.8,.93,erosion(pos*10.4+vec2(3.1,7.7)))*smoothstep(.45,.74,lush)*bloom;
        turf=mix(turf,vec3(.54,.48,.105),flecks*.17);
        vec3 gravel=texture2D(track,pos*.24).rgb*.72;
        gravel=mix(gravel,gravel*vec3(.74,.88,.62),.45);
        float dy=abs(pos.y-5.4+sin(.22*pos.x+.6)*1.3+.08*pos.x);
        float distanceToTrail=dy+detail.r*.7+.23*sin(pos.x*3.)+.08*sin(pos.y*14.);
        float trail=(1.-smoothstep(.28,.92,distanceToTrail))*smoothstep(-15.,-7.,pos.x)*(1.-smoothstep(9.,20.,pos.x));
        trail*=.42+.58*smoothstep(.35,.62,erosion(pos*2.3));
        float bank=clamp((1.-smoothstep(.12,1.24,vColor.g+.14*(tuftNoise-.5)+.08*(detail.g-.5)))*.86+.28*(tuftNoise-.6)+.2*(detail.g-.5),0.,1.);
        float wet=1.-smoothstep(0.,.45,vColor.g);
        vec3 shore=mix(gravel,vec3(.115,.105,.075),wet*.6);
        diffuseColor.rgb=mix(turf,shore,max(trail*.68,bank));
        diffuseColor.rgb*=mix(1.,.88,wet*(1.-bank*.4));
      `)
      .replace('#include <color_fragment>','')
      .replace('#include <opaque_fragment>',`
        vec2 st=(pos+vec2(11369.9,14400.6))/30000.0;
        outgoingLight=mix(outgoingLight,texture2D(valley,st).rgb*variation,vColor.b);
        #include <opaque_fragment>
      `)
  }
  mat.addEventListener('dispose',()=>{leafy.dispose();track.dispose()})
  const surface=new T.Mesh(land,mat)
  surface.rotation.x=-Math.PI/2
  surface.receiveShadow=true
  root.add(surface)
}

function scatter(root,plants,maps,ground,random,small){
  const dummy=new T.Object3D()
  function batch(geo,material,count,shadows=true){
    const mesh=new T.InstancedMesh(geo,material,count)
    mesh.count=0
    mesh.castShadow=shadows
    mesh.receiveShadow=true
    root.add(mesh)
    return (x,y,z,w,h,d,angle,color,tilt=0)=>{
      if(mesh.count>=count)return
      dummy.position.set(x,y,z)
      dummy.rotation.set(tilt,angle,0,'YXZ')
      dummy.scale.set(w,h,d)
      dummy.updateMatrix()
      if(color)mesh.setColorAt(mesh.count,color)
      mesh.setMatrixAt(mesh.count++,dummy.matrix)
    }
  }
  const foliage=(name,index,cutoff)=>{
    const [map,alphaMap]=maps[index]
    const mesh=plants.getObjectByName(name)
    const geo=mesh.geometry
    mesh.material.dispose()
    geo.computeBoundingBox()
    const {min,max}=geo.boundingBox
    geo.translate(-(max.x+min.x)*.5,-min.y,-(max.z+min.z)*.5)
    geo.scale(...Array(3).fill(1/(max.y-min.y)))
    map.flipY=alphaMap.flipY=false
    const mat=new T.MeshLambertMaterial({map,alphaMap,alphaTest:cutoff,alphaToCoverage:true,side:T.DoubleSide})
    mat.addEventListener('dispose',()=>alphaMap.dispose())
    return [geo,mat]
  }
  const shrub=batch(...foliage('shrub_03_2',1,.36),small?65:145)
  const blossom=batch(...foliage('flower_gazania_0',2,.4),small?50:140,false)
  const sprouts=['grass_medium_01_14','grass_medium_01_16'].map(n=>batch(...foliage(n,0,.33),small?400:1100,false))

  // Crossed cutouts pick two distinct tufts from the botanical atlas.
  const tufts=[[212,765,478,904],[590,760,806,880]].map(([x,y,r,b])=>{
    const geo=new T.PlaneGeometry(1,1).translate(0,.5,0)
    const uv=geo.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,mix(x,r,uv.getX(i))/1024,mix(b,y,uv.getY(i))/1024)
    const mat=new T.MeshLambertMaterial({map:maps[0][0],alphaMap:maps[0][1],side:T.DoubleSide,alphaTest:.24,alphaToCoverage:true})
    mat.onBeforeCompile=shader=>{
      // Reconstruct blade color at coarse mip levels where the atlas samples black margins.
      shader.vertexShader='varying float vBlade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBlade=position.y;')
      shader.fragmentShader='varying float vBlade;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 blade=texture2D(map,vMapUv).rgb;
        float coverage=texture2D(alphaMap,vAlphaMapUv).g;
        blade/=max(.35,coverage);
        vec3 tinted=clamp(mix(vec3(.125,.155,.042),blade,.44),vec3(.03,.048,.014),vec3(.2,.24,.088));
        diffuseColor.rgb*=tinted*(.74+.46*smoothstep(0.,.82,vBlade));
      `).replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal = normalize(mat3(viewMatrix) * vec3(0.,1.,0.) + normal*.18);
      `)
    }
    return batch(geo,mat,small?16000:33000,false)
  })
  const tint=new T.Color()
  for(let i=0;i<(small?14000:29000);i++){
    const x=random()*66-23,z=random()*43-21
    const y=ground(x,z),density=cover(x,z),margin=trailMargin(x,z)
    if(y<waterline(x)+.76||Math.max(Math.abs(x),Math.abs(z))<2.8||margin<.67||random()>density+.18)continue
    const fade=smooth(21-Math.abs(z)+noise(x*.31,z*.31)*6,0,9)*smooth(40-x,0,20)*smooth(23+x,0,9)
    if(fade<.05)continue
    const angle=random()*Math.PI,h=(.097+.254*random())*(.49+density)*smooth(margin,.45,1.38)*fade
    const place=tufts[i%2]
    const c=.8+random()*.74
    tint.setRGB(c*(1.22-.3*density),c*1.14,c*.66)
    place(x,y-.027,z,h*2.3,h,1,angle,tint)
    place(x,y-.027,z,h*2,h*.91,1,angle+1.57,tint)
    if(i%6===0) sprouts[i%12===0?0:1](x,y-.025,z,h*.74,h*1.1,h*.74,angle,tint)
    if(i%39===0 && h>.18)blossom(x,y,z,h*.95,h*1.38,h*.95,angle,tint.setRGB(1.6,1.75,.98))
  }
  for(let i=0;i<230;i++){
    const x=random()*81-23,z=random()*38-18,y=ground(x,z)
    if(y<waterline(x)+.7||Math.hypot(x,z)<4||trailMargin(x,z)<1||cover(x,z)<.52)continue
    const size=(.64+random()*1.08)*(x>16?1.44:1)
    shrub(x,y-.1,z,size*2.51,size,size*2.51,random()*6,tint.setRGB(.6,.76,.5))
  }

  // Narrow tapered blades keep a solid silhouette at grazing angles.
  const stalks=[],stalkColors=[]
  for(let j=0;j<11;j++){
    const a=random()*6.28,x=random()-.5,z=random()-.5
    const h=.52+.64*random(),u=.069*Math.cos(a),v=.069*Math.sin(a)
    stalks.push(x-u,0,z-v,x+u,0,z+v,x+v*5,h,z-u*5)
    stalkColors.push(.18,.23,.06,.22,.29,.08,.89,.86,.37)
  }
  const blades=new T.BufferGeometry()
  blades.setAttribute('position',new T.Float32BufferAttribute(stalks,3))
  blades.setAttribute('color',new T.Float32BufferAttribute(stalkColors,3))
  const reeds=batch(blades,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),small?7500:16500,false)
  for(let i=0;i<(small?12500:27000);i++){
    const x=random()*96-33,z=random()*58-29,y=ground(x,z)
    if(y<waterline(x)+.35||Math.max(Math.abs(x),Math.abs(z))<2.85||trailMargin(x,z)<.72)continue
    const lush=cover(x,z)
    if(random()>lush+.18)continue
    const h=.12+random()*.29+lush*.19
    const c=.18+.42*random()
    reeds(x,y-.07,z,h*1.28,h,h*1.28,random()*6,tint.setRGB(c*.8,c*.95,c*.48))
  }
  // Taller plants and bushes form irregular groups above the water.
  for(let i=0;i<12300;i++){
    const x=random()*149-50,z=random()*109-74,y=ground(x,z)
    const wet=y-waterline(x)
    if(wet<.07||wet>8+4*noise(x*.27,z*.27)||noise(x*.24,z*.24)<-.19)continue
    const h=.18+random()*.63
    for(let j=0;j<4;j++){
      const u=x+random()-.5,v=z+random()-.5
      tufts[j%2](u,ground(u,v)-.13,v,h*2,h,1,random()*Math.PI,tint.setRGB(1.21,1.17,.74))
    }
  }

  // Irregular broadleaf crowns. Each branch and its leaves occupy real depth.
  const leaves=[],greens=[]
  for(let i=0;i<280;i++){
    const a=random()*6.28,b=random()*2-1,r=.72+random()*.26
    const x=Math.cos(a)*Math.sqrt(1-b*b)*r,z=Math.sin(a)*Math.sqrt(1-b*b)*r
    const u=random()*.21+.15,w=u*Math.cos(a),d=u*Math.sin(a)
    leaves.push(x,b+u,z,x+d,b-.06,z-w,x-w,b-u,z-d,x-d,b-.06,z+w)
    const light=(.46+.31*b)*(.6+random()*.85)
    for(const f of [1.2,1,.57,1])greens.push(light*f,light*f,light*f)
  }
  const foliageGeo=new T.BufferGeometry()
  foliageGeo.setAttribute('position',new T.Float32BufferAttribute(leaves,3))
  foliageGeo.setAttribute('color',new T.Float32BufferAttribute(greens,3))
  const indices=[]
  for(let i=0;i<leaves.length/3;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
  foliageGeo.setIndex(indices)
  foliageGeo.computeVertexNormals()
  const crown=batch(foliageGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,alphaToCoverage:true}),small?250:500)
  const branch=batch(new T.CylinderGeometry(.035,.12,1,5),new T.MeshLambertMaterial({color:0x574132}),500)
  const tree=(x,z,h)=>{
    const base=ground(x,z)-.18
    if(base<waterline(x)+.4)return
    const tone=random()*.056+.19
    for(let i=0;i<5;i++){
      const angle=i*2.4+x
      const spread=i===0?0:h*(.16+.19*random())
      const height=h*(i===0 ? .78:.45+random()*.24)
      const width=h*(.14+.15*random())
      const col=tint.setHSL(tone,.33+random()*.26,.115+random()*.13)
      crown(x+Math.sin(angle)*spread,base+height,z+Math.cos(angle)*spread,width,width*1.17,width,angle,col,.33)
      branch(x+Math.sin(angle)*spread*.5,base+height*.5,z+Math.cos(angle)*spread*.5,h*.19,Math.hypot(height,spread),h*.19,angle,null,Math.atan2(spread,height))
    }
  }
  for(const [x,z,h] of [[-6,-9,2.1],[-3,-10,2.6],[3,6,2.3],[6,9,3.4],[11,-6,2.6],[19,-5,2],[23,13,5],[25,18,4],[32,21,6],[52,-5,6],[41,-15,3]])tree(x,z,h)
  for(let i=0;i<(small?39:89);i++){
    const x=random()*178-52,z=random()*175-102
    const edge=ground(x,z)-waterline(x)
    if(edge>1&&edge<7)tree(x,z,1.7+random()*4.6)
    else if(Math.abs(z)>29&&x>8)tree(x,z,1.7+random()*4.4)
  }

  // Tufts at the boundary of the pasture soften the transition to distant cover.
  for(let i=0;i<(small?2700:6800);i++){
    const x=random()*166-48,z=random()*115-73
    const y=ground(x,z)
    if(y<waterline(x)+.8||Math.abs(z)<14||noise(x*.08,z*.08)<.07)continue
    const h=.14+random()*.51
    tufts[i%2](x,y-.08,z,h*2.45,h,1,random()*3.14,tint.setRGB(1.08,1.08,.8))
  }
  const rockGeo=new T.IcosahedronGeometry(1,1)
  const v=rockGeo.attributes.position
  for(let i=0;i<v.count;i++){
    const f=1+.29*noise(v.getX(i)*3,v.getY(i)*4)
    v.setXYZ(i,v.getX(i)*f,v.getY(i)*f,v.getZ(i)*f)
  }
  rockGeo.computeVertexNormals()
  const rock=batch(rockGeo,new T.MeshStandardMaterial({roughness:.95}),3200)
  for(let i=0;i<14500;i++){
    const x=random()*179-65,z=random()*120-60,y=ground(x,z)
    const edge=Math.abs(y-waterline(x))
    if(edge>1.8 && random()>.036)continue
    const s=(.09+random()**3*.72)*(edge>1.8 ? .43:1.22)
    tint.setHSL(.075+random()*.06,.06+random()*.13,.085+random()*.13)
    rock(x,y-.1*s,z,s*1.24,s*.7,s,random()*6,tint,random()*.77)
  }
}

export async function meadow(root,heights,grass,photo,scene){
  const loader=new T.TextureLoader().setPath(folder)
  const load=async file=>{
    const t=await loader.loadAsync(file)
    if(!file.endsWith('.png'))t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=4
    return t
  }
  const [plants,leafy,track,hdr,...maps]=await Promise.all([
    new GLTFLoader().loadAsync(folder+'meadow.glb'),
    load('leafy_grass.jpg'),load('grass_path_2.jpg'),
    new HDRLoader().loadAsync(folder+'table_mountain_1_puresky.hdr'),
    ...['grass_medium_01','shrub_03','flower_gazania'].map(n=>Promise.all([load(n+'.jpg'),load(n+'-alpha.png')]))
  ])
  hdr.mapping=T.EquirectangularReflectionMapping
  scene.environment?.dispose()
  scene.background=scene.environment=hdr
  scene.environmentIntensity=.19
  scene.backgroundIntensity=.92
  scene.backgroundRotation.y=1.94
  field(root,heights,grass,leafy,track,photo)
  let seed=412
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  scatter(root,plants.scene,maps,sampler(heights),random,window.innerWidth<700)
}
