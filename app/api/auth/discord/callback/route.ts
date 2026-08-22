import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { resolveRank } from "@/lib/roles";
import { setSession } from "@/lib/session";

const API = "https://discord.com/api/v10";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const store = await cookies();
  const expectedState = store.get("mg_oauth_state")?.value;
  store.delete("mg_oauth_state");

  if (!code || !state || !expectedState || state !== expectedState) {
    return new NextResponse("Invalid OAuth state", { status: 400 });
  }

  const redirectUri = `${process.env.APP_URL}/api/auth/discord/callback`;

  const tokenRes = await fetch(`${API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID || "",
      client_secret: process.env.DISCORD_CLIENT_SECRET || "",
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri
    })
  });

  if (!tokenRes.ok) return new NextResponse("Discord token exchange failed", { status: 401 });
  const token = await tokenRes.json();

  const headers = { Authorization: `Bearer ${token.access_token}` };

  const [userRes, memberRes] = await Promise.all([
    fetch(`${API}/users/@me`, { headers }),
    fetch(`${API}/users/@me/guilds/${process.env.DISCORD_GUILD_ID}/member`, { headers })
  ]);

  if (!userRes.ok || !memberRes.ok) {
    return NextResponse.redirect(new URL("/denied", req.url));
  }

  const user = await userRes.json();
  const member = await memberRes.json();
  const rank = resolveRank(member.roles || []);

  if (!rank) return NextResponse.redirect(new URL("/denied", req.url));

  const avatar = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
    : null;

  await setSession({
    id: user.id,
    username: user.username,
    displayName: user.global_name || member.nick || user.username,
    avatar,
    rank
  });

  return NextResponse.redirect(new URL("/dashboard", req.url));
}
