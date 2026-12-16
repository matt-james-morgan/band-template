# Band Template

A one-page website for a band or solo musician: hero, bio, upcoming shows, streaming links, videos and contact.

**Setting up a new client? Start with [SETUP.md](SETUP.md):** what to ask the client for, and the developer steps.

## Shows

The Shows section reads from one of two sources, set in [`src/config/bandConfig.ts`](src/config/bandConfig.ts):

- **Google Calendar** (`showsCalendar`, recommended): the band adds gigs to a public Google Calendar. Past events drop off on their own, and a ticket link in the event description becomes a "Tickets" button.
- **Google Sheet** (`showsSheetUrl`): a published CSV, one row per show.

If both are set, the calendar is used. Both are normalised to one `Show` shape in [`src/hooks/useShows.ts`](src/hooks/useShows.ts).

### Planned: Bandsintown

Many bands already keep their shows in Bandsintown, so ask that first. It isn't built into this template yet. Two ways to add it:

- **Embed their widget:** paste the band's `bit-widget-initializer` code and load `https://widgetv3.bandsintown.com/main.min.js`. No API key needed, but it keeps Bandsintown's layout, with only colours, fonts and labels to adjust.
- **Use our own design:** add it as a third source in `useShows.ts`, loading `https://rest.bandsintown.com/artists/id_<artist id>/events?app_id=<key>&date=upcoming`. The band gets the key in Bandsintown for Artists under **Settings → General → Get API Key**. It isn't a secret.

For our own design:
- `datetime` is the venue's local time. Read the date from the text so it doesn't shift with the visitor's timezone.
- `venue.location` is "City, Region", `offers[0].url` is the ticket link, `free` marks free shows, and `url` is the event page with RSVP.
- Keep a saved copy of the shows to fall back on when Bandsintown can't be reached.
- Follow button: `https://www.bandsintown.com/artist-subscribe/<artist id>`. Add `?play-my-city=true` for "Play my city".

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

## Page changes

Pages fade into each other with no reload, the header stays still, new pages open at the top and Back returns to the same spot. It uses React Router and the browser's own view transitions, with no animation library. Timings are in `src/page-transitions.css`.

When adding a page:
- Add the route in `src/App.tsx`, and put `viewTransition` on every internal `<Link>` (or `navigate(path, { viewTransition: true })`).
- Keep `createBrowserRouter`. `<BrowserRouter>` ignores `viewTransition` without any warning.
- Don't set `scroll-behavior: smooth` on `html`. It makes new pages glide to the top.

Once there are two or more pages, start the dev server and run `pnpm check:pages / /your-page` (list every page). It clicks through them and fails on a reload, a glide or a missing fade.
