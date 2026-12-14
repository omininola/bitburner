import { NS } from "@ns";
import { getServers, exec, isTargetReady } from "lib/main";
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from "./lib/calc";
import { TIME_WINDOW } from "./lib/const";
import { root } from "./lib/root";
import { checkTarget } from "./lib/setup";
import { Delay, Target, Threads } from "./types/types";

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  const rooted = new Set<string>();
  const servers = getServers(ns);

  // root every server
  root(ns, servers, rooted);
  ns.print(`[INFO] rooting initial servers (${servers.size})`);

  // find a target
  const target = getTarget(ns, servers);
  await ns.sleep(await checkTarget(ns, target, rooted));
  ns.print(`[INFO] done setting up target (${target})`);

  // find the best percentage to steal from target
  let hackPercent = calcHackPercent(ns, target);

  ns.print(
    `[INFO] starting batches [${ns.format.time(ns.getWeakenTime(target) + TIME_WINDOW * 2)}]`,
  );
  while (true) {
    const servers = getServers(ns);
    let unrooted = new Set<string>();
    for (const server of servers.values()) {
      if (!rooted.has(server)) unrooted.add(server);
    }

    if (unrooted.size > 0) root(ns, unrooted, rooted);
    if (rooted.size == 0) {
      ns.print("[WARN] no servers available");
      break;
    }

    const threads = calcThreads(ns, target, hackPercent);
    const ramUsage = calcRamUsage(ns, threads);
    const delay = calcDelay(ns, target);

    let rootedTried = 0;
    let batchesSent = 0;
    for (const server of rooted) {
      const freeRam = calcFreeRam(ns, server);

      if (freeRam < ramUsage.total) {
        rootedTried++;
        if (rootedTried >= rooted.size) {
          const sleepTime =
            ns.getWeakenTime(target) - batchesSent * TIME_WINDOW * 4;
          await ns.sleep(sleepTime);
          rootedTried = 0;
        }
        continue;
      }

      execBatch(ns, target, server, threads, delay);

      batchesSent++;
      await ns.sleep(TIME_WINDOW * 4);
    }

    await ns.sleep(TIME_WINDOW);
  }
}

function execBatch(
  ns: NS,
  target: string,
  server: string,
  threads: Threads,
  delay: Delay,
) {
  const hackPid = exec(
    ns,
    target,
    server,
    "hack",
    threads["hack"],
    delay["hack"],
  );
  const weakenHackPid = exec(
    ns,
    target,
    server,
    "weaken",
    threads["weakenHack"],
    delay["weakenHack"],
  );
  const growPid = exec(
    ns,
    target,
    server,
    "grow",
    threads["grow"],
    delay["grow"],
  );
  const weakenGrowPid = exec(
    ns,
    target,
    server,
    "weaken",
    threads["weakenGrow"],
    delay["weakenGrow"],
  );

  if (hackPid == 0 || weakenHackPid == 0 || growPid == 0 || weakenGrowPid == 0)
    throw new Error("batch failed to exec");
}

// TODO: implement getTarget
// the plan is to make the target dynamic based on player current level
// and target weaken time
//
// NOTE: this should return a target set based on score eventually every
// target should be ready and being attacked if enough RAM is granted
export function getTarget(ns: NS, servers: Set<string>) {
  const targets = servers;
  const hackLevel = ns.getHackingLevel();

  const cloudServers = ns.cloud.getServerNames();

  let availableTargets: Target[] = [];
  for (const target of targets) {
    if (target == "home") continue;
    if (cloudServers.includes(target)) continue;

    const maxMoney = ns.getServerMaxMoney(target);
    if (maxMoney == 0) continue;

    const weakenTime = ns.getWeakenTime(target);

    const requiredLevel = ns.getServerRequiredHackingLevel(target);
    if (hackLevel >= requiredLevel)
      availableTargets.push({
        name: target,
        weakenTime: weakenTime,
        maxMoney: maxMoney,
        isReady: isTargetReady(ns, target),
        isGettingReady: false,
      });
  }

  let bestAvailable = null;
  for (const target of availableTargets) {
    if (!bestAvailable) bestAvailable = target;

    const oldScore = bestAvailable.maxMoney / bestAvailable.weakenTime;
    const score = target.maxMoney / target.weakenTime;

    if (score > oldScore) bestAvailable = target;
    // ns.tprint(
    //   `${target.name} ==> wt: ${ns.format.time(target.weakenTime)} | mm: ${ns.format.money(target.maxMoney)}`,
    // );
  }

  // ns.tprint(bestAvailable);

  const target = ns.args[0] ? ns.args[0].toString() : "phantasy";
  return target;
}

// TODO: implement calcHackPercent
// the plan is to make the percentage dynamic based on target, current
// player hack level and cpu cores
export function calcHackPercent(ns: NS, target: string) {
  const percent = ns.args[1] ? Number(ns.args[1]) : 20;
  return percent / 100;
}
