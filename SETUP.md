# Setting up your band website

This is the list of things we need from you to get your site live. Most of it is sending us your content. The shows calendar takes about 5 minutes and is the only thing you set up yourself.

## 1. Send us your content

- [ ] **Band name**, exactly as it should appear
- [ ] **Bio**: two or three short paragraphs (who you are, your sound, anything else)
- [ ] **Photos**: one wide photo for the top of the page, plus 2–6 more. Send the originals (full size, not screenshots or photos sent over Instagram/WhatsApp)
- [ ] **Contact email** for bookings
- [ ] **Links**: Instagram, Facebook, Spotify, Apple Music, YouTube, Tidal. Leave out any you don't use and they won't show
- [ ] **Videos**: links to 1–3 YouTube videos you want featured

## 2. Set up your shows calendar

**Already list your shows on Bandsintown?** Tell us and send your Bandsintown page link. You may be able to skip this step.

Your "Shows" section updates itself from a calendar you already know how to use. Add a gig to the calendar and it appears on the site within a few minutes. Past gigs disappear on their own.

### Google Calendar (recommended)

1. On a computer, open [Google Calendar](https://calendar.google.com).
2. On the left, next to **Other calendars**, click **+** → **Create new calendar**. Call it something like "Band Shows" and click **Create calendar**. (Using a separate calendar keeps your personal events off the website.)
3. Go to **Settings** (gear icon) → click the new calendar on the left → **Access permissions for events** → tick **Make available to public** and choose **See all event details**.
4. On the same page, scroll to **Integrate calendar** and copy the **Calendar ID** (it ends in `@group.calendar.google.com`).
5. **Send us the Calendar ID.** That's all we need.

**How to add a show** so it looks right on the site:

| Calendar field | Shows up on the site as |
|---|---|
| Event title | The gig name or venue, e.g. "The Rex Jazz Bar" |
| Location | The address or city under it |
| Start time | The date and time. All-day events show the date only |
| Description | Paste the **ticket link**, and a "Tickets" button appears. Write **free** and it shows "Free" instead |

Bandmates can add shows too: in the calendar's settings, under **Share with specific people**, add them with **Make changes to events**.

### Or: a Google Sheet

If you'd rather keep shows in a spreadsheet, make a Google Sheet with these column headers in the first row: `Name of Production`, `Location`, `Date`, `Time`, `Link to Site`, `Subtitle`. One row per show. Then **File → Share → Publish to web**, choose **Comma-separated values (.csv)**, click **Publish**, and send us the link. A row with no link shows as "Free". Past shows don't hide themselves with a sheet, so delete old rows.

## 3. Your web address

- [ ] **Already have a domain** (like `yourband.com`)? Tell us where you bought it (GoDaddy, Namecheap, Squarespace, Google…). We'll send you two records to add, or you can add us as a user on the account.
- [ ] **Don't have one?** Tell us the name you'd like and we'll check it's available. Expect about $15–25 a year.

## 4. After launch

- **Shows**: update the calendar (or sheet) yourself, any time. No need to contact us.
- **Everything else** (bio, photos, links, videos): send us the change and we'll update it.

---

## Developer steps

All settings are in [`src/config/bandConfig.ts`](src/config/bandConfig.ts).

**Google Calendar shows** (`showsCalendar`):
1. Put the client's Calendar ID in `calendarId`. Check that it's public: `https://calendar.google.com/calendar/ical/<id, @ as %40>/public/basic.ics` should download, not 404.
2. API key: one key in your own Google Cloud project can serve every client site.
   - **APIs & Services → Library → Google Calendar API → Enable.**
   - **Credentials → Create credentials → API key**, then edit it:
     - **API restrictions** → Restrict key → only **Google Calendar API**.
     - **Application restrictions** → Websites → add `https://<client-domain>/*`, the `*.vercel.app` (or Netlify/Pages) URL, and `http://localhost:8080/*`.
   - The key ships in the browser bundle. The restrictions above are what protect it.
   - Allow a few minutes after saving. A `403 PERMISSION_DENIED` from `calendar-json.googleapis.com` means the API isn't enabled or isn't in the key's allowed list. A "referer blocked" error means the site's address isn't in the website list.
3. Put the key in `apiKey`.

**Google Sheet shows**: paste the published CSV link into `showsSheetUrl` and leave `showsCalendar` empty. If both are set, the calendar wins.

**Photos**: replace the images in `public/lovable-uploads/` (`hero.jpg` is the top banner). **Videos**: `src/components/Video.tsx`.

Run locally with `pnpm install && pnpm dev` (http://localhost:8080). Deploy as a static site on Vercel, Netlify or Cloudflare Pages: build command `pnpm build`, output `dist`.

**Before launch, and after every change:** run `pnpm check:mobile` and look at the 360px screenshots. It must pass. See the "Phone-width check" section in the README.
