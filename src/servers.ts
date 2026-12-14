import { NS } from "@ns";

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.ui.openTail();
  ns.atExit(() => {
    ns.toast("every cloud server is maxxed out!", "info");
    ns.ui.closeTail();
  });

  const minRam = 2 ** 7; // should be 128GiB
  const purchaseCost = ns.cloud.getServerCost(minRam);

  let maxedOut = 0;

  const maxCloudServers = ns.cloud.getServerLimit();
  const maxRam = ns.cloud.getRamLimit();

  while (maxedOut < maxCloudServers) {
    const servers = ns.cloud.getServerNames();
    const curMoney = ns.getServerMoneyAvailable("home");

    for (let i = servers.length; i < maxCloudServers; i++) {
      if (curMoney >= purchaseCost) {
        const name = `jorge-${(i + 1).toString().padStart(2, "0")}`;
        const server = ns.cloud.purchaseServer(name, minRam);

        ns.print(
          `[BOUGHT] ${server} [${ns.format.ram(minRam)}] with ${ns.format.money(purchaseCost)}`,
        );
      }
    }

    for (const server of servers) {
      const doubleRam = ns.getServerMaxRam(server) * 2;
      const upgradeCost = ns.cloud.getServerUpgradeCost(server, doubleRam);

      if (curMoney >= upgradeCost) {
        ns.cloud.upgradeServer(server, doubleRam);
        if (doubleRam >= maxRam) maxedOut++;

        ns.print(
          `[UPGRADED] ${server} [${ns.format.ram(doubleRam / 2)}] ==> [${ns.format.ram(doubleRam)}] with ${ns.format.money(upgradeCost)}`,
        );
      }
    }

    await ns.sleep(100);
  }
}
