import { useEffect, useRef, useState } from 'react'
import Words from './Words'

const EMAIL = 'abdoulwes@gmail.com'

function CopyButton() {
  const [label, setLabel] = useState('Copier')
  const timer = useRef<number>()
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setLabel('Copié')
    } catch {
      setLabel("Sélectionnez l'adresse")
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLabel('Copier'), 2200)
  }
  return <button className="copy" type="button" onClick={copy}>{label}</button>
}

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-titre">
      <div className="wrap contact__in">
        <div>
          <h2 id="contact-titre"><Words text="Me contacter" /></h2>
          <p className="contact__lead">Développeur full stack, en remote ou en hybride. Si vous avez besoin de mes services, écrivez-moi.</p>
        </div>
        <ul className="ways">
          <li>
            <a href={`mailto:${EMAIL}`}><small>E-mail</small><strong>{EMAIL}</strong><span className="arr" aria-hidden="true">↗</span></a>
            <CopyButton />
          </li>
          <li>
            <a href="https://www.linkedin.com/in/wesley-abdoul-ab2b36313/"><small>LinkedIn</small><strong>Wesley Abdoul</strong><span className="arr" aria-hidden="true">↗</span></a>
          </li>
          <li>
            <a href="https://github.com/Wesley971"><small>GitHub</small><strong>Wesley971</strong><span className="arr" aria-hidden="true">↗</span></a>
          </li>
        </ul>
      </div>
    </section>
  )
}
