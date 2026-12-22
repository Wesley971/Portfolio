# Wesley Abdoul, portfolio

Le portfolio de Wesley Abdoul, développeur full stack TypeScript : une page noir et or, avec une fleur d'or en 3D modélisée en code et une galerie de projets épinglée au scroll.

**En ligne : https://wesley971.github.io/Portfolio/**

![Accueil du portfolio](docs/accueil.jpg)

## Ce que montre la page

- **Accueil.** La fleur d'or (Three.js) tourne sur elle-même, s'ouvre quand on descend et suit légèrement la souris.
- **Projets.** Sur grand écran, la galerie reste épinglée : la fleur se place à côté de la liste et présente le pétale du projet en cours. Chaque projet sort de l'ombre avec un bord fondu. Sur téléphone, les projets s'empilent.
- **Méthode et contact.** Les mots montent un à un, des filets d'or se tracent, et le bloc de contact s'ouvre au scroll.
- **Accessibilité.** Avec « réduire les animations », la page s'affiche sans mouvement. Sans WebGL, une image fixe remplace la fleur.

## Stack

| | |
|---|---|
| Interface | React 18, TypeScript 5, Vite 5 |
| 3D | Three.js (fleur procédurale, sans modèle importé), chargé à part |
| Animation | GSAP ScrollTrigger, Lenis pour le défilement fluide |
| Styles | CSS seul, jetons de couleur contrôlés par Stylelint |
| Polices | Bodoni Moda, Host Grotesk (Google Fonts) |
| Hébergement | GitHub Pages, branche `gh-pages` |

## Lancer le projet

Prérequis : Node.js 18 ou plus (20.19 ou plus pour `npm run lint:css`).

```bash
git clone https://github.com/Wesley971/Portfolio.git
cd Portfolio
npm install
npm run dev
```

La page s'ouvre sur `http://localhost:5173/Portfolio/`.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | vérifie les types (`tsc`) puis construit dans `dist/` |
| `npm run preview` | sert le build en local |
| `npm run lint:css` | Stylelint sur `src/index.css` |
| `npm run deploy` | build, puis publication de `dist/` sur la branche `gh-pages` |

Le chemin de base du site est fixé dans `vite.config.ts` (`base`).

## Organisation

```
src/
├── components/     Header, Hero, Work (galerie), Method, Contact, Footer
├── data/           projects.ts : les projets montrés
├── motion/         setupMotion.ts (défilement, galerie, apparitions), liquidType.ts
├── three/          flower.ts : la fleur en Three.js
└── index.css       tout le style, jetons en tête
public/projects/    captures des projets
```

Pour ajouter ou modifier un projet, tout se passe dans `src/data/projects.ts`. La couronne extérieure de la fleur a cinq pétales, un par projet.

## Crédits

L'effet du titre « Comprendre avant de coder. » est adapté du moment *liquid-type* de [Taste Skill](https://github.com/Leonxlnx/taste-skill) (licence MIT, la notice est dans `src/motion/liquidType.ts`).

## Contact

- E-mail : abdoulwes@gmail.com
- LinkedIn : [Wesley Abdoul](https://www.linkedin.com/in/wesley-abdoul/)
- GitHub : [Wesley971](https://github.com/Wesley971)

© 2026 Wesley Abdoul. Tous droits réservés, hors éléments tiers cités dans les crédits. Code visible à titre de démonstration, réutilisation interdite sans mon accord écrit.
