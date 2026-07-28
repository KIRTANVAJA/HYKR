# HYKR — Premium Adventure & Trail Platform

Lightweight React app built with Vite powering the HYKR platform (homepage, trails, shop, admin dashboard, GPS tracking and more).

Key highlights
- Feature-rich pages: Trails, TrekBuddy, Shop (cart/checkout), Profile, Route Planner, SOS and Admin tools.
- Modular component structure under `src/components` and page views under `src/pages`.
- Uses Vite for fast HMR and build, React Router for navigation, Leaflet for mapping.

Tech stack
- React 19
- Vite
- React Router
- Leaflet (maps)
- lucide-react (icons)

Getting started
1. Install dependencies:

```bash
npm install
```

2. Run development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview production build locally:

```bash
npm run preview
```

Available npm scripts (from `package.json`)
- `dev` — start Vite dev server
- `build` — build production artifacts
- `preview` — preview built app locally
- `lint` — run ESLint

Project structure (important folders)
- `src/` — main application source
  - `components/` — reusable UI components (Navbar, Hero, TrekCard, etc.)
  - `pages/` — top-level routes and views (Home, Trails, Shop, Admin, etc.)
  - `context/` — app context and providers
  - `data/` — mock data used for development
  - `hooks/` — custom React hooks
  - `css/` — global stylesheet

Notes for developers
- Mock data: see `src/data/mockData.js` and shop/trekBuddy mock files to bootstrap pages offline.
- Admin pages are under `src/pages/Admin` and include analytics, user and product management UI scaffolding.
- Mapping: Leaflet integration can be found in pages that require maps (search for `leaflet` usage).

Contributing
- Open an issue describing the change or feature.
- Create a branch, implement the change, and open a PR.

License
- Add a license of your choice. This repository currently has no license file.

Contact
- For project questions or design assets, contact the maintainer or check the `/stitch_hykr_premium_platform_redesign` folder for branding and assets used in the UI mockups.

---

If you want this README expanded with architecture diagrams, deployment steps, or contributor guidelines, tell me which sections to add.
