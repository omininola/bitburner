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

  for (let [server, maxMoney] of sortedMap) {
    if (server == "home" || cloudServer.includes(server)) continue;

    const serverName = server.padEnd(maxStringLength);
    const isHackable =
      ns.getHackingLevel() >= ns.getServerRequiredHackingLevel(server);
    const isReady = isTargetReady(ns, server);

    const hackableStr = isHackable.toString().padEnd(5);
    const readyStr = isReady.toString().padEnd(5);

    const timeToWeaken = ns.format.time(ns.getWeakenTime(server)).padEnd(30);
    const money = ns.format.money(maxMoney);

    ns.tprint(
      `[TARGET] ${serverName} | ${isHackable ? "\u001b[36m" : "\u001b[33m"}hacking level: ${hackableStr}\u001b[0m | ${isReady ? "\u001b[36m" : "\u001b[33m"}target ready: ${readyStr}\u001b[0m | ${timeToWeaken} | ${money}`,
    );

    // 10 hours 60 minutes 60 seconds
  }
}
