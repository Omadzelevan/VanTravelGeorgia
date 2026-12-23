import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'

// Coordinates in percent of the Web Mercator crop used by both the poster and the mesh.
export const points=[[69.23,37.07],[88.02,77.6],[25.19,76.44],[45.37,26.83],[71.58,74.89]]
const routeStops = [
  [[70.6,63],[70.8,55],[69.3,49]],
  [[77,73],[81,76],[85,79]],
  [[61,70],[54,67],[49,66],[43,60],[35,59],[28,63],[26,69]],
  [[61,70],[54,67],[49,66],[43,60],[35,59],[29,50],[33,40],[39,30],[41.5,25]],
  []
]

export function createAtlas(host,onReady,onFail){
  const canvas = document.createElement('canvas')
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8))
  host.prepend(canvas)
  const pins=[...host.querySelectorAll('[data-place]')]
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(31,1,.1,160)
  const controls=new OrbitControls(camera,canvas)
  controls.maxPolarAngle=1.10
  controls.minPolarAngle=.05
  controls.enablePan=false
  controls.enableZoom=false
  controls.maxAzimuthAngle=.84
  controls.minAzimuthAngle=-.84
  const loader=new THREE.TextureLoader()
  let closed=false, raf=0, selected=3, base=24, route, locations, heightAt, mesh, radius=1
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const destination = new THREE.Vector3()
  const offset = new THREE.Vector3()
  const tmp = new THREE.Vector3()
  const display=()=>{
    if(closed || !locations)return
    renderer.render(scene,camera)
    locations.forEach((v,i)=>{
      tmp.copy(v).project(camera)
      const x=50+50*tmp.x,y=50-50*tmp.y
      pins[i].style.left=x+'%'
      pins[i].style.top=y+'%'
      pins[i].style.visibility=x<2||x>98||y<3||y>96?'hidden':'visible'
    })
  }
  function stop(){cancelAnimationFrame(raf)}
  function move(to,ratio,reset=false){
    if(!locations)return
    stop()
    radius=ratio
    const start=performance.now(),pos=camera.position.clone(),pivot=controls.target.clone()
    destination.copy(to)
    if(reset) offset.set(0,.827,.562)
    else offset.subVectors(camera.position,controls.target).normalize()
    offset.multiplyScalar(base*ratio).add(to)
    const tick=now=>{
      const t=reduced.matches?1:Math.min(1,(now-start)/950)
      const u=t*t*(3-2*t)
      controls.target.lerpVectors(pivot,destination,u)
      camera.position.lerpVectors(pos,offset,u)
      controls.update()
      if(t<1)raf=requestAnimationFrame(tick)
    }
    tick(start)
  }
  const center=new THREE.Vector3(0,.22,.22)
  function resize(){
    if(!host.clientWidth || !host.clientHeight)return
    stop()
    camera.aspect=host.clientWidth/host.clientHeight
    base= Math.max(19,44/camera.aspect)
    renderer.setSize(host.clientWidth,host.clientHeight,false)
    camera.updateProjectionMatrix()
    radius=1
    controls.target.copy(center)
    camera.position.set(0,.827*base,.562*base).add(center)
    controls.update()
    display()
  }
  function updateRoute(){
    if(!locations)return
    if(route){
      scene.remove(route)
      route.geometry.dispose()
      route.material.dispose()
      route=null
    }
    if(selected===4)return
    const nodes=[points[4],...routeStops[selected],points[selected]].map(([x,y])=>new THREE.Vector3(x,0,y))
    const samples=new THREE.CatmullRomCurve3(nodes).getPoints(180).map(({x,z})=>heightAt(x,z,.09))
    route=new THREE.Line(new THREE.BufferGeometry().setFromPoints(samples),new THREE.LineDashedMaterial({color:0xffdb8b,dashSize:.11,gapSize:.055,depthTest:false}))
    route.computeLineDistances()
    route.renderOrder=3
    scene.add(route)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  controls.addEventListener('start',stop)
  controls.addEventListener('change',display)
  canvas.addEventListener('webglcontextlost',onFail)
  async function init(){
    const [map,dem]=await Promise.all(['relief.webp','elevation.png'].map(file=>loader.loadAsync('/images/'+file)))
    if(closed){map.dispose();dem.dispose();return}
    const {width:w,height:h}=dem.image
    const tmpCanvas=document.createElement('canvas')
    tmpCanvas.width=w;tmpCanvas.height=h
    const ctx=tmpCanvas.getContext('2d')
    ctx.drawImage(dem.image,0,0)
    const elevations=ctx.getImageData(0,0,w,h).data
    dem.dispose()
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(map.image,0,0,w,h)
    const mask=ctx.getImageData(0,0,w,h).data
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
    const geometry=new THREE.PlaneGeometry(20,10.16,w-1,h-1)
    const position=geometry.attributes.position
    const elevation=i=>elevations[i*4]*.00445
    for(let i=0;i<position.count;i++)position.setZ(i,elevation(i))
    heightAt=(x,y,lift=0)=>new THREE.Vector3((x-50)*.2,elevation(Math.round(y*(h-1)/100)*w+Math.round(x*(w-1)/100))+lift,(y-50)*.1016)
    // Clip the grid at the shoreline and national boundary. Extend the outer edge to the base.
    const indices=[],walls=[],edges=[]
    const inside=i=>mask[i*4+3]>112
    function wall(i,j){
      const ax=position.getX(i),az=-position.getY(i),bx=position.getX(j),bz=-position.getY(j)
      const a=[ax,elevation(i),az],b=[bx,elevation(j),bz],c=[ax,-.34,az],d=[bx,-.34,bz]
      walls.push(...a,...b,...c,...b,...c,...d)
      edges.push(...a,...b)
    }
    for(let y=1;y<h-2;y++) for(let x=1;x<w-2;x++){
      const i=y*w+x
      if(!inside(i))continue
      indices.push(i,i+w,i+1,i+1,i+w,i+w+1)
      if(!inside(i-1))wall(i,i+w)
      if(!inside(i+1))wall(i+1,i+1+w)
      if(!inside(i-w))wall(i,i+1)
      if(!inside(i+w))wall(i+w,i+w+1)
    }
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide}))
    mesh.rotation.x=-Math.PI/2
    const border=new THREE.BufferGeometry()
    border.setAttribute('position',new THREE.Float32BufferAttribute(walls,3))
    const line=new THREE.BufferGeometry()
    line.setAttribute('position',new THREE.Float32BufferAttribute(edges,3))
    scene.add(mesh,new THREE.Mesh(border,new THREE.MeshBasicMaterial({color:0x32473f,side:THREE.DoubleSide})),
      new THREE.LineSegments(line,new THREE.LineBasicMaterial({color:0xffdf9f,transparent:true,opacity:.53})))
    const sun=new THREE.DirectionalLight(0xffedd3,1.44)
    sun.position.set(-9,14,-7)
    scene.add(sun,new THREE.HemisphereLight(0xffffff,0xbbd9eb,2.46))
    locations=points.map(([x,y])=>heightAt(x,y,.08))
    updateRoute()
    resize()
    onReady()
  }
  init().catch(()=>{if(!closed)onFail()})
  return {
    focus(i){
      selected=i
      if(!locations)return
      updateRoute()
      display()
      move(locations[i].clone().multiplyScalar(.62),.58,true)
    },
    zoom(factor){
      if(locations)move(locations[selected].clone().multiplyScalar(Math.min(1,(1-Math.max(.24,Math.min(1,radius*factor)))*1.6)),Math.max(.24,Math.min(1,radius*factor)))
    },
    reset(){move(center,1,true)},
    close(){
      closed=true
      stop()
      observer.disconnect()
      controls.dispose()
      scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
      canvas.removeEventListener('webglcontextlost',onFail)
      renderer.dispose()
      canvas.remove()
      pins.forEach(p=>{p.style.visibility='';p.style.left=points[p.dataset.place][0]+'%';p.style.top=points[p.dataset.place][1]+'%'})
    }
  }
}
