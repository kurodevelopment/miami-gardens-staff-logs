import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function GET() {
  const state = crypto.randomBytes(24).toString("hex");
  const store = await cookies();
  store.set("mg_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/"
  });

  const redirectUri = `${process.env.APP_URL}/api/auth/discord/callback`;
  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID || "",
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "identify guilds.members.read",
    state,
    prompt: "consent"
  });

  return NextResponse.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
}
