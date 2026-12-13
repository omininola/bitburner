import { NS } from "@ns";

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
