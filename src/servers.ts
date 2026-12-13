import { NS } from "@ns";

export async function main(ns: NS) {
  const minRam = 2 ** 7; // should be 128GiB

  while (true) {
    const servers = ns.cloud.getServerNames();

    for (let i = 0; i < servers.length; i++) {
      const server = servers[i];
      const doubleRam = ns.getServer(server).maxRam * 2;
      if (
        ns.getServerMoneyAvailable() >=
        ns.cloud.getServerUpgradeCost(server, doubleRam)
      ) {
        ns.cloud.upgradeServer(server, doubleRam);
        ns.tprint(`[UPGRADED] ${server} to ${doubleRam}GiB`);
      }
    }

    if (
      ns.getServerMoneyAvailable() >= ns.cloud.getServerCost(minRam) &&
      servers.length < ns.cloud.getServerLimit()
    ) {
      const newServer = ns.cloud.purchaseServer("jorge", minRam);
      ns.tprint(`[BOUGHT] ${newServer} with ${minRam}GiB`);
    }

    await ns.sleep(1000);
  }
}
