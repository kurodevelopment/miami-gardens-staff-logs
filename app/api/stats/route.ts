import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { sql } from "@/lib/db";

export async function GET() {
  const user = await getSession();
  if (!user?.rank.permissions.includes("view")) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const rows = await sql`
    SELECT
      COUNT(*) FILTER (WHERE occurred_at >= CURRENT_DATE) AS logs_today,
      COUNT(*) FILTER (WHERE category='staff' AND occurred_at >= CURRENT_DATE) AS staff_actions,
      COUNT(*) FILTER (WHERE category='reports' AND occurred_at >= CURRENT_DATE) AS reports_today,
      COUNT(*) FILTER (WHERE severity IN ('warning','critical') AND occurred_at >= CURRENT_DATE) AS flagged_today
    FROM logs
  `;

  return NextResponse.json(rows[0]);
}
