import { NS } from "@ns";
import { getServers } from "./lib/main";

export async function main(ns: NS) {
  const servers = getServers(ns);
  for (const s of servers) {
    if (!ns.hasRootAccess(s)) continue;
    ns.tprint(`${s} ==> ${ns.format.ram(ns.getServerMaxRam(s))}`);
  }
}
