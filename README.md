# Samarth Sharma — Portfolio

Personal portfolio website for **Samarth Sharma**, AI Engineer Trainee and Computer Science undergraduate. Built as an interactive single-page experience with an animated route map, theme/petal/wind controls, and an intro audio overlay.

## Tech Stack

- **Core:** React 19 (`react`, `react-dom`), JavaScript (ES Modules)
- **Build Tool:** Vite 7 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`) and custom CSS variables in `src/index.css` with light/dark theme support
- **Animations:** GSAP 3 (`gsap`, including `ScrollTrigger` and `MotionPathPlugin`)
- **Graphics & Effects:** Custom inline SVG scene and route map (`Scene`, `Avatar`), HTML5 `<canvas>` floating petals (`Petals`)
- **Audio:** Native HTML5 `<audio>` intro player with loop, volume control, and play/pause toggle (`IntroOverlay`)
- **Typography:** Google Fonts (`Bowlby One`, `Fredoka`)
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
    Avatar.jsx             # Animated guide avatar on the route map
    IntroOverlay.jsx       # Entry overlay with HTML5 <audio> controls
    Petals.jsx             # Canvas petal animation
    Scene.jsx              # Scroll-linked SVG route map
    SpeechBubble.jsx       # Guide speech bubble
    TopBarToggles.jsx      # Theme, petals, and wind toggles
    preferences.js         # Saved UI preference helpers
```
