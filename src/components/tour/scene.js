import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

export function mountScene(host, terrain, ready, fail) {
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  host.append(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(38,1,.1,180)
  const controls = new OrbitControls(camera,renderer.domElement)
  controls.enablePan=false
  controls.enableZoom=false
  controls.maxPolarAngle=Math.PI*.49
  controls.minPolarAngle=terrain ? .1 : Math.PI*.28
  controls.target.set(0,terrain?0:7.5,0)
  const sun = new THREE.DirectionalLight(0xffe6c9,3)
  sun.position.set(-10,16,8)
  scene.add(sun,new THREE.HemisphereLight(0xfff9f1,0xaeaca5,1.85))
  let disposed=false, model
  const render=()=>{ if (!disposed) renderer.render(scene,camera) }
  function reset(){
    camera.position.set(...(terrain?[0,22,18]:[16,14,28]))
    camera.position.sub(controls.target).multiplyScalar(terrain ? Math.max(1,1.24/camera.aspect) : Math.max(1,.57/camera.aspect)).add(controls.target)
    controls.update()
    render()
  }
  const resize=new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=host
    if(!h || !w)return
    renderer.setSize(w,h)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    reset()
  })
  resize.observe(host)
  controls.addEventListener('change',render)
  renderer.domElement.addEventListener('webglcontextlost',fail)
  function dispose(root){
    root.traverse(node=>{
      node.geometry?.dispose()
      node.material?.map?.dispose()
      node.material?.displacementMap?.dispose()
      node.material?.dispose()
    })
  }
  async function load(){
    if(terrain){
      const loader=new THREE.TextureLoader()
      const [map,displacementMap]=await Promise.all(['relief.webp','elevation.png'].map(file=>loader.loadAsync('/images/'+file)))
      map.colorSpace=THREE.SRGBColorSpace
      model=new THREE.Mesh(new THREE.PlaneGeometry(20,10.16,155,79),new THREE.MeshBasicMaterial({map,alphaTest:.45,side:THREE.DoubleSide}))
      const canvas=document.createElement('canvas')
      canvas.width=156
      canvas.height=80
      const ctx=canvas.getContext('2d')
      ctx.drawImage(displacementMap.image,0,0)
      const pixels=ctx.getImageData(0,0,156,80).data
      const positions=model.geometry.attributes.position
      for(let i=0;i<positions.count;i++) positions.setZ(i,pixels[4*i]/135)
      displacementMap.dispose()
      model.rotation.x=-Math.PI/2
    }else model=(await new GLTFLoader().loadAsync('/tower.glb')).scene
    if(disposed){dispose(model);return}
    scene.add(model)
    reset()
    ready()
  }
  load().catch(()=>{if(!disposed)fail()})
  return {
    rotate(step){
      const point=camera.position.sub(controls.target)
      point.applyAxisAngle(new THREE.Vector3(0,1,0),step).add(controls.target)
      controls.update()
    },
    reset,
    close(){
      disposed=true
      resize.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('webglcontextlost',fail)
      renderer.domElement.remove()
      dispose(scene)
      renderer.dispose()
    }
  }
}
