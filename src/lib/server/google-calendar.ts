import { db } from "./db";
import * as schema from "./db/schema";
import { eq, and } from "drizzle-orm";

type GoogleTokenResponse = {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
  token_type: string;
  id_token?: string;
};

export type NormalizedCalendarEvent = {
  id: string;
  summary: string;
  description?: string;
  startDateTime?: string;
  endDateTime?: string;
  hangoutLink?: string;
  meetUrl?: string;
  attendees: Array<{ email?: string; responseStatus?: string; displayName?: string }>;
};

async function getGoogleAccount(userId: string) {
  const rows = await db
    .select()
    .from(schema.account)
    .where(and(eq(schema.account.userId, userId), eq(schema.account.providerId, "google")))
    .limit(1);
  return rows[0] || null;
}

async function updateAccountTokens(accountId: string, update: Partial<typeof schema.account.$inferInsert>) {
  await db
    .update(schema.account)
    .set({
      accessToken: update.accessToken,
      refreshToken: update.refreshToken ?? undefined,
      scope: update.scope ?? undefined,
      accessTokenExpiresAt: update.accessTokenExpiresAt ?? undefined,
      updatedAt: new Date(),
    })
    .where(eq(schema.account.id, accountId));
}

async function refreshAccessToken(currentRefreshToken: string): Promise<GoogleTokenResponse> {
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    grant_type: "refresh_token",
    refresh_token: currentRefreshToken,
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to refresh Google token: ${res.status} ${errText}`);
  }
  return (await res.json()) as GoogleTokenResponse;
}

export async function getValidGoogleAccessToken(userId: string): Promise<string | null> {
  const account = await getGoogleAccount(userId);
  if (!account) return null;

  const now = Date.now();
  const expiresAt = account.accessTokenExpiresAt ? new Date(account.accessTokenExpiresAt).getTime() : 0;
  const accessTokenLooksValid = Boolean(account.accessToken) && expiresAt > now + 60_000; // 1 min buffer

  if (accessTokenLooksValid) return account.accessToken as string;

  if (!account.refreshToken) return account.accessToken || null;

  // Refresh
  const token = await refreshAccessToken(account.refreshToken);
  const newExpiresAt = new Date(Date.now() + token.expires_in * 1000);
  await updateAccountTokens(account.id, {
    accessToken: token.access_token,
    // Some refresh responses omit refresh_token; keep existing if omitted
    refreshToken: token.refresh_token ?? account.refreshToken,
    scope: token.scope ?? account.scope ?? undefined,
    accessTokenExpiresAt: newExpiresAt,
  });
  return token.access_token;
}

export async function listUpcomingEvents(userId: string, opts?: { maxResults?: number; timeMin?: string; timeMax?: string }) {
  const token = await getValidGoogleAccessToken(userId);
  if (!token) return [] as NormalizedCalendarEvent[];

  const params = new URLSearchParams({
    calendarId: "primary",
    maxResults: String(opts?.maxResults ?? 10),
    singleEvents: "true",
    orderBy: "startTime",
    timeMin: opts?.timeMin ?? new Date().toISOString(),
  });
  if (opts?.timeMax) params.set("timeMax", opts.timeMax);

  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    // If unauthorized, try once to refresh and retry
    if (res.status === 401) {
      const account = await getGoogleAccount(userId);
      if (account?.refreshToken) {
        const refreshed = await refreshAccessToken(account.refreshToken);
        const newExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000);
        await updateAccountTokens(account.id, {
          accessToken: refreshed.access_token,
          refreshToken: refreshed.refresh_token ?? account.refreshToken,
          scope: refreshed.scope ?? account.scope ?? undefined,
          accessTokenExpiresAt: newExpiresAt,
        });
        const retry = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`, {
          headers: { Authorization: `Bearer ${refreshed.access_token}` },
        });
        if (!retry.ok) return [] as NormalizedCalendarEvent[];
        const retryJson = await retry.json();
        return normalizeEvents(retryJson?.items || []);
      }
    }
    return [] as NormalizedCalendarEvent[];
  }
  const json = await res.json();
  return normalizeEvents(json?.items || []);
}

function normalizeEvents(items: any[]): NormalizedCalendarEvent[] {
  return items.map((ev) => {
    const attendees = Array.isArray(ev.attendees) ? ev.attendees.map((a: any) => ({
      email: a.email,
      responseStatus: a.responseStatus,
      displayName: a.displayName,
    })) : [];

    const meetUrl = ev.conferenceData?.entryPoints?.find((p: any) => p.entryPointType === "video")?.uri
      || ev.hangoutLink
      || undefined;

    return {
      id: ev.id,
      summary: ev.summary || "(no title)",
      description: ev.description || undefined,
      startDateTime: ev.start?.dateTime || ev.start?.date || undefined,
      endDateTime: ev.end?.dateTime || ev.end?.date || undefined,
      hangoutLink: ev.hangoutLink || undefined,
      meetUrl,
      attendees,
    } satisfies NormalizedCalendarEvent;
  });
}


