import {landscape} from './village'
import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// Re-opening a tour should reuse the already downloaded GLB/texture bytes.
// The scene itself is still disposed on close, so GPU memory is not retained.
THREE.Cache.enabled=true
const gltfLoader=new GLTFLoader()
let meshoptReady
// Meshopt decoding needs WebAssembly and blob workers. If the browser or a
// strict CSP blocks either, use the full uncompressed GLB for that landmark.
async function loadModel(name){
  if(name==='Chazhashi')return gltfLoader.loadAsync('/models/Chazhashi.glb')
  try{
    meshoptReady??=import('three/addons/libs/meshopt_decoder.module.js').then(async({MeshoptDecoder})=>{
      if(!MeshoptDecoder.supported)throw new Error('Meshopt decoding unsupported')
      await MeshoptDecoder.ready
      gltfLoader.setMeshoptDecoder(MeshoptDecoder)
    })
    await meshoptReady
    return await gltfLoader.loadAsync('/models/optimized/'+name+'.glb')
  }catch(error){
    console.warn('Optimized model unavailable, loading full GLB',name)
    return gltfLoader.loadAsync('/models/'+name+'.glb')
  }
}
const landmarkViews=[
  [{azimuth:-.32,elevation:.47,zoom:.82},{azimuth:.82,elevation:.34,zoom:1.08},{azimuth:2.2,elevation:.28,zoom:1.28}],
  [{azimuth:-.4,elevation:.42,zoom:.8},{azimuth:.62,elevation:.3,zoom:1.02},{azimuth:1.8,elevation:.26,zoom:1.22}],
  [{azimuth:-.55,elevation:.34,zoom:.8},{azimuth:.45,elevation:.3,zoom:1.05},{azimuth:1.9,elevation:.25,zoom:1.2}],
  [{azimuth:-.2,elevation:.42,zoom:.72},{azimuth:.7,elevation:.3,zoom:.92},{azimuth:2.1,elevation:.24,zoom:1.12}],
  [{azimuth:-.4,elevation:.38,zoom:.78},{azimuth:.65,elevation:.3,zoom:1.02},{azimuth:1.85,elevation:.24,zoom:1.2}]
]

export function mountScene(host, ready, fail, index) {
  const [name,x,y,z,height,span,fit]=[
    ['Gergeti',-22,15,38,7,42,1.08],
    ['Kakheti',2.6,2.1,5.6,1.05,11,1.09],
    ['Batumi',-110,88,154,65,142,.36],
    ['Chazhashi',-28,10.3,10,8.9,81,.57],
    ['Tbilisi',56,33,107,6,125,1.42]
  ][index]
  const distance=Math.hypot(x,y-height,z)
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  host.append(renderer.domElement)
  const scene = new THREE.Scene()
  scene.background=new THREE.Color(0xbddbed)
  scene.fog=new THREE.FogExp2(index===3?0xe6d5b8:0xc3d9ea,[.00016,.00034,.00115,.00032,.00135][index])
  const camera = new THREE.PerspectiveCamera(48,1,index===1 ? .045 : .32,33000)
  if(index===3){
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.08
  }
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  sunSetup()
  function sunSetup(){
    const key=new THREE.DirectionalLight(0xffe7c4,2.84)
    key.position.set(-.87,1,.67).multiplyScalar(span*1.45)
    if(index===3){
      key.position.set(.42,.6,1).multiplyScalar(span*1.6)
      key.intensity=4.6
      key.color.set(0xffd7a3)
      key.shadow.radius=5
      key.shadow.intensity=.62
      key.shadow.normalBias=span*.001
    }
    key.castShadow=true
    const resolution=index===3?2048:1536
    key.shadow.mapSize.set(resolution,resolution)
    key.shadow.normalBias=index===3?span*.001:span*.00077
    key.shadow.bias=-.00035
    Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:1,far:span*4})
    key.shadow.camera.updateProjectionMatrix()
    scene.add(key)
    if(index===3){
      const fill=new THREE.DirectionalLight(0xb9cdf0,.3)
      fill.position.set(-.8,.45,-.4).multiplyScalar(span*1.5)
      scene.add(fill)
    }
  }
  const controls = new OrbitControls(camera,renderer.domElement)
  controls.enablePan=false
  controls.enableZoom=true
  controls.minDistance=distance*.43
  controls.maxDistance=distance*5
  controls.maxPolarAngle=Math.PI*.49
  controls.minPolarAngle=Math.PI*.17
  controls.target.set(0,height,0)
  scene.add(new THREE.HemisphereLight(0xffedd6,index===3?0x8d9366:0xc4b490,index===3?1.22:2.05))
  let animation=0
  let idleAnimation=0
  let idleLast=0
  const idleAxis=new THREE.Vector3(0,1,0)
  const allowIdle=!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function stop(){
    cancelAnimationFrame(animation)
    animation=0
  }
  function stopIdle(){
    cancelAnimationFrame(idleAnimation)
    idleAnimation=0
  }
  function idle(now){
    if(!allowIdle||disposed)return
    if(!idleLast)idleLast=now
    const delta=Math.min(.05,(now-idleLast)/1000)
    idleLast=now
    for(const object of animatedObjects)object.userData.animate(now*.001)
    camera.position.sub(controls.target).applyAxisAngle(idleAxis,delta*.055).add(controls.target)
    controls.update()
    render()
    idleAnimation=requestAnimationFrame(idle)
  }
  controls.addEventListener('start',()=>{stop();stopIdle()})
  function fly(){
    stopIdle()
    if(animation){stop();return}
    const start=performance.now()
    const angle=controls.getAzimuthalAngle()
    const elevation=Math.PI/2-controls.getPolarAngle()
    const radius=controls.getDistance()
    const tick=now=>{
      const t=(now-start)/1000
      const blend=THREE.MathUtils.smoothstep(t,0,5)
      const a=index===3 ? angle+.35*Math.sin(.19*t)-.48*(1-Math.cos(.19*t)) : angle+.16*t+.13*Math.sin(.32*t)
      const r=THREE.MathUtils.lerp(radius,distance*Math.max(1,fit/camera.aspect)*(1+.25*Math.sin(.36*t)),blend)
      const pitch=THREE.MathUtils.lerp(elevation,index===3 ? .28-.16*Math.cos(.23*t) : .35+.24*Math.sin(.34*t),blend)
      camera.position.setFromSphericalCoords(r,Math.PI/2-pitch,a).add(controls.target)
      controls.update()
      animation=requestAnimationFrame(tick)
    }
    animation=requestAnimationFrame(tick)
  }
  let disposed=false, model
  const animatedObjects=[]
  const render=()=>{ if (!disposed) renderer.render(scene,camera) }
  function reset(){
    stop()
    camera.position.set(x,y,z)
    camera.position.sub(controls.target).multiplyScalar(Math.max(1,fit/camera.aspect)).add(controls.target)
    controls.update()
    render()
  }
  function focus(slot){
    const preset=landmarkViews[index]?.[slot]
    if(!preset)return
    stop();stopIdle()
    camera.position.setFromSphericalCoords(distance*preset.zoom,Math.PI/2-preset.elevation,preset.azimuth).add(controls.target)
    controls.update();render()
  }
  const resize=new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=host
    if(!h || !w)return
    renderer.setSize(w,h)
    camera.aspect=w/h
    if(index===3)camera.setViewOffset(w,h,-w*(camera.aspect>1.3 ? .145:.04),0,w,h)
    camera.updateProjectionMatrix()
    reset()
  })
  resize.observe(host)
  controls.addEventListener('change',render)
  renderer.domElement.addEventListener('webglcontextlost',fail)
  function dispose(root){
    root.traverse(node=>{
      if(node.isInstancedMesh)node.dispose()
      node.geometry?.dispose()
      node.material?.map?.dispose()
      node.material?.displacementMap?.dispose()
      node.material?.dispose()
    })
  }
  async function load(){
    // Village batching needs named materials and float positions. The generic
    // optimized Chazhashi asset merges these into a quantized palette mesh.
    model=(await loadModel(name)).scene
    if(disposed){dispose(model);return}
    model=await landscape(model,index===3?"ushguli":name,scene)
    if(disposed){dispose(model);scene.environment?.dispose();return}
    renderer.shadowMap.needsUpdate=true
    scene.add(model)
    scene.traverse(object=>{if(typeof object.userData.animate==='function')animatedObjects.push(object)})
    reset()
    if(allowIdle)idleAnimation=requestAnimationFrame(idle)
    ready()
  }
  load().catch(error=>{if(!disposed){console.error(error);fail()}})
  return {
    rotate(step){
      stop()
      const point=camera.position.sub(controls.target)
      point.applyAxisAngle(new THREE.Vector3(0,1,0),step).add(controls.target)
      controls.update()
    },
    reset,fly,focus,
    close(){
      disposed=true
      stop()
      stopIdle()
      scene.traverse(o=>o.shadow?.dispose())
      resize.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('webglcontextlost',fail)
      renderer.domElement.remove()
      dispose(scene)
      scene.environment?.dispose()
      renderer.dispose()
    }
  }
}
