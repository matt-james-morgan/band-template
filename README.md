# Band Template

A one-page website for a band or solo musician: hero, bio, upcoming shows, streaming links, videos and contact.

**Setting up a new client? Start with [SETUP.md](SETUP.md):** what to ask the client for, and the developer steps.

## Shows

The Shows section reads from one of two sources, set in [`src/config/bandConfig.ts`](src/config/bandConfig.ts):

- **Google Calendar** (`showsCalendar`, recommended): the band adds gigs to a public Google Calendar. Past events drop off on their own, and a ticket link in the event description becomes a "Tickets" button.
- **Google Sheet** (`showsSheetUrl`): a published CSV, one row per show.

If both are set, the calendar is used. Both are normalised to one `Show` shape in [`src/hooks/useShows.ts`](src/hooks/useShows.ts).

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:8080
pnpm build      # static site in /dist
```

Stack: Vite, React, TypeScript, Tailwind, shadcn/ui, TanStack Query. Deploy `/dist` to Vercel, Netlify or Cloudflare Pages.

## Phone-width check

Every change gets this before it goes live (and before handing a site to a client):

```sh
pnpm check:mobile
```

It starts the dev server, loads the home page at 320, 360, 390, 768 and 1280px in Chrome, and **fails if anything makes the page wider than the screen**, which is what makes a site look off-centre on phones. It names the element that sticks out, warns about tap targets under 44px, and saves full-page screenshots to `mobile-check/` (git-ignored). Look at the 360px ones. Check a deployed site with `BASE_URL=https://… pnpm check:mobile`. Script: [`scripts/check-mobile.mjs`](scripts/check-mobile.mjs).
