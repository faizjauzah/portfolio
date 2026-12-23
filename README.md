# Faiz Jauzah — Portfolio

A single-page, Bauhaus-inspired portfolio for **Faiz Jauzah**: web, mobile, and machine-learning work presented with a cursor-reactive 3D hand, heavy black borders, hard offset shadows, and primary colours.

**[Live site](https://faizjauzah.github.io/portfolio/)** · [![Deploy to GitHub Pages](https://github.com/faizjauzah/portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/faizjauzah/portfolio/actions/workflows/deploy.yml)

![Portfolio homepage with a large "Faiz Jauzah" heading, a red 3D pointing hand on a blue circle below it, a yellow tagline, and small yellow, blue, red and striped shapes around it](public/preview.png)

## About this project

I'm Faiz. I build things across web, mobile, and machine learning — from semi-supervised computer-vision pipelines to full-stack apps. This repository is both my portfolio and its source: one page, no CMS, and no router.

**Currently:** open to internship or full-time roles in AI/ML engineering, data engineering, data science, computer vision, web or mobile development, and software engineering.

## What's inside

- **Playable 3D hero.** A red hand (`public/hand.glb`, three.js) points at the cursor and jabs wherever you click or tap, knocking the letters of the name and the poster shapes behind it loose on small hand-written springs.
- **Draw-a-shape game.** Sketch a circle, square or triangle and a small neural network guesses it in the browser, then the shape drops onto the board to be thrown around. The network is trained by `scripts/train-sketch.ts` on Google's [Quick, Draw! dataset](https://github.com/googlecreativelab/quickdraw-dataset) (CC BY 4.0).
- **Experience timeline.** Three roles as bars drawn to scale by month; picking one opens its details, with one dot per student for the teaching role.
- **Education.** Degree, honours, and English level.
- **Featured projects.** Four large cards with a screenshot, description, tags, and links; every other project sits in a compact list behind a "Show more" button.
- **Skill board.** Every skill set as large type in four categories; picking a project floods the section with its colour and lights up the skills it used.
- **Contact block.** A fill-in sentence (type of role and field) that writes a postcard, which opens as a ready-made email, plus phone and social links, with smooth in-page scrolling that accounts for the sticky navbar.

## Tech stack

React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS v4 · react-three-fiber / three.js · lucide-react · clsx + tailwind-merge

## Getting started

Requires Node 20+ and npm.

```bash
npm install
npm run dev
```

Open **http://localhost:5173/portfolio/**. The root URL redirects, so use the base path.

| Script            | What it does                                                        |
| ----------------- | ------------------------------------------------------------------- |
| `npm run dev`     | Vite dev server with HMR at `/portfolio/`                           |
| `npm run build`   | `tsc -b && vite build` — this is also the typecheck                 |
| `npm run lint`    | ESLint over `**/*.{ts,tsx}`                                          |
| `npm run preview` | Serve the production build locally                                   |

`npm run build` uses strict TypeScript with `noUnusedLocals`. The build prints a warning about a chunk over 500 kB; that comes from three.js and is expected.

There is no test runner or formatter configured.

## Project structure

```text
public/
  hand.glb              # 3D model loaded by the hero
  j-logo.svg            # favicon / brand mark
  projects/             # project card screenshots
  MuhammadFaizJauzah_Resume.pdf  # CV linked from the hero
  preview.png           # README screenshot and social link preview
src/
  main.tsx              # entry point
  App.tsx               # stacks the eight sections; no router
  index.css             # Tailwind import, theme tokens, Bauhaus utilities
  components/
    sections/           # Navbar, Hero, Play, Experience, Education, Projects, Skills, Footer
    3d/                 # Shared canvas, HandModel loader, and the cat
    ui/                 # Card, Button primitives
  lib/                  # cn(), scrollToSection(), hero letter springs, sketch model and physics
scripts/
  train-sketch.ts       # trains the sketch model, writes src/lib/sketchWeights.json
.github/workflows/
  deploy.yml            # build and publish to GitHub Pages
```

Page copy and data are hardcoded inside each section component — there is no content layer or CMS.

## Where to edit content

| What                                              | File                                         |
| ------------------------------------------------- | -------------------------------------------- |
| Hero heading, intro line, and buttons             | `src/components/sections/HeroSection.tsx`    |
| Drawing game copy                                 | `src/components/sections/PlaySection.tsx`    |
| Experience entries                                | `src/components/sections/ExperienceSection.tsx` |
| Degree and English level                          | `src/components/sections/EducationSection.tsx` |
| Projects (copy, tags, demo and repo links)        | `src/components/sections/ProjectsSection.tsx` |
| Skills categories                                 | `src/components/sections/SkillsSection.tsx`  |
| Navbar links and logo                             | `src/components/sections/Navbar.tsx`         |
| Contact links and availability copy               | `src/components/sections/Footer.tsx`         |
| Page title and favicon                            | `index.html`                                 |
| Colours, type, shadows, and decorative utilities  | `src/index.css`                              |

In-page links target the section ids `experience`, `projects`, `skills`, and `contact`. Keep those ids and the navbar list in sync.

## Design system

The site is **Bauhaus-inspired** rather than a reproduction of the historical school. It borrows the visual language and applies it consistently:

| Token        | Value     | Used for                          |
| ------------ | --------- | --------------------------------- |
| Background   | `#F0F0F0` | Page and navbar                   |
| Foreground   | `#121212` | Type, borders, and hard shadows   |
| Red          | `#D02020` | Primary actions and accents       |
| Blue         | `#1040C0` | Section backgrounds and accents   |
| Yellow       | `#F0C020` | Highlights and availability block |

- **Type:** Outfit (400/500/700/900), uppercase for display copy with tight tracking.
- **Shape:** square corners by default; pills are explicit exceptions.
- **Depth:** heavy black borders (usually 4px, 2px on small chips) and hard offset shadows (`bauhaus-shadow-*` or `shadow-[Npx_Npx_0_0_black]`), never soft blurs.
- **Motifs:** circles, squares, and triangles, with small rotations and opaque geometric decoration.

Tokens are declared in `src/index.css` under `@theme`, but components consistently use inline arbitrary hex utilities such as `bg-[#D02020]`. Follow that convention. Tailwind v4 has no `tailwind.config.js`; add new theme values and custom utilities in `src/index.css`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which installs with `npm ci` on Node 20, builds, and publishes `dist/` to GitHub Pages.

`base: "/portfolio/"` in `vite.config.ts` must match the repository name. Public assets are referenced through `import.meta.env.BASE_URL` (see `HandModel.tsx`), never as root-absolute paths.

## Contact

- Email: [mfaizjauzah24@gmail.com](mailto:mfaizjauzah24@gmail.com)
- LinkedIn: [linkedin.com/in/faizjauzah](https://www.linkedin.com/in/faizjauzah)
- GitHub: [github.com/faizjauzah](https://github.com/faizjauzah)
- Instagram: [@faizjauzah](https://instagram.com/faizjauzah)

## Notes

This is a personal project. The source is public so you can see how it is built, but the written content, identity, and project descriptions are mine — please don't reuse them as your own. No open-source license is granted.

If you're working in this repo with an AI agent, [`AGENTS.md`](AGENTS.md) documents the commands, base-path rules, and styling conventions. Humans are welcome to read it too.
