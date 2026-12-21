# Dog Club

[![CI](https://github.com/dugasova/dog-club/actions/workflows/ci.yml/badge.svg)](https://github.com/dugasova/dog-club/actions/workflows/ci.yml)

**Live site:** https://dog-club.dugasova.workers.dev/

A dog care website built as a single-page app with React, TypeScript and Vite. It has a pet food shop (users browse and search the catalogue, add products to a cart, place orders and see their order history) and information pages about the club's services, walks and dog care. Firebase handles authentication and stores orders.

<p>
  <img src="docs/screenshots/desktop.png" alt="Home page on a desktop screen" width="640">
  <img src="docs/screenshots/mobile.png" alt="Pet food catalogue with search and sorting on a phone" width="200">
</p>

## Features

- Pet food catalogue with sorting (popularity, cheaper or more expensive first, by name, newest first) and live search that starts from 3 characters
- Shopping cart with quantity controls and checkout
- Firebase Auth for login and sign-up, with a protected account page
- Order history per user account stored in Firestore, newest orders first
- Information pages: services (with a slider of service categories), walks (with a video), dog care, contacts, and a 404 page
- Customer reviews slider
- Ukrainian / English language toggle that remembers the user's choice
- Contact, expert consultation and footer message forms with validation. They only simulate sending: no data leaves the browser.
- Route-level code splitting, with Firestore loaded on demand

## Accessibility

- The mobile menu, the "Contact Us" form window, the sorting list and the video are modal dialogs: focus moves inside when they open, Tab stays inside, Escape closes them, and focus returns to the button that opened them.
- Navigation uses real links, so pages can be opened in a new tab; buttons are used only for actions.
- Slider dots are labelled buttons ("Slide 2 of 5"), and the current slide is marked with `aria-current`.
- `<html lang>` and the browser tab title follow the chosen language and the current page.
- Hover effects apply only on devices with a mouse, so they don't stick after a tap on touch screens.

## Tech Stack

| Layer   | Libraries                                        |
| ------- | ------------------------------------------------ |
| UI      | React 19, TypeScript, Vite, SCSS                 |
| Routing | React Router 7                                   |
| State   | useReducer + Context API                         |
| Backend | Firebase Auth + Firestore                        |
| Forms   | react-hook-form + Zod                            |
| i18n    | react-i18next                                    |
| Testing | Vitest + Testing Library                         |
| Quality | ESLint, Prettier, husky, lint-staged, commitlint |

## Getting Started

Requires Node.js 22 or newer (see `.nvmrc`; wrangler needs at least 22) and a Firebase project with Authentication and Firestore enabled.

```bash
npm install
cp .env.example .env
npm run dev
```

Fill in `.env` with the values from your Firebase project settings. The app stops at startup and names the missing variables if any of these are empty:

- `VITE_REACT_APP_FIREBASE_API_KEY`
- `VITE_REACT_APP_FIREBASE_AUTH_DOMAIN`
- `VITE_REACT_APP_FIREBASE_PROJECT_ID`
- `VITE_REACT_APP_APP_ID`

These three are optional and can stay empty: `VITE_REACT_APP_FIREBASE_STORAGE_BUCKET`, `VITE_REACT_APP_MESSAGING_SENDER`, `VITE_REACT_APP_MEASUREMENT_ID`.

## Deploy

The site is a static Cloudflare Worker (see `wrangler.jsonc`). `wrangler deploy` runs `npm run build` itself before uploading `dist/`, so a stale or missing build is never deployed. Unknown paths fall back to `index.html`, so routes like `/account` survive a page reload.

Vite inlines the Firebase settings at build time, so the variables listed above must exist wherever the build runs:

- **Cloudflare Workers Builds:** add them under **Settings → Build → Build variables and secrets**. Runtime **Variables & Secrets** are not visible to the build, and the site would load as a blank page.
- **From your machine:** the build reads them from `.env`.

```bash
npx wrangler login
npx wrangler deploy
```

## Firestore Security Rules

The rules live in [`firestore.rules`](firestore.rules). Each user can read and write only their own document, `users/{email}`, and only its `savedFood` list of orders; everything else is denied. The rules are not deployed from this repository: after changing the file, publish it by hand in **Firebase Console → Firestore Database → Rules**.

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the development server        |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Serve the production build locally  |
| `npm run lint`         | Check the code with ESLint          |
| `npm run lint:fix`     | Fix ESLint problems where possible  |
| `npm run format`       | Format the code with Prettier       |
| `npm run format:check` | Check formatting                    |
| `npm run typecheck`    | Run the TypeScript compiler         |
| `npm run test`         | Run tests in watch mode             |
| `npm run test:run`     | Run tests once                      |
| `npm run test:ui`      | Run tests with the Vitest UI        |
| `npm run coverage`     | Run tests with a coverage report    |

## Project Structure

```text
src/
├── assets/       Fonts and images imported from the code
├── components/   UI components with their styles and tests
├── config/       Environment variable validation
├── context/      Auth, cart and nutrition providers and hooks
├── hooks/        Shared custom hooks
├── layouts/      Page layout (header, content, footer)
├── locales/      English and Ukrainian translations
├── routes/       Route pages and the protected route
├── services/     Firestore operations for orders and users
├── store/        Reducers and selectors for the cart and search
├── styles/       Shared SCSS: breakpoints, hover and auth form mixins
└── utils/        Shared helpers
```

Static files such as icons live in `public/`. Imports from outside a component's folder use the `@/` alias for `src/`.

## Quality Checks

Before each commit, husky runs ESLint and Prettier on staged files and commitlint checks the message against Conventional Commits. GitHub Actions runs formatting, lint, type and test checks plus the build on every push and pull request to `master`.
