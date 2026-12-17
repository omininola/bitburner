import { NS } from '@ns'
import { calcHackPercent } from '/batch/controller'
import { calcThreads } from '/lib/calc'
import { isTargetReady } from '/lib/main'
import { calcThreadsForSetup } from '/lib/setup'

export async function main(ns: NS) {
    const target = ns.args[0] as string
    const hackPercent = calcHackPercent(ns)
    const threads = calcThreads(ns, target, hackPercent)

    const setupThreads = calcThreadsForSetup(ns, target)

    const isReady = isTargetReady(ns, target)

    ns.tprint(setupThreads)
    ns.tprint(`isReady: ${isReady}`)
    ns.tprint(threads)
}
