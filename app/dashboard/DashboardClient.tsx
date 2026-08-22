"use client";

import { useEffect, useMemo, useState } from "react";

type User = {
  id:string; username:string; displayName:string; avatar?:string|null;
  rank:{label:string;level:number;permissions:string[]}
};

type Log = {
  id:number; event_id:string; category:string; action:string; message?:string|null;
  severity:string; player_name?:string|null; server_id?:number|null; discord_id?:string|null;
  license?:string|null; actor_name?:string|null; target_name?:string|null;
  resource_name?:string|null; occurred_at:string;
};

export default function DashboardClient({ user }:{ user:User }) {
  const [logs,setLogs] = useState<Log[]>([]);
  const [q,setQ] = useState("");
  const [category,setCategory] = useState("all");
  const [severity,setSeverity] = useState("all");
  const [stats,setStats] = useState<any>({logs_today:0,staff_actions:0,reports_today:0,flagged_today:0});

  async function load() {
    const params = new URLSearchParams({q,category,severity});
    const [lr,sr] = await Promise.all([
      fetch(`/api/logs?${params}`, {cache:"no-store"}),
      fetch("/api/stats", {cache:"no-store"})
    ]);
    if (lr.ok) setLogs(await lr.json());
    if (sr.ok) setStats(await sr.json());
  }

  useEffect(()=>{ load(); },[q,category,severity]);
  useEffect(()=>{
    const id = setInterval(load, 3000);
    return ()=>clearInterval(id);
  },[q,category,severity]);

  const nav = ["all","staff","player","economy","inventory","vehicle","punishment","anticheat","reports"];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="logo">MG</div><div><strong>MIAMI GARDENS</strong><span>Staff Logs</span></div></div>
        <div className="nav">
          <p className="nav-title">Logs</p>
          {nav.map(x=><button key={x} className={category===x?"active":""} onClick={()=>setCategory(x)}><span>{x==="all"?"Overview":x[0].toUpperCase()+x.slice(1)}</span></button>)}
        </div>
        <div className="account">
          <strong>{user.displayName}</strong>
          <span>{user.rank.label}</span>
          <form action="/api/auth/logout" method="post"><button className="logout">Sign out</button></form>
        </div>
      </aside>

      <main className="main">
        <header className="top">
          <input className="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search player, Discord ID, license, action, plate..." />
          <div className="live">Live polling online</div>
        </header>

        <section className="content">
          <div className="heading">
            <div><h1>Staff Logs</h1><p>Monitor staff actions, player activity and server events.</p></div>
            <span className="rank">{user.rank.label}</span>
          </div>

          <div className="metrics">
            <div className="metric"><span>Logs Today</span><strong>{Number(stats.logs_today||0).toLocaleString()}</strong></div>
            <div className="metric"><span>Staff Actions</span><strong>{Number(stats.staff_actions||0).toLocaleString()}</strong></div>
            <div className="metric"><span>Reports Handled</span><strong>{Number(stats.reports_today||0).toLocaleString()}</strong></div>
            <div className="metric"><span>Flagged Events</span><strong>{Number(stats.flagged_today||0).toLocaleString()}</strong></div>
          </div>

          <div className="filters">
            {["all","warning","critical"].map(x=><button key={x} className={`chip ${severity===x?"active":""}`} onClick={()=>setSeverity(x)}>{x==="all"?"All Events":x}</button>)}
          </div>

          <section className="logs">
            <div className="head"><span>Category</span><span>Action</span><span>Player / Target</span><span>Staff</span><span>Identifier</span><span>Time</span></div>
            {logs.map(log=>(
              <div className="row" key={log.id}>
                <span className="type">{log.category}</span>
                <span className="action"><strong>{log.action}</strong><span>{log.message || log.event_id}</span></span>
                <span>{log.player_name || log.target_name || (log.server_id ? `#${log.server_id}` : "—")}</span>
                <span>{log.actor_name || "System"}</span>
                <span className="id">{log.discord_id || log.license || log.event_id}</span>
                <span className="muted">{new Date(log.occurred_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span>
              </div>
            ))}
            {!logs.length && <div className="empty">No logs found.</div>}
          </section>
        </section>
      </main>
    </div>
  );
}
