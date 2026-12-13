import { NS } from "@ns";
import { getServers, isTargetReady } from "./lib/main";

// FIX: the entire code what the hell did i do here?
export async function main(ns: NS) {
  const servers = getServers(ns);
  const cloudServer = ns.cloud.getServerNames();

  const serversWithMoney = new Map<string, number>();

  let maxStringLength = 0;
  for (const s of servers) {
    if (s.length > maxStringLength) maxStringLength = s.length;
    serversWithMoney.set(s, ns.getServerMaxMoney(s));
  }

  const sorted = Array.from(serversWithMoney).sort((a, b) => a[1] - b[1]);
  const sortedMap = new Map<string, number>(sorted);

  const formatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  for (let [server, maxMoney] of sortedMap) {
    if (server == "home" || cloudServer.includes(server)) continue;
    ns.tprint(
      `[SERVER] ${server.padEnd(maxStringLength)} -> ${(ns.getHackingLevel() >= ns.getServerRequiredHackingLevel(server)).toString().padEnd(5)} ${isTargetReady(ns, server).toString().padEnd(5)} ${Math.ceil(
        ns.getWeakenTime(server) / 1000 / 60,
      )
        .toString()
        .padEnd(3)} ${formatter.format(maxMoney)}`,
    );
  }
}
