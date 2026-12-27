import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles/utilities.css'
import './styles/global.css'
import './styles/scenes.css'
import './styles/mobile.css'
import App from './app/App'
import look from './art/look.webp'
import voice from './art/voice.webp'

async function preloadFonts(): Promise<boolean> {
  try {
    const [pressFace] = await Promise.all([
      document.fonts.load('700 100px Press'),
      document.fonts.load('500 12px "IBM Plex Mono"'),
    ])
    return Boolean(pressFace.length)
  } catch {
    return false
  }
}

for (const url of [look, voice]) {
  const image = new Image()
  image.src = url
}

preloadFonts().then((fontLoaded) => {
  createRoot(document.getElementById('root')!).render(<App fontLoaded={fontLoaded} />)
})
