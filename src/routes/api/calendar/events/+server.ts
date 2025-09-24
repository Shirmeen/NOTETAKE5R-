import type { RequestHandler } from "@sveltejs/kit";
import { getSessionFromEvent } from "$lib/server/auth-utils";
import { listUpcomingEvents } from "$lib/server/google-calendar";

export const GET: RequestHandler = async (event) => {
  const session = await getSessionFromEvent(event);
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    const url = new URL(event.request.url);
    const maxResults = url.searchParams.get("maxResults");
    const timeMin = url.searchParams.get("timeMin") ?? undefined;
    const timeMax = url.searchParams.get("timeMax") ?? undefined;

    const events = await listUpcomingEvents(session.user.id, {
      maxResults: maxResults ? Number(maxResults) : undefined,
      timeMin,
      timeMax,
    });

    return new Response(JSON.stringify({ events }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("calendar events error", err);
    return new Response(JSON.stringify({ events: [] }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  }
};


