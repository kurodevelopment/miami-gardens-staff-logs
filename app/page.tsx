import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="logo">MG</div>
        <div className="eyebrow">AUTHORIZED PERSONNEL ONLY</div>
        <h1>Staff Logs</h1>
        <p>
          This area is restricted to authorized Miami Gardens staff members.
          Your access level is verified directly through Discord.
        </p>
        <a className="discord-btn" href="/api/auth/discord">
          Continue with Discord
        </a>
        <p style={{fontSize:10,marginTop:18}}>
          Your Discord server roles determine your website rank and permissions.
        </p>
      </section>
    </main>
  );
}
