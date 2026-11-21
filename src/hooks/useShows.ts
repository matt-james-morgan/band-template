import { useQuery } from "@tanstack/react-query";
import { bandConfig } from "@/config/bandConfig";
import { useGoogleSheetPublished } from "@/hooks/useGoogleSheetPublished";

// One show, whichever source it came from (Google Calendar or Google Sheet).
export interface Show {
  id: string;
  title: string;
  subtitle?: string;
  location?: string;
  month: string; // "NOV"
  day: string; // "22"
  time?: string; // "7:00 PM"
  ticketUrl?: string;
  free?: boolean;
}

const MAX_CALENDAR_SHOWS = 20;

const { calendarId, apiKey } = bandConfig.showsCalendar;
const calendarConfigured = !!calendarId && !!apiKey;
const sheetConfigured = !calendarConfigured && !!bandConfig.showsSheetUrl;

export const showsSource: "calendar" | "sheet" | null = calendarConfigured
  ? "calendar"
  : sheetConfigured
    ? "sheet"
    : null;

// ── Google Calendar ─────────────────────────

interface CalendarEvent {
  id: string;
  summary?: string;
  location?: string;
  description?: string;
  start: { date?: string; dateTime?: string };
}

// First http(s) link in the event description (descriptions may contain HTML).
const firstUrl = (text?: string) =>
  text?.match(/https?:\/\/[^\s"'<>]+/)?.[0].replace(/&amp;/g, "&");

// Calendar locations are often full addresses; show just the place name ("The Rex Hotel…").
const placeName = (location?: string) => location?.split(",")[0].trim() || undefined;

const calendarEventToShow = (event: CalendarEvent, timeZone: string): Show => {
  const allDay = !event.start.dateTime;
  // All-day dates ("2026-12-05") are read at noon UTC so they never shift a day.
  const start = new Date(allDay ? `${event.start.date}T12:00:00Z` : event.start.dateTime!);
  const tz = allDay ? "UTC" : timeZone;

  return {
    id: event.id,
    title: event.summary || "TBA",
    location: placeName(event.location),
    month: start.toLocaleString("en-US", { month: "short", timeZone: tz }).toUpperCase(),
    day: start.toLocaleString("en-US", { day: "numeric", timeZone: tz }),
    time: allDay
      ? undefined
      : start.toLocaleString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }),
    ticketUrl: firstUrl(event.description),
    free: /\bfree\b/i.test(event.description ?? ""),
  };
};

const fetchCalendarShows = async (): Promise<Show[]> => {
  const params = new URLSearchParams({
    key: apiKey,
    timeMin: new Date().toISOString(), // upcoming only: past shows drop off on their own
    singleEvents: "true", // expand repeating events
    orderBy: "startTime",
    maxResults: String(MAX_CALENDAR_SHOWS),
  });
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
  );
  if (!response.ok) throw new Error(`Failed to fetch Google Calendar: ${response.status}`);
  const body: { timeZone?: string; items?: CalendarEvent[] } = await response.json();
  const timeZone = body.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (body.items ?? []).map((event) => calendarEventToShow(event, timeZone));
};

// ── Google Sheet ────────────────────────────

const sheetDate = (dateStr: string) => {
  if (!dateStr) return { month: "", day: "" };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) {
    const parts = dateStr.split(" ");
    if (parts.length >= 2) {
      return { month: parts[0].slice(0, 3).toUpperCase(), day: parts[1].replace(",", "") };
    }
    return { month: "", day: dateStr };
  }
  return {
    month: d.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    day: String(d.getDate()),
  };
};

// ── Hook ────────────────────────────────────

/** Upcoming shows from whichever source is set in bandConfig (the calendar wins if both are). */
export const useShows = () => {
  const calendar = useQuery<Show[]>({
    queryKey: ["calendarShows", calendarId],
    queryFn: fetchCalendarShows,
    enabled: showsSource === "calendar",
    staleTime: 5 * 60 * 1000,
  });

  const sheet = useGoogleSheetPublished({
    sheetUrl: bandConfig.showsSheetUrl,
    enabled: showsSource === "sheet",
  });

  if (showsSource === "calendar") return calendar;

  return {
    ...sheet,
    data: sheet.data?.map(
      (row, i): Show => ({
        id: String(i),
        title: row.nameOfProduction ?? "",
        subtitle: row.subtitle,
        location: row.location,
        ...sheetDate(row.date ?? ""),
        time: row.time,
        ticketUrl: row.linkToSite,
        free: !row.linkToSite,
      }),
    ),
  };
};
