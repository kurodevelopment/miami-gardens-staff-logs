import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function Dashboard() {
  const user = await getSession();
  if (!user) redirect("/");
  return <DashboardClient user={user} />;
}
