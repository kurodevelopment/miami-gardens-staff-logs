import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user?.rank.permissions.includes("view")) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const q = (req.nextUrl.searchParams.get("q") || "").slice(0,100);
  const category = (req.nextUrl.searchParams.get("category") || "all").slice(0,48);
  const severity = (req.nextUrl.searchParams.get("severity") || "all").slice(0,16);

  const rows = await sql`
    SELECT id,event_id,category,action,message,severity,player_name,server_id,
           discord_id,license,actor_name,actor_discord_id,target_name,target_server_id,
           resource_name,details,occurred_at
    FROM logs
    WHERE (${category} = 'all' OR category = ${category})
      AND (${severity} = 'all' OR severity = ${severity})
      AND (
        ${q} = '' OR
        event_id ILIKE ${'%' + q + '%'} OR
        action ILIKE ${'%' + q + '%'} OR
        COALESCE(message,'') ILIKE ${'%' + q + '%'} OR
        COALESCE(player_name,'') ILIKE ${'%' + q + '%'} OR
        COALESCE(discord_id,'') ILIKE ${'%' + q + '%'} OR
        COALESCE(license,'') ILIKE ${'%' + q + '%'} OR
        COALESCE(actor_name,'') ILIKE ${'%' + q + '%'} OR
        COALESCE(resource_name,'') ILIKE ${'%' + q + '%'}
      )
    ORDER BY occurred_at DESC
    LIMIT 100
  `;

  return NextResponse.json(rows);
}
