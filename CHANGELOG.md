# Portfolio rebuild

## Phase 4

- Removed the separate walking tour, its Guide button and the mobile map strip. The on-screen avatar remains the only guide.

- Added five project blueprints, expandable project notes, skill modules, a work timeline and revised education and contact layouts.
- Linked the supplied HyGrow demo, four project repositories, the Hack Heist result and the NPTEL certificate post. Both original Credly IDs resolve to Samarth Sharma’s AWS badges.
- Kept the intro running when music controls receive focus. On phones the music control moves to the header after the intro.

## What changed

- Rebuilt the React/Vite portfolio as a light-only, scroll-snapping toon portfolio with the reference prototype’s outline cards, hard shadows, tilted title chips, clouds, page reveal, floating skill bubbles, and keyboard-operable flip cards.
- Added all resume sections: profile summary, two roles, six skill groups, CargoGuardian, HyGrow, education, the two hackathon awards, and certifications.
- Kept the original portfolio’s three project descriptions, three learning-log entries and progress values, three legacy skill groups, four legacy statistics, both full hackathon descriptions and their tags, the Google TechSprint credential, both Credly embed IDs, contact links, resume download, footer copy, and all prior navigation sections.
- Put portfolio copy, resume content, original-site content and every link or TODO in [src/data/portfolio.js](src/data/portfolio.js).
- Added the supplied profile photo as the hero portrait, plus responsive layouts, reduced-motion behavior, safe-area padding and semantic navigation.

## Content conflicts and decisions

- The old hero says “Final Year CSE Student at AKTU”; the resume says B.Tech 2027 undergraduate and lists Inderaprastha Engineering College. The rebuilt profile uses the resume’s degree, year and college; the “final year” and “AKTU” wording is omitted.
- The old footer links to `linkedin.com/in/samarth-sharma-782941297/`; the resume provides `linkedin.com/in/samarth1209`. The rebuilt contact link uses the resume URL.
- The original HackVeda copy calls the result “1st Place” and names IILM and a 24-hour sprint; the resume says “Winner, Hackveda 2026, hosted by IBM and AWS.” The resume wording is used for the award; non-conflicting original event details remain as supporting copy.
- The old site lists three projects; the resume adds CargoGuardian and HyGrow. All five are included, preserving the original “5+ Projects Built” statistic.
- The résumé’s Hackveda link goes to a 2024 HackStreet result. The portfolio uses Samarth’s verified HackVeda 2026 winner announcement instead.

## Links to fill in

The YOLOv8 Object Detection repository or notebook URL is still missing from `src/data/portfolio.js`.

The Google TechSprint certificate and existing GitHub, LeetCode, email, phone and resume links are retained from the source site or supplied resume.

## Run locally

```powershell
npm run dev
```

Production build command: `npm run build` (Vercel’s standard Vite build output is `dist`).

## Visual comparison

The existing `screenshots/before/` and `screenshots/after/` captures document the earlier light-mode portfolio rebuild. They predate the walkable guide, theme toggle, and current petal controls, so they are not screenshots of this branch's final state. The current preview was reviewed live at desktop and 390×844; updated screenshot files and a wind-pop recording were not exported.

## Petal removal

Removed sakura petal system (canvas, bursts, wind toggle) and unused dependencies. No other changes.

## Petal and wind controls

Restored falling petals as an optional canvas effect with top-bar wind and petal toggles. Petal bursts and click-driven effects remain removed.

## Walkable guide, theme control, and petals

- Added the GSAP 3.15.1 route guide, full-body SVG traveller, section speech bubbles, keyboard-accessible waypoints, parallax scenery, and mobile route strip. The route follows the native `#sc` scroll container; tab-hidden and reduced-motion behavior are included.
- Added fixed `[Wind] [Petals] [Theme]` controls. Petal and wind choices persist, petals start on when no preference is saved, and the wind control animates in/out without moving the other buttons. The theme follows the operating-system preference until the visitor chooses one.
- Restored the pink petal canvas with skill labels and click bursts. The earlier edge smears could occur when the CSS canvas bounds and backing bitmap got out of sync after viewport or device-pixel-ratio changes. The canvas now sizes from its displayed dimensions, observes element/viewport/DPR changes, clears the entire bitmap with an identity transform, and pauses when the tab is hidden.
- Dark tokens use `#0F172A` / `#1E293B` backgrounds, `#E1DFEA` text and outlines, `#3B82F6` primary blue, and `#60A5FA` accent blue; accent/primary foregrounds are set for readable contrast. Pink petal fills stay unchanged between themes.
- Kept the current portfolio copy, links, and section order. Compared with the resume, the site also retains the Espire and AlgoBorne experience entries, learning log, legacy statistics/skill groups, Google TechSprint credential, and two unidentified Credly badges. Its project descriptions include the YOLOv8 detector and mental-wellness Neurowell app; the resume uses different Neurowell/FoodSaver project descriptions and lists additional tools that are not all represented in the site’s current skill groups.
