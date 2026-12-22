import { NS } from '@ns'

// TODO: check for maxxed out hacknet nodes
export async function main(ns: NS) {
    while (true) {
        const totalMoney = ns.getServerMoneyAvailable()
        const moneyPercentage = Number(ns.args[0]) || 10
        const moneyAvailable = (totalMoney * moneyPercentage) / 100

        const newNodeCost = ns.hacknet.getPurchaseNodeCost()
        if (newNodeCost <= moneyAvailable) ns.hacknet.purchaseNode()

        const nodes = ns.hacknet.numNodes()
        for (let i = 0; i < nodes; i++) {
            const levelCost = ns.hacknet.getLevelUpgradeCost(i)
            const ramCost = ns.hacknet.getRamUpgradeCost(i)
            const coreCost = ns.hacknet.getCoreUpgradeCost(i)

            if (levelCost <= moneyAvailable) ns.hacknet.upgradeLevel(i)
            if (ramCost <= moneyAvailable) ns.hacknet.upgradeRam(i)
            if (coreCost <= moneyAvailable) ns.hacknet.upgradeCore(i)
        }

        await ns.sleep(100)
    }
}
