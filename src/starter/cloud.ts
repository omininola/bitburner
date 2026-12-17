import { NS } from '@ns'
import { SCRIPTS } from '/lib/main'
import { addRooted, addServer } from '/starter'

export async function main(ns: NS) {
    ns.disableLog('ALL')
    ns.ui.openTail()

    const windowSize = ns.ui.windowSize()

    const margin = 10
    const width = 1000
    const height = 100
    ns.ui.resizeTail(width, height)
    ns.ui.moveTail(windowSize[0] - width - margin, windowSize[1] - height - margin - 400 - margin)

    const minRam = 16
    const purchaseCost = ns.cloud.getServerCost(minRam)

    ns.print(`starting servers.js`)
    ns.print(`cost to start: ${ns.format.money(purchaseCost)}`)

    const maxCloudServers = ns.cloud.getServerLimit()
    const maxRam = ns.cloud.getRamLimit()

    const servers = ns.cloud.getServerNames()

    let maxedOut = 0
    for (const s of servers) {
        if (ns.getServerMaxRam(s) == maxRam) maxedOut++
    }

    while (maxedOut < maxCloudServers) {
        const servers = ns.cloud.getServerNames()

        for (let i = servers.length; i < maxCloudServers; i++) {
            const curMoney = ns.getServerMoneyAvailable('home')
            if (curMoney >= purchaseCost) {
                const name = `jorge-${(i + 1).toString().padStart(2, '0')}`
                const server = ns.cloud.purchaseServer(name, minRam)

                ns.print(`[BOUGHT] ${server} [${ns.format.ram(minRam)}] with ${ns.format.money(purchaseCost)}`)

                addServer(server)
                addRooted(server)

                ns.scp(Object.values(SCRIPTS), server, 'home')
            }
        }

        for (const server of servers) {
            const doubleRam = ns.getServerMaxRam(server) * 2
            const upgradeCost = ns.cloud.getServerUpgradeCost(server, doubleRam)

            const curMoney = ns.getServerMoneyAvailable('home')
            if (curMoney >= upgradeCost) {
                ns.cloud.upgradeServer(server, doubleRam)
                if (doubleRam >= maxRam) maxedOut++

                ns.print(
                    `[UPGRADED] ${server} [${ns.format.ram(doubleRam / 2)}] ==> [${ns.format.ram(doubleRam)}] with ${ns.format.money(upgradeCost)}`
                )
            }
        }

        await ns.sleep(100)
    }

    ns.toast('every cloud server is maxxed out!', 'info')
    ns.ui.closeTail()
}
