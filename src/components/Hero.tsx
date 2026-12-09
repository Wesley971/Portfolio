export default function Hero() {
  return (
    <section className="hero" id="accueil">
      <div className="hero__text">
        <p className="hero__role">Développeur full stack TypeScript</p>
        <h1 className="hero__name">
          <span className="ln"><span>Wesley</span></span>
          <span className="ln"><span className="ln2">Abdoul</span></span>
        </h1>
        <p className="hero__lead">
          Je construis des applications web de bout en bout, de l'interface React à l'API NestJS, jusqu'au conteneur Docker.
        </p>
        <p className="hero__links">
          <a className="btn" href="#projets">Voir les projets</a>
          <a className="link" href="https://github.com/Wesley971">GitHub</a>
        </p>
      </div>
      <div className="hero__bloom" data-bloom="hero" aria-hidden="true" />
    </section>
  )
}
