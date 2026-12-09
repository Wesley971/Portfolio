import { projects, type Project } from '../data/projects'

function Scene({ p, first }: { p: Project; first: boolean }) {
  const loading = first ? undefined : ('lazy' as const)
  if (p.scene === 'phones') {
    return (
      <figure className="pj__img scene scene--phones">
        {p.phones.map(s => (
          <div className="phone" key={s.src}><img src={s.src} alt={s.alt} loading={loading} /></div>
        ))}
      </figure>
    )
  }
  return (
    <figure className="pj__img scene">
      <div className="obj">
        <div className="win">
          <div className="win__bar" aria-hidden="true"><i /><i /><i /></div>
          <img src={p.win.src} alt={p.win.alt} loading={loading} />
        </div>
        {p.front && (
          <div className={p.front.kind}>
            <img src={p.front.src} alt={p.front.alt} loading={loading} />
          </div>
        )}
      </div>
    </figure>
  )
}

export default function Work() {
  return (
    <section className="work" id="projets" aria-labelledby="projets-titre">
      <div className="wrap work__head">
        <h2 id="projets-titre">Projets</h2>
        <p>Cinq projets, de la boutique en ligne au jeu de rôle qui tourne dans le navigateur. Chaque pétale de la fleur en porte un.</p>
      </div>

      <div className="stage">
        <div className="stage__bloom" data-bloom="slot" aria-hidden="true" />
        <ol className="stage__names" aria-label="Liste des projets">
          {projects.map((p, i) => (
            <li key={p.name}>
              <button type="button" aria-current={i === 0 ? 'true' : 'false'}>{p.name}</button>
            </li>
          ))}
        </ol>

        {projects.map((p, i) => (
          <article className="pj" key={p.name}>
            <Scene p={p} first={i === 0} />
            <div className={i === 0 ? 'pj__txt is-on' : 'pj__txt'}>
              <h3>{p.name}</h3>
              <p>{p.text}</p>
              <p className="pj__stack">{p.stack}</p>
              <p className="pj__links">
                {p.links.map(l => <a className="link" href={l.href} key={l.href}>{l.label}</a>)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
