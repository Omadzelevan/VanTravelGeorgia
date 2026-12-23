import {createServer} from 'vite'
import {toursData} from '../src/data/tours.js'
import {localizeTour} from '../src/utils/localizeTour.js'
const server = await createServer({ configFile:false, server:{host:'127.0.0.1',port:5190,strictPort:true},esbuild:{jsx:'automatic'},plugins:[{name:'demo',configureServer(server){
  server.middlewares.use('/api',(req,res)=>{
    const url=new URL(req.url,'http://localhost')
    res.setHeader('Content-Type','application/json')
    if(req.method!=='GET'){res.statusCode=503;res.end(JSON.stringify({success:false,message:'Read-only preview'}));return}
    const tours=toursData.map(t=>localizeTour({...t,demo:true,currency:'USD'},url.searchParams.get('language')))
    res.end(JSON.stringify({success:true,...(url.pathname==='/tours'?{tours}:{settings:{},reviews:[],posts:[]})}))
  })
}}]})
await server.listen()
server.printUrls()
