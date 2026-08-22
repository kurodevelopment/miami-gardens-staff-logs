export type Rank = {
  label: string;
  level: number;
  permissions: string[];
};

const defs = [
  ["ROLE_OWNER","Owner",100,["view","notes","bookmarks","audit","settings"]],
  ["ROLE_CO_OWNER","Co Owner",95,["view","notes","bookmarks","audit","settings"]],
  ["ROLE_OPERATIONS","Operations",90,["view","notes","bookmarks","audit"]],
  ["ROLE_HEAD_MANAGEMENT","Head Management",85,["view","notes","bookmarks","audit"]],
  ["ROLE_MANAGEMENT","Management",80,["view","notes","bookmarks","audit"]],
  ["ROLE_STAFF_MANAGEMENT","Staff Management",75,["view","notes","bookmarks","audit"]],
  ["ROLE_DEVELOPER","Developer",70,["view","notes","bookmarks"]],
  ["ROLE_HEAD_ADMIN","Head Admin",60,["view","notes","bookmarks"]],
  ["ROLE_LEAD_ADMIN","Lead Admin",50,["view","notes","bookmarks"]],
  ["ROLE_GAME_ADMIN","Game Admin",40,["view","notes","bookmarks"]]
] as const;

export function resolveRank(roleIds: string[]): Rank | null {
  const set = new Set(roleIds);
  const found = defs
    .map(([env,label,level,permissions]) => ({ id: process.env[env] || "", label, level, permissions: [...permissions] }))
    .filter((r) => r.id && set.has(r.id))
    .sort((a,b) => b.level - a.level)[0];
  return found || null;
}
