import { NS } from "@ns";
import { SCRIPTS } from "./const";
import { Method } from "/types/types";

export function getServers(ns: NS) {
  const seen = new Set(["home"]);
  const queue = ["home"];
  while (queue.length) {
    const host = queue.shift();
    for (const n of ns.scan(host)) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }

  return seen;
}

export function exec(
  ns: NS,
  target: string,
  server: string,
  method: Method,
  threads: number,
  delay: number,
) {
  return ns.exec(SCRIPTS[method], server, { threads: threads }, target, delay);
}

export function calcFreeRam(ns: NS, server: string) {
  const max = ns.getServerMaxRam(server);
  const used = ns.getServerUsedRam(server);
  return max - used;
}

export function isTargetReady(ns: NS, target: string) {
  const maxMoney = ns.getServerMaxMoney(target);
  const curMoney = ns.getServerMoneyAvailable(target);

  const minSec = ns.getServerMinSecurityLevel(target);
  const curSec = ns.getServerSecurityLevel(target);

  return maxMoney == curMoney && minSec == curSec;
}
