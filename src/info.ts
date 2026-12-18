import { NS } from '@ns'
import { calcRamUsage, calcThreads } from '/lib/calc'
import { isTargetReady } from '/lib/main'
import { calcThreadsForSetup } from '/lib/setup'

export async function main(ns: NS) {
    const target = ns.args[0] as string
    const hackPercent = Number(ns.args[1])
    const threads = calcThreads(ns, target, hackPercent / 100)
    const ram = calcRamUsage(ns, threads)

    const setupThreads = calcThreadsForSetup(ns, target)

    const isReady = isTargetReady(ns, target)

    ns.tprint(setupThreads)
    ns.tprint(`isReady: ${isReady}`)
    ns.tprint(threads)
    ns.tprint(ns.format.ram(ram.total))
}
