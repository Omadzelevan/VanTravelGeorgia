import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { destinations, smallPhoto } from '../../data/destinations'
import { Link } from 'react-router-dom'

const labels={
  en:['Explore the map','','Explore in 3D','Close','Rotate left','Rotate right','Reset','Loading…','3D unavailable. Close to see the photo.','Discover Georgia','View tour','Browse tours','Drag to rotate','Relief map of Georgia'],
  ge:['აღმოაჩინე რუკაზე','','ნახე 3D-ში','დახურვა','მარცხნივ','მარჯვნივ','საწყისი ხედი','იტვირთება…','3D ვერ ჩაიტვირთა. ფოტოს სანახავად დახურე ფანჯარა.','აღმოაჩინე საქართველო','ტურის ნახვა','ყველა ტური','დაატრიალე თითით ან მაუსით','საქართველოს რელიეფური რუკა'],
  ar:['استكشف الخريطة','','استكشف بالأبعاد الثلاثة','إغلاق','تدوير لليسار','تدوير لليمين','إعادة ضبط','جارٍ التحميل…','العرض ثلاثي الأبعاد غير متاح. أغلق للعودة إلى الصورة.','اكتشف جورجيا','عرض الجولة','جميع الجولات','اسحب للتدوير','خريطة تضاريس جورجيا']
}

const landmarkLabels={
  en:[['Gergeti Trinity Church','Kazbek massif','Alpine valley'],['Qvevri vineyards','Sighnaghi ridge','Kakheti foothills'],['Black Sea coast','Batumi skyline','Ali & Nino'],['Svan towers','Chazhashi meadow','Enguri valley'],['Old Tbilisi','Narikala ridge','Mtkvari river']],
  ge:[['გერგეტის სამება','ყაზბეგის მასივი','ალპური ხეობა'],['ქვევრის ვენახები','სიღნაღის ქედი','კახეთის მთისწინეთი'],['შავი ზღვის სანაპირო','ბათუმის skyline','ალი და ნინო'],['სვანური კოშკები','ჩაჟაშის მინდორი','ენგურის ხეობა'],['ძველი თბილისი','ნარიყალას ქედი','მტკვარი']],
  ar:[['كنيسة غيرغيتي','كتلة كازبيك','الوادي الألبي'],['كروم القِوِڤري','مرتفعات سيغناغي','سفوح كاخيتي'],['ساحل البحر الأسود','أفق باتومي','علي ونينو'],['أبراج سفانيتي','مرج تشازاشي','وادي إنغوري'],['تبليسي القديمة','مرتفعات ناريكالا','نهر متكفاري']]
}
const landmarkHeading={en:'Scene landmarks',ge:'სცენის მთავარი ობიექტები',ar:'معالم المشهد'}

function Viewer({close,l,index}){
  const host=useRef(null), viewer=useRef(null), dialog=useRef(null)
  const [state,setState]=useState(7)
  const {language}=useLanguage()
  const flight={ge:'ფრენა / პაუზა',ar:'تحليق / إيقاف',en:'Fly / pause'}[language]
  const landmarks=landmarkLabels[language][index]||[]
  useEffect(()=>{
    let active=true
    const modal=dialog.current
    modal.showModal()
    const fail=()=>{if(active)setState(8)}
    import('./scene').then(({mountScene})=>{
      if(active)viewer.current=mountScene(host.current,()=>setState(12),fail,index)
    }).catch(fail)
    return ()=>{active=false;viewer.current?.close();modal.close()}
  },[index])
  return <dialog className="scene" ref={dialog} onCancel={close} aria-label={l[1]}>
    <header><strong>{l[1]}</strong><button onClick={close}>{l[3]} ×</button></header>
    <div ref={host} className="viewport" />
    <div className="scene-landmarks" aria-label={landmarkHeading[language]}>
      {landmarks.map((label,slot)=><button key={label} type="button" onClick={()=>viewer.current?.focus(slot)}>{label}</button>)}
    </div>
    <p role="status">{l[state]}{index===3 && <> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></>}</p>
    <div dir="ltr"><button aria-label={l[4]} onClick={()=>viewer.current?.rotate(-.45)}>↶</button>
      <button disabled={state!==12} onClick={()=>viewer.current?.fly()}>{flight}</button>
      <button onClick={()=>viewer.current?.reset()}>{l[6]}</button>
      <button aria-label={l[5]} onClick={()=>viewer.current?.rotate(.45)}>↷</button></div>
  </dialog>
}
const modelNames={
  ge:['გერგეტის სამება','კახეთის ვენახი','ანბანის კოშკი','ჩაჟაში · სვანური კოშკები','მშვიდობის ხიდი'],
  en:['Gergeti Trinity Church','Kakheti vineyard','Alphabet Tower','Chazhashi · Svan towers','Bridge of Peace'],
  ar:['كنيسة غيرغيتي','كروم كاخيتي','برج الحروف الأبجدية','تشاجاشي · أبراج سفانيتي','جسر السلام']
}
function matches(place,t){
  if(place.name==="Ushguli" && /ushguli|svaneti|სვანეთ|უშგულ|سفانيتي|أوشغولي/i.test([t.title,t.location,t.image,...(t.gallery||[])].join(" ")))return true
  return place.gallery.includes(t.image) || t.gallery?.some(url=>place.gallery.includes(url)) ||
    [place.name,place.ar,place.ge].some(n=>n && (t.title+' '+t.location).toLowerCase().includes(n.toLowerCase()))
}
export function ModelButton({index,tour}){
  const {language}=useLanguage()
  const [open,setOpen]=useState(false)
  const id=index ?? destinations.findIndex(d=>matches(d,tour))
  if(id<0)return null
  const l=[...labels[language]]
  l[1]=modelNames[language][id]
  return <><button className="model-btn" onClick={()=>setOpen(true)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 2 22 7.5V17L12 22 2 17V7.5Z M2 7.5 12 13 22 7.5M12 13V22"/></svg>{l[1]+' · '+l[2]}</button>
    {open && <Viewer index={id} l={l} close={()=>setOpen(false)}/>}</>
}

const pins=[[69.23,37.07],[88.02,77.6],[25.19,76.44],[45.37,26.83],[71.58,74.89]]
const instructions = {
  ge:['დაატრიალე რუკა ან აირჩიე ადგილი','მიახლოება','დაშორება','სქემატური მარშრუტი თბილისიდან','სვანეთის თავზე','გაშლა','შეკეცვა'],
  en:['Drag the map or pick a destination','Zoom in','Zoom out','Illustrative route from Tbilisi','Above Svaneti','Expand','Collapse'],
  ar:['اسحب الخريطة أو اختر وجهة','تكبير','تصغير','مسار تقريبي من تبليسي','فوق سفانيتي','توسيع','تصغير الخريطة']
}

function Atlas({index,select,name,l,language}){
  const host=useRef(null), api=useRef(null)
  const [ready,setReady]=useState(false)
  const [large,expand]=useState(false)
  const copy=instructions[language]
  useEffect(()=>{
    let closed=false
    const el=host.current
    const failed=()=>{
      if(closed)return
      api.current?.close()
      api.current=null
      setReady(false)
    }
    const lazy=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      lazy.disconnect()
      import('./terrain').then(({createAtlas})=>{
        if(!closed)api.current=createAtlas(el,()=>setReady(true),failed)
      }).catch(failed)
    },{rootMargin:'300px'})
    lazy.observe(el)
    return ()=>{closed=true;lazy.disconnect();api.current?.close();api.current=null}
  },[])
  useEffect(()=>{
    if(!large)return
    const escape=e=>{if(e.key==='Escape')expand(false)}
    document.addEventListener('keydown',escape)
    return ()=>document.removeEventListener('keydown',escape)
  },[large])
  const choose=i=>{
    select(i)
    api.current?.focus(i)
  }
  return <div className={'atlas-stage'+(large?' enlarged':'')} role="group" aria-label={l[13]}>
    <div className="atlas-bar">
      <span>{ready ? '3D · ' + copy[0] : l[13]}</span>
      <button aria-label={large?copy[6]:copy[5]} aria-expanded={large} onClick={()=>expand(!large)}>{large?'×':'⛶'}</button>
    </div>
    <div ref={host} className={'relief'+(ready?' active':'')} dir="ltr">
      {!ready && <img src="/images/relief.webp" alt={l[13]} loading="lazy"/>}
      {destinations.map((d,i)=><button key={d.name} data-place={i} style={{left:pins[i][0]+'%',top:pins[i][1]+'%'}} aria-pressed={i===index} onClick={()=>choose(i)}><span>{name(d)}</span></button>)}
    </div>
    <div className="atlas-tools">
      <span>{index!==4 ? copy[3] : name(destinations[index])}</span>
      {ready && <div dir="ltr">
        <button aria-label={copy[2]} onClick={()=>api.current.zoom(1.45)}>−</button>
        <button onClick={()=>api.current.reset()} aria-label={l[6]}>↺</button>
        <button aria-label={copy[1]} onClick={()=>api.current.zoom(.68)}>+</button>
      </div>}
    </div>
    <div className="atlas-choices">{destinations.map((d,i)=><button key={d.name} aria-pressed={index===i} onClick={()=>choose(i)}>{name(d)}</button>)}</div>
  </div>
}

export function Explore({tours}){
  const {language}=useLanguage()
  const l=labels[language]
  const [index,setIndex]=useState(3)
  const place=destinations[index]
  const name=d=>d[language] || d.name
  const tour=tours.find(t=>matches(place,t))

  return <section className="atlas" id="map">
    <div className="atlas-info">
      <span>{l[0]}</span>
      <h2>{name(place)}</h2>
      <img loading="lazy" src={smallPhoto(place.gallery[0])} alt=""/>
      <div><ModelButton key={index} index={index}/>
      {tour ? <Link to={'/tour/'+tour.id+'?lang='+(language==='ge'?'ka':language)}>{l[10]} ↗</Link> : <a href="#tours">{l[11]} ↓</a>}</div>
    </div>
    <Atlas index={index} select={setIndex} name={name} l={l} language={language}/>
  </section>
}
