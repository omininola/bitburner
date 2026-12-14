import { NS } from "@ns";
import { calcFreeRam } from "./lib/calc";
import { SHARE_RATIO } from "./lib/const";
import { copy } from "./lib/copy";
import { getServers } from "./lib/main";

export async function main(ns: NS) {
  const servers = getServers(ns);

  const script = "batch/share.js";

  while (true) {
    for (const server of servers) {
      copy(ns, script);

      const free = calcFreeRam(ns, server);
      const toUse = free * SHARE_RATIO;

      const threads = Math.floor(toUse / ns.getScriptRam(script));
      if (threads <= 0) continue;

      ns.exec(script, server, { threads: threads });
    }

    await ns.sleep(10 * 1000); // 10 seconds
  }
}
