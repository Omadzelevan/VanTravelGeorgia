import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { destinations, smallPhoto } from '../../data/destinations'
import { Link } from 'react-router-dom'

const labels={
  en:['Explore the map','Svan tower','Explore in 3D','Close','Rotate left','Rotate right','Reset','Loading…','3D unavailable. Close to see the photo.','Discover Georgia','View tour','Browse tours','Drag to rotate','Relief map of Georgia'],
  ge:['აღმოაჩინე რუკაზე','სვანური კოშკი','ნახე 3D-ში','დახურვა','მარცხნივ','მარჯვნივ','საწყისი ხედი','იტვირთება…','3D ვერ ჩაიტვირთა. ფოტოს სანახავად დახურე ფანჯარა.','აღმოაჩინე საქართველო','ტურის ნახვა','ყველა ტური','დაატრიალე თითით ან მაუსით','საქართველოს რელიეფური რუკა'],
  ar:['استكشف الخريطة','برج سفانيتي','استكشف بالأبعاد الثلاثة','إغلاق','تدوير لليسار','تدوير لليمين','إعادة ضبط','جارٍ التحميل…','العرض ثلاثي الأبعاد غير متاح. أغلق للعودة إلى الصورة.','اكتشف جورجيا','عرض الجولة','جميع الجولات','اسحب للتدوير','خريطة تضاريس جورجيا']
}

function Viewer({terrain,close,l}){
  const host=useRef(null), viewer=useRef(null), dialog=useRef(null)
  const [state,setState]=useState(7)
  useEffect(()=>{
    let active=true
    const modal=dialog.current
    modal.showModal()
    const fail=()=>{if(active)setState(8)}
    import('./scene').then(({mountScene})=>{
      if(active)viewer.current=mountScene(host.current,terrain,()=>setState(12),fail)
    }).catch(fail)
    return ()=>{active=false;viewer.current?.close();modal.close()}
  },[terrain])
  return <dialog className="scene" ref={dialog} onCancel={close} aria-label={l[terrain?13:1]}>
    <header><strong>{l[terrain?13:1]}</strong><button onClick={close}>{l[3]} ×</button></header>
    <div ref={host} className="viewport" />
    <p role="status">{l[state]}</p>
    <div dir="ltr"><button aria-label={l[4]} onClick={()=>viewer.current?.rotate(-.45)}>↶</button>
      <button onClick={()=>viewer.current?.reset()}>{l[6]}</button>
      <button aria-label={l[5]} onClick={()=>viewer.current?.rotate(.45)}>↷</button></div>
  </dialog>
}
export function ModelButton({terrain=false}){
  const {language}=useLanguage()
  const [open,setOpen]=useState(false)
  const l=labels[language]
  return <><button className="model-btn" aria-label={terrain ? l[13]+" · 3D" : undefined} onClick={()=>setOpen(true)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 2 22 7.5V17L12 22 2 17V7.5Z M2 7.5 12 13 22 7.5M12 13V22"/></svg>{terrain?'3D':l[1]+' · '+l[2]}</button>
    {open && <Viewer terrain={terrain} l={l} close={()=>setOpen(false)}/>}</>
}

const pins=[[69.23,37.07],[88.02,77.6],[25.19,76.44],[45.37,26.83],[71.58,74.89]]
export function Explore({tours}){
  const {language}=useLanguage()
  const l=labels[language]
  const [index,setIndex]=useState(3)
  const place=destinations[index]
  const name=d=>d[language] || d.name
  const tour=tours.find(t=>place.gallery.includes(t.image) || t.gallery?.some(url=>place.gallery.includes(url)) ||
    [place.name,place.ar,place.ge].some(n=>(t.title+' '+t.location).toLowerCase().includes(n.toLowerCase())))
  const [x,y]=pins[index]
  return <section className="atlas" id="map">
    <div className="atlas-info">
      <span>{l[0]}</span>
      <h2>{name(place)}</h2>
      <img loading="lazy" src={smallPhoto(place.gallery[0])} alt=""/>
      <div>{index===3 && <ModelButton/>}
      {tour ? <Link to={'/tour/'+tour.id+'?lang='+(language==='ge'?'ka':language)}>{l[10]} ↗</Link> : <a href="#tours">{l[11]} ↓</a>}</div>
    </div>
    <div className="relief" dir="ltr" role="group" aria-label={l[13]}>
      <img src="/images/relief.webp" alt={l[13]} loading="lazy"/>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path key={index} d={index===4?'':`M71.58 74.89 Q${(71.58+x)/2} ${Math.min(y,75)-20} ${x} ${y}`} pathLength="1"/>
      </svg>
      {destinations.map((d,i)=><button key={d.name} style={{left:pins[i][0]+'%',top:pins[i][1]+'%'}} aria-pressed={i===index} onClick={()=>setIndex(i)}><span>{name(d)}</span></button>)}
      <ModelButton terrain/>
    </div>
  </section>
}
