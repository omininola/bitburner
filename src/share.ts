import { NS } from '@ns'
import { calcFreeRam } from './lib/calc'
import { COLORS } from './lib/colors'
import { SCRIPTS } from './lib/const'
import { getServers } from './lib/main'
import { clamp } from './lib/math'

export async function main(ns: NS) {
    const servers = getServers(ns)

    const flags = ns.flags([['r', 0.8]])

    const min = 0.1
    const max = 1.0
    const ratio = clamp(flags['r'], min, max)

    ns.tprint(`${COLORS.cyan}[INFO] started sharing RAM with ${ratio} ratio${COLORS.reset}`)
    while (true) {
        for (const server of servers) {
            if (ns.scriptRunning(SCRIPTS.share, server)) continue

            const free = calcFreeRam(ns, server)
            const toUse = free * ratio

            const threads = Math.floor(toUse / ns.getScriptRam(SCRIPTS.share))
            if (threads <= 0) continue

            ns.exec(SCRIPTS.share, server, { threads: threads })
        }

        await ns.sleep(100)
    }
}
