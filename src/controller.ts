import { NS } from "@ns";
import { getServers, exec } from "lib/main";
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from "./lib/calc";
import { TIME_WINDOW } from "./lib/const";
import { root } from "./lib/root";
import { checkTarget } from "./lib/setup";

const rooted = new Set<string>();

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  const servers = getServers(ns);

  // root every server
  root(ns, servers, rooted);

  // find a target
  const target = getTarget(ns);
  await ns.sleep(await checkTarget(ns, target, rooted));
  ns.print(`[INFO] done setting up target (${target})`);

  // find the best percentage to steal from target
  let hackPercent = calcHackPercent(ns, target);

  ns.print(`[INFO] starting batches`);
  while (true) {
    const servers = getServers(ns);
    let unrooted = new Set<string>();
    for (const server of servers.values()) {
      if (!rooted.has(server)) unrooted.add(server);
    }

    if (unrooted.size > 0) root(ns, unrooted, rooted);

    const threads = calcThreads(ns, target, hackPercent);
    const ramUsage = calcRamUsage(ns, threads);

    if (rooted.size == 0) {
      ns.print("[WARN] no servers available");
      break;
    }

    let rootedTried = 0;
    let batchesSent = 0;

    for (const server of rooted) {
      const freeRam = calcFreeRam(ns, server);

      if (freeRam < ramUsage.total) {
        rootedTried++;
        if (rootedTried >= rooted.size) {
          await ns.sleep(
            ns.getWeakenTime(target) - batchesSent * TIME_WINDOW * 4,
          );
          rootedTried = 0;
        }
        continue;
      }

      const delay = calcDelay(ns, target);

      const pidHack = exec(
        ns,
        target,
        server,
        "hack",
        threads["hack"],
        delay["hack"],
      );
      const pidWeakenHack = exec(
        ns,
        target,
        server,
        "weaken",
        threads["weakenHack"],
        delay["weakenHack"],
      );
      const pidGrow = exec(
        ns,
        target,
        server,
        "grow",
        threads["grow"],
        delay["grow"],
      );
      const pidWeakenGrow = exec(
        ns,
        target,
        server,
        "weaken",
        threads["weakenGrow"],
        delay["weakenGrow"],
      );

      batchesSent++;
      await ns.sleep(TIME_WINDOW * 4);
    }

    await ns.sleep(TIME_WINDOW);
  }
}

// TODO: implement getTarget
export function getTarget(ns: NS) {
  const target = ns.args[0] ? ns.args[0].toString() : "phantasy";
  return target;
}

// TODO: implement calcHackPercent
export function calcHackPercent(ns: NS, target: string) {
  const percent = ns.args[1] ? Number(ns.args[1]) : 20;
  return percent / 100;
}
