import { NS } from '@ns'
import { calcFreeRamWithoutServer } from '/lib/calc'
import { getServers } from '/lib/init'
import { SCRIPTS } from '/lib/main'
import { clamp } from '/lib/math'
import { wrapper, WrapperType } from '/lib/wrapper'

// TODO: run shares every 10s instead of trying to run it every 100ms
export async function main(ns: NS) {
    const servers = getServers()

    const flags = ns.flags([['r', 0.8]])

    const min = 0.1
    const max = 1.0
    const ratio = clamp(flags['r'], min, max)

    if (flags['h']) {
        ns.tprint(wrapper(`${ns.getScriptName()} shares RAM with factions`, WrapperType.INFO))
        ns.tprint(wrapper(`[-h] show this message`, WrapperType.INFO))
        ns.tprint(wrapper(`[-r] set the free RAM ratio, default to 0.8`, WrapperType.INFO))
        return
    }

    ns.tprint(wrapper(`started sharing RAM with ${ratio} ratio`, WrapperType.INFO))
    while (true) {
        for (const server of servers) {
            if (ns.scriptRunning(SCRIPTS.share, server)) continue

            const free = calcFreeRamWithoutServer(ns, server)
            const toUse = free * ratio

            const threads = Math.floor(toUse / ns.getScriptRam(SCRIPTS.share))
            if (threads <= 0) continue

            ns.exec(SCRIPTS.share, server, { threads: threads })
        }

        await ns.sleep(100)
    }
}
