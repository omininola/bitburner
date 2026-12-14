import { NS } from "@ns";
import { calcFreeRam } from "./lib/calc";
import { SCRIPTS, SHARE_RATIO } from "./lib/const";
import { getServers } from "./lib/main";

export async function main(ns: NS) {
  const servers = getServers(ns);

  while (true) {
    for (const server of servers) {
      if (ns.scriptRunning(SCRIPTS.share, server)) continue;

      const free = calcFreeRam(ns, server);
      const toUse = free * SHARE_RATIO;

      const threads = Math.floor(toUse / ns.getScriptRam(SCRIPTS.share));
      if (threads <= 0) continue;

      ns.exec(SCRIPTS.share, server, { threads: threads });
    }

    await ns.sleep(100); // 10 seconds
  }
}
