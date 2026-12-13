import { NS } from "@ns";

export async function main(ns: NS) {
  const target = ns.args[0] ? ns.args[0].toString() : "n00dles";
  const hackPercent = 5 / 100;

  const maxMoney = ns.getServerMaxMoney(target);
  const curMoney = ns.getServerMoneyAvailable(target);
  const assumedStolenAmount = maxMoney * hackPercent;

  const minSec = ns.getServerMinSecurityLevel(target);
  const curSec = ns.getServerSecurityLevel(target);

  const isReady = maxMoney == curMoney && minSec == curSec;
  const multiplierSetup = maxMoney / curMoney;

  const requiredLevel = ns.getServerRequiredHackingLevel(target);
  const isRooted = ns.hasRootAccess(target);

  const hack = Math.floor(ns.hackAnalyzeThreads(target, assumedStolenAmount));

  const stolenAmount = Math.ceil(maxMoney * (ns.hackAnalyze(target) * hack));
  const multiplierBatch = maxMoney / (maxMoney - stolenAmount);

  ns.tprint(`[INFO] max money: ${maxMoney}`);
  ns.tprint(`[INFO] current money: ${curMoney}`);
  ns.tprint(`[INFO] min sec: ${minSec}`);
  ns.tprint(`[INFO] current sec: ${curSec}`);
  ns.tprint(`[INFO] ready: ${isReady}`);
  ns.tprint(`[INFO] multiplier setup: ${multiplierSetup}`);
  ns.tprint(`[INFO] required hacking level: ${requiredLevel}`);
  ns.tprint(`[INFO] rooted: ${isRooted}`);
  ns.tprint(`[INFO] assumed stolen amount: ${assumedStolenAmount}`);
  ns.tprint(`[INFO] hack threads: ${hack}`);
  ns.tprint(`[INFO] stolen amount: ${stolenAmount}`);
  ns.tprint(`[INFO] multiplier batch: ${multiplierBatch}`);
  calcThreadsForSetup(ns, target);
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

  ns.tprint(`[INFO] ============= threads setup ============`);
  ns.tprint(`[INFO] multiplier: ${multiplier}`);
  ns.tprint(`[INFO] grow: ${grow}`);
  ns.tprint(`[INFO] growSec: ${growSec}`);
  ns.tprint(`[INFO] weakenGrow: ${weakenGrow}`);
  ns.tprint(`[INFO] weakenOverflow: ${weakenOverflow}`);
  ns.tprint(`[INFO] weaken: ${weaken}`);
  ns.tprint(`[INFO] ========================================`);

  return { grow, weaken };
}
