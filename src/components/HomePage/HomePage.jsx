import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  // Déclaration des états pour le texte de bienvenue et l'état de chargement
  const [welcomeText, setWelcomeText] = useState("Je code la nuit.");
  const [loading, setLoading] = useState(false);

  // useEffect pour changer le texte de bienvenue toutes les 5 secondes
  useEffect(() => {
    // Liste des textes de bienvenue à alterner
    const texts = ["Je code la nuit.", "Je pense en couleurs."];
    let index = 0;

    // Intervalle pour changer le texte
    const interval = setInterval(() => {
      setLoading(true); // Déclencher l'état de chargement
      setTimeout(() => {
        // Changer l'index pour alterner les textes
        index = (index + 1) % texts.length;
        setWelcomeText(texts[index]); // Mettre à jour le texte de bienvenue
        setLoading(false); // Terminer l'état de chargement
      }, 500); // Durée de l'effet de chargement
    }, 5000); // Changer le texte toutes les 5 secondes

    // Nettoyer l'intervalle quand le composant est démonté
    return () => clearInterval(interval);
  }, []);

  // Descriptions pour la section "About Me"
  const description1 = `Bonjour ! Je suis Wesley Abdoul, un développeur passionné par l'apprentissage de nouvelles technologies. J'aborde mon travail avec rigueur et détermination, combinant technologie et art grâce à une sensibilité artistique prononcée. J'aime relever des défis et créer des solutions innovantes.`;
  const description2 = `Grâce à mes projets, j'ai acquis des compétences en HTML, CSS, JavaScript et React, ainsi que dans des outils modernes de développement web. J'ai développé des compétences en design responsive, animations CSS, manipulation du DOM et gestion de l'état avec React. Mon parcours m'a également enseigné des techniques essentielles en SEO, optimisation des performances, débogage et refactorisation de code.`;
  const description3 = `Dans mon portfolio, vous trouverez une sélection de mes projets qui illustrent mes compétences et mon parcours. N'hésitez pas à explorer et à me contacter pour toute question ou opportunité. Je suis toujours ouvert à de nouvelles expériences et à l'apprentissage continu.`;

  return (
    <div className="homepage">
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">Atelier nocturne — Wesley Abdoul</span>
            <h1 className={loading ? "fade-out" : "fade-in"}>
              {welcomeText} <span className="wave" aria-hidden="true">👋</span>
            </h1>
            <p className="hero-lede">
              Développeur front-end — j&apos;assemble des interfaces nettes et je
              soigne les détails qu&apos;on ne remarque qu&apos;à l&apos;usage.
            </p>
            <Link className="btn" to="/projects">Voir mes projets</Link>
          </div>
          <figure className="hero-figure">
            <img src="./images/coding.png" alt="Illustration d'un développeur au travail" />
          </figure>
        </section>

        <section className="about" id="about">
          <div className="about-heading">
            <span className="eyebrow">À propos</span>
            <h2>Rigueur d&apos;ingénieur, regard d&apos;artiste.</h2>
          </div>
          <div className="about-body">
            <div className="about-text">
              <p>{description1}</p>
              <p>{description2}</p>
              <p>{description3}</p>
            </div>
            <figure className="about-portrait">
              <img src="./images/portrait.webp" alt="Portrait de Wesley Abdoul" />
            </figure>
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
