import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const chips = [
  { ico: "🎮", lbl: "Gaming" },
  { ico: "⛩️", lbl: "Japon" },
  { ico: "🏋️", lbl: "CrossFit" },
];

const timeline = [
  {
    yr: "2023",
    ev: "Formation développement web",
    desc: "OpenClassrooms · Niveau 5 · Premiers projets",
  },
  {
    yr: "2024",
    ev: "Développeur freelance",
    desc: "Wakonnect · Clients réels · React · Node.js",
  },
  {
    yr: "2025",
    ev: "Développeur Full Stack",
    desc: "Alt Incubateur · Équipe · Agile · Lockr",
  },
  {
    yr: "2026",
    ev: "Prochaine équipe",
    desc: "Full Stack · CDI · Paris ou remote",
  },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Same grammar as Projects: two translateY layers scrub-linked to the section's
  // scroll range (photo slower, text faster), plus a scrubbed stagger for "Parcours".
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const parallaxRange = {
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      };

      gsap.to(photoRef.current, {
        y: -80,
        ease: "none",
        scrollTrigger: parallaxRange,
      });
      gsap.to(textRef.current, {
        y: -160,
        ease: "none",
        scrollTrigger: parallaxRange,
      });

      const rows = gsap.utils.toArray<HTMLElement>(
        ".tl-row",
        timelineRef.current,
      );
      gsap.timeline({
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 95%",
          end: "top 75%",
          scrub: true,
        },
      }).from(rows, {
        opacity: 0,
        y: 70,
        stagger: 0.1,
        ease: "none",
      });
    }, sectionRef.current ?? undefined);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef}>
      <div className="wrap">
        <p className="lbl rv">Profil</p>
        <div className="about-grid rv d1">
          <div className="photo" ref={photoRef}>
            <picture>
              <source srcSet={`${import.meta.env.BASE_URL}photo.webp`} type="image/webp" />
              <img
                src={`${import.meta.env.BASE_URL}photo.jpg`}
                alt="Wesley Abdoul"
                loading="lazy"
              />
            </picture>
          </div>

          <div className="about-text" ref={textRef}>
            <h2 className="about-ttl">
              De contrôleur
              <br />à développeur.
            </h2>
            <p className="about-p">
              Je suis le genre de personne qui pose les questions que les autres
              n'osent pas poser. Pas par arrogance, plutôt parce que je préfère
              comprendre vraiment plutôt que de faire semblant.
            </p>
            <p className="about-p">
              Le développement m'a appris quelque chose d'assez précis :
              traduire une idée simple dans un langage suffisamment exact pour
              qu'une machine l'exécute sans ambiguïté, c'est un exercice qui ne
              pardonne pas le flou. Et j'aime ça.
            </p>
            <p className="about-p">
              Ce que je cherche, c'est une équipe où on peut autant débloquer un
              problème technique ensemble que rire en standup. Le code c'est
              sérieux, les gens qui le font n'ont pas à l'être tout le temps.
            </p>

            <div className="chips">
              {chips.map((c) => (
                <div key={c.lbl} className="chip">
                  <span className="chip-ico">{c.ico}</span>
                  <span className="chip-lbl">{c.lbl}</span>
                </div>
              ))}
            </div>

            <p className="lbl tl-lbl">Parcours</p>
            <div ref={timelineRef}>
              {timeline.map((t) => (
                <div key={t.yr} className="tl-row">
                  <span className="tl-yr">{t.yr}</span>
                  <div>
                    <div className="tl-ev">{t.ev}</div>
                    <div className="tl-desc">{t.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
