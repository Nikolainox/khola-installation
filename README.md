# One shell. Every shoe. — a Khola concept installation

A museum-style 3D scroll installation about one exterior technology and
infinite compatibility. One Khola Exterior shell descends onto three very
different silhouettes: a tan work boot, an Adidas Gazelle, a Nike Air Max 97.

Concept installation by Nikolai Laihanen (behavioral AI strategist, Helsinki).
Not a commercial work for Kho.la — an homage. Original product design by
[Kho.la](https://www.kho.la).

## Stack

React 19 · TypeScript · Vite · Three.js · React Three Fiber · drei ·
GSAP ScrollTrigger · Tailwind CSS 4. All 3D models are parametric
(extruded footprints and side profiles), no external assets — first paint
stays fast.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 and scroll slowly. The whole piece is one
800vh scroll track.

## Deploy to Vercel

Option A, no CLI: push this folder to a GitHub repository, then in
[vercel.com](https://vercel.com) choose "Add New → Project", import the repo
and accept the defaults (Vite is auto-detected). Done.

Option B, CLI:

```bash
npm i -g vercel
vercel        # first deploy, answer the prompts
vercel --prod # production deploy
```

After the first deploy, update the `og:url`, `og:image` and `twitter:image`
URLs in `index.html` to your real Vercel domain and redeploy, so link
previews resolve.

## Share on LinkedIn and Substack

- **LinkedIn:** paste the production URL into a post. The Open Graph tags
  give the preview card its image and title. Test the card first at
  https://www.linkedin.com/post-inspector/ — paste the URL, check that the
  og-image renders, then publish. Suggested framing: one sentence about the
  idea (one constant, infinite compatibility), then the link.
- **Substack (The Behavior Brief):** add the URL as a link in the post; the
  editor pulls the same Open Graph card. Or take a full-width screenshot of
  the hero as the post image and link the installation under it.
- Both mobile apps open the page in an in-app browser; the installation is
  scroll-driven and works there (tested at 390×844).

## Regenerate screenshots / og-image

```bash
npm run dev          # keep running in another terminal
node scripts/verify.mjs   # captures scroll beats + writes public/og-image.png
```

Uses the system Microsoft Edge via puppeteer-core (no browser download).

## What you still need to do by hand

1. **Links:** `src/ui/Overlay.tsx` points to
   `https://thebehaviorbrief.substack.com` and
   `https://www.linkedin.com/in/nikolai-laihanen` — replace both with your
   real profile URLs.
2. **Domain in meta tags:** after the first Vercel deploy, put the real
   domain into `index.html` (og:url, og:image, twitter:image) and redeploy.
3. Optional: replace `public/og-image.png` with a re-rendered one
   (`node scripts/verify.mjs`) if you change the hero.
