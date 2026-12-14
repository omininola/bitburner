import { NS } from "@ns";
import { getServers, exec } from "lib/main";
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from "./lib/calc";
import { ROOTED, TIME_WINDOW } from "./lib/const";
import { root } from "./lib/root";
import { checkTarget } from "./lib/setup";

export async function main(ns: NS) {
  const servers = getServers(ns);

  // root every server
  root(ns, servers);

  // find a target
  const target = getTarget(ns);
  await ns.sleep(await checkTarget(ns, target));

  // find the best percentage to steal from target
  let hackPercent = calcHackPercent(ns, target);

  while (true) {
    const servers = getServers(ns);
    let unrooted = [];
    for (const server of servers.values()) {
      if (!ROOTED.includes(server)) unrooted.push(server);
    }

    root(ns, unrooted);

    const threads = calcThreads(ns, target, hackPercent);
    const ramUsage = calcRamUsage(ns, threads);

    if (ROOTED.length == 0) {
      ns.tprint("No server could run the batch.");
      break;
    }

    let rootedTried = 0;
    let batchesSent = 0;
    for (const server of ROOTED) {
      const freeRam = calcFreeRam(ns, server);

      if (freeRam < ramUsage.total) {
        rootedTried++;
        if (rootedTried >= ROOTED.length) {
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
function getTarget(ns: NS) {
  const target = ns.args[0] ? ns.args[0].toString() : "phantasy";
  return target;
}

// TODO: implement calcHackPercent
export function calcHackPercent(ns: NS, target: string) {
  return 20 / 100;
}
