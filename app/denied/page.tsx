export default function Denied() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="logo">MG</div>
        <div className="eyebrow">ACCESS DENIED</div>
        <h1>Staff Role Required</h1>
        <p>Your Discord account does not currently have an approved Miami Gardens staff role.</p>
        <a className="discord-btn" href="/api/auth/discord">Verify Discord Again</a>
      </section>
    </main>
  );
}
