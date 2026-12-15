# Portfolio rebuild

## What changed

- Rebuilt the React/Vite portfolio as a light-only, scroll-snapping toon portfolio with the reference prototype’s outline cards, hard shadows, tilted title chips, clouds, page reveal, floating skill bubbles, and keyboard-operable flip cards.
- Added all resume sections: profile summary, two roles, six skill groups, CargoGuardian, HyGrow, education, the two hackathon awards, and certifications.
- Kept the original portfolio’s three project descriptions, three learning-log entries and progress values, three legacy skill groups, four legacy statistics, both full hackathon descriptions and their tags, the Google TechSprint credential, both Credly embed IDs, contact links, resume download, footer copy, and all prior navigation sections.
- Put portfolio copy, resume content, original-site content and every link or TODO in [src/data/portfolio.js](src/data/portfolio.js).
- Added the supplied profile photo as the hero portrait, plus sakura bursts, wind control, responsive layouts, reduced-motion behavior, safe-area padding and semantic navigation.

## Content conflicts and decisions

- The old hero says “Final Year CSE Student at AKTU”; the resume says B.Tech 2027 undergraduate and lists Inderaprastha Engineering College. The rebuilt profile uses the resume’s degree, year and college; the “final year” and “AKTU” wording is omitted.
- The old footer links to `linkedin.com/in/samarth-sharma-782941297/`; the resume provides `linkedin.com/in/samarth1209`. The rebuilt contact link uses the resume URL.
- The original HackVeda copy calls the result “1st Place” and names IILM and a 24-hour sprint; the resume says “Winner, Hackveda 2026, hosted by IBM and AWS.” The resume wording is used for the award; non-conflicting original event details remain as supporting copy.
- The old site lists three projects; the resume adds CargoGuardian and HyGrow. All five are included, preserving the original “5+ Projects Built” statistic.
- The old site has two Credly embeds with IDs but no visible badge titles. Those entries remain identified by their IDs, with TODOs to verify the names and URLs.

## Links to fill in

The source did not supply destinations for the following. Replace the TODO values in `src/data/portfolio.js` when you have the real URLs:

- HyGrow live demo and repository; CargoGuardian, YOLOv8, FoodSaver, and Neurowell repositories.
- Hackveda 2026 and Hack Heist 2025 event pages.
- AWS Cloud Developing, AWS Cloud Foundations, and Cyber Security and Privacy certificate pages.
- The two Credly badge URLs and badge titles.

The Google TechSprint certificate and existing GitHub, LeetCode, email, phone and resume links are retained from the source site or supplied resume.

## Sakura implementation

Evaluated `sakura-js` (npm’s current 1.2.0 at review time). It provides a falling-petal effect, but does not cover the prototype’s labelled skill petals and click/avatar/skill bursts. Ported the reference canvas engine into `src/components/Sakura.jsx` instead, which provides those interactions without adding a dependency. The canvas caps device pixel ratio at 2, pauses while the page is hidden, and renders a small static set when reduced motion is requested.

## Run locally

```powershell
npm run dev
```

Production build command: `npm run build` (Vercel’s standard Vite build output is `dist`).

## Visual comparison

Section screenshots at 1440×900 and 390×844 are saved in `screenshots/before/` and `screenshots/after/`. The before set covers every section on the original site; the after set covers all ten rebuilt pages.

## Canvas streak fix

The sakura canvas was sized from window dimensions and refreshed only on window resize, so visual viewport or device pixel ratio changes could leave its backing bitmap stale and painted pixels uncleared. It now sizes from its displayed client box, observes element/window/visual viewport and resolution changes, clears the full bitmap under the identity transform on every frame, and respawns/culls petals within the current bounds. Animation listeners and frames are cleaned up and paused while hidden; reduced-motion rendering remains static.
