import {compile} from 'tailwindcss'
import {readFileSync, readdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const require=createRequire(import.meta.url)
const sheet=name=>readFileSync(require.resolve('tailwindcss/'+name+'.css'),'utf8')
// Use the Tailwind compiler directly. All components have static utility names.
export default function tailwind(){
 return {name:'motion-tailwind', enforce:'pre',
  async transform(_,id){
   if(!id.endsWith('utilities.css'))return
   const compiler=await compile('@layer theme, base, utilities;@layer theme{'+sheet('theme')+'}@layer base{'+sheet('preflight')+'}@layer utilities{@tailwind utilities;}')
   const tokens=new Set()
   for(const name of readdirSync('src',{recursive:true}).filter(x=>x.endsWith('.tsx'))){
    const file=resolve('src',name)
    this.addWatchFile(file)
    for(const token of readFileSync(file,'utf8').match(/[-\w:./%[\]#]+/g)||[])tokens.add(token)
   }
   return compiler.build([...tokens])
  }
 }
}
