import Words from './Words'

export default function Method() {
  return (
    <section className="path" id="parcours" aria-labelledby="parcours-titre">
      <div className="wrap">
        <div className="mo-lt" data-liquid>
          <h2 className="mo-lt__type" id="parcours-titre"><Words text="Comprendre avant de coder." /></h2>
        </div>
        <p className="path__lead">Ma façon de travailler, la même sur chaque projet, du ticket à la mise en ligne.</p>
        <ol className="steps">
          <li>
            <h3>Comprendre</h3>
            <p>Chaque fonctionnalité part d'un ticket, des questions que personne n'a encore posées et d'un plan validé avant la première ligne.</p>
          </li>
          <li>
            <h3>Construire</h3>
            <p>TypeScript de bout en bout&nbsp;: React côté écran, NestJS et Prisma côté serveur, React Native pour le mobile.</p>
          </li>
          <li>
            <h3>Livrer</h3>
            <p>Des commits courts et relus, des tests là où ça compte, Docker, et un README qu'on lit en deux minutes.</p>
          </li>
        </ol>
        <details className="more">
          <summary><span>Parcours et formation</span><i aria-hidden="true" /></summary>
          <dl className="facts">
            <dt className="rule">Formation</dt>
            <dd className="rule">Titre professionnel Concepteur développeur d'applications, niveau 6, après la formation Développeur intégrateur web d'OpenClassrooms.</dd>
            <dt className="rule">Avant</dt>
            <dd className="rule">Neuf ans à la SNCF.</dd>
          </dl>
        </details>
      </div>
    </section>
  )
}
