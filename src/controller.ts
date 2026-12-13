import { NS } from "@ns";
import { getServers } from "lib/main";

const TIME_WINDOW = 50; // time in ms

const scripts = {
  hack: "batch/hack.js",
  grow: "batch/grow.js",
  weaken: "batch/weaken.js",
};

type Method = "hack" | "grow" | "weaken";

type Threads = {
  hack: number;
  weakenHack: number;
  grow: number;
  weakenGrow: number;
};

const rooted: string[] = [];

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
      if (!rooted.includes(server)) unrooted.push(server);
    }

    root(ns, unrooted);

    const threads = calcThreads(ns, target, hackPercent);
    const ramUsage = calcRamUsage(ns, threads);

    if (rooted.length == 0) {
      ns.tprint("No server could run the batch.");
      break;
    }

    // NOTE: for now we have a single batch per server
    // in the future we should have a batch in anywhere it could fit
    let rootedTried = 0;
    let batchesSent = 0;
    for (const server of rooted) {
      const freeRam = calcFreeRam(ns, server);
      const totalRamUsage =
        ramUsage.hack +
        ramUsage.weakenHack +
        ramUsage.grow +
        ramUsage.weakenGrow;

      if (freeRam < totalRamUsage) {
        rootedTried++;
        if (rootedTried >= rooted.length) {
          await ns.sleep(
            ns.getWeakenTime(target) - batchesSent * TIME_WINDOW * 4,
          );
          rootedTried = 0;
        }
        continue;
      }

      const delay = calcDelay(ns, target);

      // NOTE: how to decide which script goes where?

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

function root(ns: NS, servers: Set<string> | string[]) {
  for (const server of servers) {
    if (server == "home") {
      rooted.push("home");
      continue;
    }

    if (ns.hasRootAccess(server)) {
      ns.scp(Object.values(scripts), server, "home");
      rooted.push(server);
      continue;
    }

    let ports = 0;
    if (ns.fileExists("BruteSSH.exe", "home")) {
      ns.brutessh(server);
      ports++;
    }
    if (ns.fileExists("FTPCrack.exe", "home")) {
      ns.ftpcrack(server);
      ports++;
    }
    if (ns.fileExists("relaySMTP.exe", "home")) {
      ns.relaysmtp(server);
      ports++;
    }
    if (ns.fileExists("HTTPWorm.exe", "home")) {
      ns.httpworm(server);
      ports++;
    }
    if (ns.fileExists("SQLInject.exe", "home")) {
      ns.sqlinject(server);
      ports++;
    }

    if (ports >= ns.getServerNumPortsRequired(server)) {
      ns.nuke(server);
      ns.scp(Object.values(scripts), server, "home");
      rooted.push(server);
    }
  }
}

// TODO: implement getTarget
function getTarget(ns: NS) {
  const target = "phantasy";
  return target;
}

async function checkTarget(ns: NS, target: string) {
  if (!isTargetReady(ns, target)) return await setupTarget(ns, target);
  return 0;
}

function isTargetReady(ns: NS, target: string) {
  const maxMoney = ns.getServerMaxMoney(target);
  const curMoney = ns.getServerMoneyAvailable(target);

  const minSec = ns.getServerMinSecurityLevel(target);
  const curSec = ns.getServerSecurityLevel(target);

  return maxMoney == curMoney && minSec == curSec;
}

async function setupTarget(ns: NS, target: string) {
  const threads = calcThreadsForSetup(ns, target);

  let currGrowThreads = threads.grow;
  let currWeakenThreads = threads.weaken;

  let rootedTried = 0;

  const growRam = ns.getScriptRam(scripts.grow);
  const weakenRam = ns.getScriptRam(scripts.weaken);

  while (currGrowThreads > 0) {
    for (const server of rooted) {
      rootedTried++;
      if (rootedTried == rooted.length) {
        await ns.sleep(ns.getGrowTime(target));
        rootedTried = 0;
        continue;
      }

      const freeRam = calcFreeRam(ns, server);

      const growFit = Math.min(Math.floor(freeRam / growRam), currGrowThreads);
      if (growFit <= 0) continue;

      const growPid = exec(ns, target, server, "grow", growFit, 0);
      if (growPid == 0) continue;

      currGrowThreads -= growFit;
      if (currGrowThreads <= 0) break;
    }
  }

  while (currWeakenThreads > 0) {
    for (const server of rooted) {
      rootedTried++;
      if (rootedTried == rooted.length) {
        await ns.sleep(ns.getWeakenTime(target));
        rootedTried = 0;
        continue;
      }

      const freeRam = calcFreeRam(ns, server);

      const weakenFit = Math.min(
        Math.floor(freeRam / weakenRam),
        currWeakenThreads,
      );
      if (weakenFit <= 0) continue;

      const weakenPid = exec(ns, target, server, "weaken", weakenFit, 0);
      if (weakenPid == 0) continue;

      currWeakenThreads -= weakenFit;
      if (currWeakenThreads <= 0) break;
    }
  }

  return ns.getWeakenTime(target);
}

// TODO: implement calcHackPercent
function calcHackPercent(ns: NS, target: string) {
  return 20 / 100;
}

function calcRamUsage(ns: NS, threads: Threads): Threads {
  const hack = ns.getScriptRam(scripts.hack) * threads.hack;
  const weakenHack = ns.getScriptRam(scripts.weaken) * threads.weakenHack;
  const grow = ns.getScriptRam(scripts.grow) * threads.grow;
  const weakenGrow = ns.getScriptRam(scripts.weaken) * threads.weakenGrow;

  return { hack, weakenHack, grow, weakenGrow };
}

function calcThreads(ns: NS, target: string, hackPercent: number): Threads {
  const maxMoney = ns.getServerMaxMoney(target);
  const assumedStolenAmount = maxMoney * hackPercent;

  const weakenPower = ns.weakenAnalyze(1);

  let hack = Math.floor(ns.hackAnalyzeThreads(target, assumedStolenAmount));
  const hackSec = ns.hackAnalyzeSecurity(hack, target);

  let weakenHack = Math.ceil(hackSec / weakenPower);

  const stolenAmount = Math.ceil(maxMoney * (ns.hackAnalyze(target) * hack));
  const multiplier = maxMoney / (maxMoney - stolenAmount);
  let grow = Math.ceil(ns.growthAnalyze(target, multiplier));
  const growSec = ns.growthAnalyzeSecurity(grow);

  let weakenGrow = Math.ceil(growSec / weakenPower);

  return { hack, weakenHack, grow, weakenGrow };
}

function calcThreadsForSetup(ns: NS, target: string) {
  const maxMoney = ns.getServerMaxMoney(target);
  const curMoney = ns.getServerMoneyAvailable(target);

  const minSec = ns.getServerMinSecurityLevel(target);
  const curSec = ns.getServerSecurityLevel(target);

  const weakenPower = ns.weakenAnalyze(1);

  const multiplier = maxMoney / curMoney;
  let grow = Math.ceil(ns.growthAnalyze(target, multiplier));
  const growSec = ns.growthAnalyzeSecurity(grow);

  const weakenGrow = Math.ceil(growSec / weakenPower);
  const weakenOverflow = Math.ceil((curSec - minSec) / weakenPower);

  let weaken = weakenGrow + weakenOverflow;

  return { grow, weaken };
}

function calcFreeRam(ns: NS, server: string) {
  const max = ns.getServerMaxRam(server);
  const used = ns.getServerUsedRam(server);
  return max - used;
}

function calcDelay(ns: NS, target: string): Threads {
  const hackTime = ns.getHackTime(target);
  const growTime = ns.getGrowTime(target);
  const weakenTime = ns.getWeakenTime(target);

  const hack = weakenTime - hackTime - TIME_WINDOW;
  const weakenHack = 0;
  const grow = weakenTime - growTime + TIME_WINDOW;
  const weakenGrow = TIME_WINDOW * 2;

  return { hack, weakenHack, grow, weakenGrow };
}

function exec(
  ns: NS,
  target: string,
  server: string,
  method: Method,
  threads: number,
  delay: number,
) {
  return ns.exec(scripts[method], server, { threads: threads }, target, delay);
}
