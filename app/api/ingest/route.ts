import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

function text(v: unknown, max: number) {
  if (v === null || v === undefined || v === "") return null;
  return String(v).slice(0, max);
}

export async function POST(req: NextRequest) {
  const expected = process.env.FIVEM_INGEST_API_KEY || "";
  const auth = req.headers.get("authorization") || "";
  if (!expected || auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "BAD_INGEST_KEY" }, { status: 401 });
  }

  const body = await req.json();
  const eventId = text(body.eventId, 80);
  const category = text(body.category, 48)?.toLowerCase();
  const action = text(body.action, 96);

  if (!eventId || !category || !action) {
    return NextResponse.json({ error: "eventId, category, action required" }, { status: 400 });
  }

  const severity = ["info","notice","warning","critical"].includes(body.severity)
    ? body.severity
    : "info";

  try {
    const rows = await sql`
      INSERT INTO logs (
        event_id, category, action, message, severity,
        player_name, server_id, discord_id, license,
        actor_name, actor_discord_id, target_name, target_server_id,
        resource_name, details
      ) VALUES (
        ${eventId}, ${category}, ${action}, ${text(body.message,512)}, ${severity},
        ${text(body.playerName,128)}, ${body.serverId ?? null}, ${text(body.discordId,32)}, ${text(body.license,128)},
        ${text(body.actorName,128)}, ${text(body.actorDiscordId,32)}, ${text(body.targetName,128)}, ${body.targetServerId ?? null},
        ${text(body.resource,128)}, ${sql.json(body.details || {})}
      )
      RETURNING id
    `;
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch (e: any) {
    if (String(e?.code) === "23505") return NextResponse.json({ duplicate: true });
    console.error(e);
    return NextResponse.json({ error: "INGEST_FAILED" }, { status: 500 });
  }
}
