import {readFile,writeFile,readdir} from 'node:fs/promises'
const read=file=>readFile('dist/'+file,'utf8')
let html=await read('index.html')
let css=await read(html.match(/href="\.\/(assets\/[^"]+css)"/)[1])
let js=await read(html.match(/src="\.\/(assets\/[^"]+js)"/)[1])
// Keep normal hosting cacheable and lazy. The portable edition embeds every resource.
for(const file of await readdir('dist/assets')){
 const mime={webp:'image/webp',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf'}[file.split('.').pop()]
 if(!mime)continue
 const data='data:'+mime+';base64,'+(await readFile('dist/assets/'+file)).toString('base64')
 for(const prefix of ['./assets/','/assets/','assets/','./','']){
  js=js.replaceAll(prefix+file,data)
  css=css.replaceAll(prefix+file,data)
 }
}
html=html.replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="module".*?<\/script>/,()=>'<script type="module">\n'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
let notices=await read('licenses.md')
if(!notices.includes('SIL OPEN FONT LICENSE')) {
 notices+='\n\n'+await readFile('node_modules/@fontsource/ibm-plex-mono/LICENSE','utf8')
 await writeFile('dist/licenses.md',notices)
}
html=html.replace('</body>',()=>'<script type="text/plain" id="third-party-licenses">'+notices.replace(/<\/script/gi,'<\\/script')+'</script></body>')
await writeFile('Type-in-Motion.html',html)
