import { NS } from '@ns'
import { calcThreads } from './lib/calc'
import { isTargetReady } from './lib/main'
import { calcThreadsForSetup } from './lib/setup'
import { calcHackPercent, getTarget } from './batch/controller'

export async function main(ns: NS) {
    const target = getTarget(ns)
    const hackPercent = calcHackPercent(ns, target)
    const threads = calcThreads(ns, target, hackPercent)

    const setupThreads = calcThreadsForSetup(ns, target)

    const isReady = isTargetReady(ns, target)

    ns.tprint(setupThreads)
    ns.tprint(`isReady: ${isReady}`)
    ns.tprint(threads)
}
