import { NS } from '@ns'
import { calcRamUsage, calcThreads } from '/lib/calc'
import { getRooted } from '/lib/init'
import { isTargetReady } from '/lib/main'
import { calcThreadsForSetup } from '/lib/setup'
import { wrapper, WrapperType } from '/lib/wrapper'

export async function main(ns: NS) {
    const target = ns.args[0] as string
    const hackPercent = ns.args[1] ? Number(ns.args[1]) : 20
    const threads = calcThreads(ns, target, hackPercent / 100)
    const ram = calcRamUsage(ns, threads).total

    const maxRam = [...getRooted()].reduce((acc, cur) => (acc += ns.getServerMaxRam(cur)), 0)

    const setupThreads = calcThreadsForSetup(ns, target)
    const setupRam = calcRamUsage(ns, { hack: 0, weakenHack: 0, grow: setupThreads.grow, weakenGrow: setupThreads.weaken }).total

    if (!isTargetReady(ns, target)) {
        ns.tprint(wrapper(`total ram you own: ${ns.format.ram(maxRam)}`, WrapperType.INFO))
        ns.tprint(wrapper(`setup threads:  ${JSON.stringify(setupThreads)} | ram ${ns.format.ram(setupRam)}`, WrapperType.INFO))
    } else {
        ns.tprint(wrapper(`batch threads: ${JSON.stringify(threads)} | ram ${ns.format.ram(ram)}`, WrapperType.INFO))
    }
}
