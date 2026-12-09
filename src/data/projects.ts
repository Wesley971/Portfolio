const img = (file: string) => `${import.meta.env.BASE_URL}projects/${file}`

export interface Shot {
  src: string
  alt: string
}

interface ProjectBase {
  name: string
  text: string
  stack: string
  links: { label: string; href: string }[]
}

/** 'device': a browser window with a phone or a close-up in front; 'phones': phones side by side */
export type Project = ProjectBase & (
  | { scene: 'device'; win: Shot; front?: Shot & { kind: 'phone' | 'detail' } }
  | { scene: 'phones'; phones: Shot[] }
)

/** The flower's outer ring has one petal per project (see three/flower.ts). */

export const projects: Project[] = [
  {
    name: "Kel'Empreinte",
    text: "La boutique en ligne d'une créatrice de bijoux faits main, en service depuis novembre 2026\u00a0: catalogue, panier, paiement par carte ou PayPal, facture envoyée par e-mail, et un espace de gestion où elle met ses pièces à jour elle-même.",
    stack: 'HTML / CSS / JavaScript sans framework / Cloudflare Pages et Functions / D1 / SumUp',
    links: [{ label: 'Le site', href: 'https://kelempreinte.fr/' }],
    scene: 'device',
    win: { src: img('kelempreinte.jpg'), alt: "Kel'Empreinte : l'accueil de la boutique, un nœud papillon en résine et fleurs séchées" },
    front: { kind: 'phone', src: img('kelempreinte-m.jpg'), alt: "Kel'Empreinte sur téléphone : la page d'une bague" },
  },
  {
    name: 'Lockr',
    text: "Coffre-fort numérique : chaque utilisateur stocke, classe et partage ses documents dans des groupes, avec des rôles et un partage qui expire. Projet d'équipe à trois pendant la formation CDA.",
    stack: 'React / NestJS / Prisma / MySQL / Docker',
    links: [{ label: 'Le code', href: 'https://github.com/Wesley971/Lockr' }],
    scene: 'device',
    win: { src: img('lockr.jpg'), alt: 'Lockr sur ordinateur : tableau de bord avec documents, groupes et activité' },
    front: { kind: 'phone', src: img('lockr-m.jpg'), alt: 'Lockr sur téléphone' },
  },
  {
    name: 'Constemps',
    text: 'Révision espacée (flashcards, moteur FSRS) qui protège la régularité plutôt que le bachotage, et vérifie la compréhension avec une IA, pas seulement la mémoire.',
    stack: 'React / NestJS / Prisma / MySQL / Docker / Gemini',
    links: [{ label: 'Le code', href: 'https://github.com/Wesley971/Constemps' }],
    scene: 'device',
    win: { src: img('constemps.jpg'), alt: "Constemps : l'accueil en mode nuit, cartes à revoir et decks" },
    front: { kind: 'phone', src: img('constemps-m.jpg'), alt: 'Constemps sur téléphone : une carte en révision' },
  },
  {
    name: "L'Ordre Déchu",
    text: 'Un jeu de rôle au tour par tour en sept chapitres, combat ATB et pixel art, codé à la main en TypeScript, sans moteur de jeu. Il se joue au clavier, à la manette ou au doigt.',
    stack: 'TypeScript, sans moteur',
    links: [
      { label: 'Jouer', href: 'https://wesley971.github.io/ordre-dechu/' },
      { label: 'Le code', href: 'https://github.com/Wesley971/ordre-dechu' },
    ],
    scene: 'device',
    win: { src: img('ordre.jpg'), alt: "L'Ordre Déchu : un combat du chapitre I au clair de lune" },
    front: { kind: 'detail', src: img('ordre-d.jpg'), alt: 'Les héros en pixel art, de près' },
  },
  {
    name: 'My Bibs',
    text: 'Le suivi des biberons pour les parents, en React Native avec Expo. Tout reste sur le téléphone : pas de compte, pas de serveur.',
    stack: 'React Native / Expo / TypeScript',
    links: [{ label: 'Le code', href: 'https://github.com/Wesley971/My_Bibs' }],
    scene: 'phones',
    phones: [
      { src: img('mybibs-historique.jpg'), alt: 'My Bibs : historique groupé par jour' },
      { src: img('mybibs-accueil.jpg'), alt: 'My Bibs : total du jour et biberons' },
      { src: img('mybibs-stats.jpg'), alt: 'My Bibs : graphique des sept derniers jours' },
    ],
  },
]
