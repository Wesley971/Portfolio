import { useEffect } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import Work from './components/Work'
import Method from './components/Method'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { setupMotion } from './motion/setupMotion'

export default function App() {
  // the motion layer reads the rendered page once and undoes everything on unmount
  useEffect(() => setupMotion(), [])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Work />
        <Method />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
