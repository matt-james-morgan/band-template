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
