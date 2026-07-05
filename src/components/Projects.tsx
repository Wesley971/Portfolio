import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import ProjectModal from "./ProjectModal";

export interface ProjectDescription {
  tagline: string;
  context: string;
  stack: string[];
  achievements: string;
  closingLabel: string;
  closing: string;
}

export interface Project {
  id: string;
  name: string;
  tags: string[];
  big?: boolean;
  mockupLabel: string;
  image?: string;
  description: ProjectDescription;
}

export const projects: Project[] = [
  {
    id: "1",
    name: "Lockr",
    tags: ["React", "NestJS", "Docker", "Prisma", "MySQL", "JWT"],
    big: true,
    mockupLabel: "Application de gestion sécurisée de documents",
    description: {
      tagline:
        "Gérer ses documents en équipe, en sécurité, sans friction. De l'architecture backend aux composants React, construit de bout en bout.",
      context:
        "Application web full stack de gestion sécurisée de documents personnels et collaboratifs au sein de groupes. Projet réalisé en équipe de 3 pendant 6 mois en conditions professionnelles réelles.",
      stack: [
        "React",
        "TypeScript",
        "Zustand",
        "TanStack Query",
        "Tailwind CSS",
        "NestJS",
        "Prisma ORM",
        "MySQL",
        "Docker",
        "JWT",
        "Guards",
        "Interceptors",
        "DTOs",
      ],
      achievements:
        "Architecture backend modulaire et sécurisée, gestion des droits d'accès avec Guards et JWT, validation des données avec DTOs, gestion des erreurs avec Exception Filters. Interface React fluide avec gestion d'état globale via Zustand et TanStack Query.",
      closingLabel: "Méthodo",
      closing:
        "Travail en équipe agile, sprints, pair programming, code review sur YouTrack. One-ticket-one-branch, debugging structuré.",
    },
  },
  {
    id: "2",
    name: "Cosmiclean",
    tags: ["HTML5", "CSS3", "JavaScript", "Google Maps API"],
    mockupLabel: "Site vitrine — Client réel",
    description: {
      tagline:
        "Premier client réel. Un brief, un site livré, de la prise de besoin jusqu'au déploiement, en totale autonomie.",
      context:
        "Entreprise locale de nettoyage ayant besoin d'une présence web professionnelle. Premier projet freelance, de la prise de contact jusqu'à la livraison finale.",
      stack: [
        "HTML5",
        "CSS3",
        "Mobile-first",
        "JavaScript",
        "Google Maps API",
        "Getform.io",
      ],
      achievements:
        "Site vitrine responsive mobile-first avec carte interactive Google Maps de la zone d'intervention, formulaire de contact fonctionnel, animations et galerie en JavaScript pur.",
      closingLabel: "Ce que ce projet m'a appris",
      closing:
        "Livrer pour un vrai client, c'est différent. Écouter, reformuler, itérer, livrer ce qui correspond à ce que la personne a en tête, pas à ce qu'on imagine.",
    },
  },
  {
    id: "3",
    name: "My Bibs",
    tags: ["React Native", "TypeScript"],
    mockupLabel: "App mobile — Projet perso",
    description: {
      tagline:
        "3h du matin, ma fille ne boit pas assez. J'ai codé la solution. Le meilleur brief que je n'aie jamais eu, parce qu'il venait de ma vie.",
      context:
        "Quand ma fille est née, besoin de suivre précisément ses prises de biberon la nuit. Pas d'app simple et rapide correspondant à ce besoin, alors je l'ai construite.",
      stack: [
        "React Native",
        "TypeScript",
        "Navigation (tab bar + stack)",
        "Dashboard",
        "Historique avec tri et filtres",
      ],
      achievements:
        "Parcours utilisateur pensé dans l'épuisement, ajout rapide d'un biberon en deux taps, historique complet avec tri et filtres, dashboard quotidien avec vue d'ensemble des heures et quantités.",
      closingLabel: "Ce que ce projet m'a appris",
      closing:
        "Partir d'un vrai besoin change tout. Quand tu es l'utilisateur, chaque décision de design devient évidente. Penser produit avant de penser code.",
    },
  },
];

const MODAL_CLOSE_MS = 550;

export default function Projects() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<{ project: Project; rect: DOMRect } | null>(null);
  const [closing, setClosing] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const openProject = (p: Project, e: SyntheticEvent) => {
    const card = e.currentTarget as HTMLElement;
    triggerRef.current = card;
    setActive({ project: p, rect: card.getBoundingClientRect() });
  };

  const closeProject = () => {
    setClosing(true);
    window.setTimeout(() => {
      setActive(null);
      setClosing(false);
      triggerRef.current?.focus();
    }, MODAL_CLOSE_MS);
  };

  useEffect(() => {
    if (!active) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [active]);

  useEffect(() => {
    const cards = Array.from(
      gridRef.current?.querySelectorAll<HTMLElement>(".pcard") ?? [],
    );

    const cleanup = cards.map((card) => {
      const onMove = (e: MouseEvent) => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 3;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 3;
        card.style.transform = `perspective(900px) rotateX(${-y}deg) rotateY(${x}deg) scale(1.01)`;
      };
      const onEnter = () => {
        card.style.transition = "transform .1s ease, border-color .4s";
      };
      const onLeave = () => {
        card.style.transition =
          "transform .65s cubic-bezier(.22,1,.36,1), border-color .4s";
        card.style.transform = "";
      };
      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseenter", onEnter);
      card.addEventListener("mouseleave", onLeave);
      return () => {
        card.removeEventListener("mousemove", onMove);
        card.removeEventListener("mouseenter", onEnter);
        card.removeEventListener("mouseleave", onLeave);
      };
    });

    return () => cleanup.forEach((fn) => fn());
  }, []);

  return (
    <section id="projects">
      <div className="wrap">
        <div className="proj-hd rv">
          <div className="proj-hd-left">
            <p className="lbl">Projets sélectionnés</p>
            <h2>Ce que j'ai construit</h2>
          </div>
          <a href="#" className="proj-see">
            Voir tout →
          </a>
        </div>

        <div className="pgrid" ref={gridRef}>
          {projects.map((p, i) => (
            <article
              key={p.id}
              className={[
                "pcard",
                p.big ? "big" : "",
                "rv",
                i > 0 ? `d${i}` : "",
              ]
                .filter(Boolean)
                .join(" ")}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              onClick={(e) => openProject(p, e)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openProject(p, e);
                }
              }}
            >
              <div className="pmock">
                {p.image ? (
                  <img
                    className="pmock-img"
                    src={`${import.meta.env.BASE_URL}${p.image}`}
                    alt={p.name}
                  />
                ) : (
                  <span className="pmock-lbl">{p.mockupLabel}</span>
                )}
              </div>
              <div className="pinfo">
                <div>
                  <div className="pname">{p.name}</div>
                  <div className="ptags">
                    {p.tags.map((tag, ti) => (
                      <span key={tag}>
                        <span className="ptag">{tag}</span>
                        {ti < p.tags.length - 1 && (
                          <span className="ptag sep">&middot;</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="parrow">→</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {active && (
        <ProjectModal
          project={active.project}
          originRect={active.rect}
          isClosing={closing}
          onClose={closeProject}
        />
      )}
    </section>
  );
}
