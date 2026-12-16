import { NS } from '@ns'
import { calcFreeRam } from './lib/calc'
import { SCRIPTS } from './lib/const'
import { getServers } from './lib/main'

export async function main(ns: NS) {
    const servers = getServers(ns)

    const shareRatio = ns.args[0] ? Number(ns.args[0]) : 0.8

    while (true) {
        for (const server of servers) {
            if (ns.scriptRunning(SCRIPTS.share, server)) continue

            const free = calcFreeRam(ns, server)
            const toUse = free * shareRatio

            const threads = Math.floor(toUse / ns.getScriptRam(SCRIPTS.share))
            if (threads <= 0) continue

            ns.exec(SCRIPTS.share, server, { threads: threads })
        }

        await ns.sleep(100) // 10 seconds
    }
}
