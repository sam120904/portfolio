# Samarth Sharma — Portfolio

Personal portfolio website for **Samarth Sharma**, AI Engineer Trainee and Computer Science undergraduate. The animated on-screen avatar guides visitors through the portfolio. Separate controls manage the theme, particles, wind and music.

See [Portfolio studio setup](SETUP.md) for the CMS, cloud configuration, assistant tools, search and verification.

## Tech Stack

- **Core:** React 19 (`react`, `react-dom`), JavaScript (ES Modules)
- **Build Tool:** Vite 7 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`) and custom CSS variables in `src/index.css` with light/dark theme support
- **Animations:** GSAP 3 with `ScrollTrigger`
- **Graphics & Effects:** Canvas avatar and particles, SVG project blueprints and a Three.js robotic arm
- **Audio:** Native HTML5 `<audio>` intro player with loop, volume control, and play/pause toggle (`IntroOverlay`)
- **Typography:** Google Fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`)
- **Installed Icon Packages:** `lucide-react`, `react-icons`
- **Linting:** ESLint 9 (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the repository |

## Project Structure

```text
public/                    # Static assets (profile photo, resume PDF, intro MP3, favicon)
src/
  App.jsx                  # Main layout, sections, and theme/effect state
  index.css                # Theme tokens, layout, responsive styles, and animations
  main.jsx                 # React entry point
  data/portfolio.js        # Portfolio copy, skills, projects, experience, and links
  components/
    flight/FlightGuide.jsx # Scroll-linked avatar
    IntroOverlay.jsx       # Entry overlay with HTML5 <audio> controls
    Petals.jsx             # Canvas petal animation
    TopBarToggles.jsx      # Theme, petals, and wind toggles
    preferences.js         # Saved UI preference helpers
```
