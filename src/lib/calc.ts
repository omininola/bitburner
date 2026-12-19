import { NS } from '@ns'
import { SCRIPTS, TIME_WINDOW } from './main'
import { wrapper, WrapperType } from '/lib/wrapper'
import { Delay, RamUsage, Threads } from '/types/types'

export function calcFreeRam(ns: NS, server: string) {
    const max = ns.getServerMaxRam(server)
    const used = ns.getServerUsedRam(server)
    return max - used
}

export function calcRamUsage(ns: NS, threads: Threads): RamUsage {
    const hack = ns.getScriptRam(SCRIPTS.hack) * threads.hack
    const weakenHack = ns.getScriptRam(SCRIPTS.weaken) * threads.weakenHack
    const grow = ns.getScriptRam(SCRIPTS.grow) * threads.grow
    const weakenGrow = ns.getScriptRam(SCRIPTS.weaken) * threads.weakenGrow
    const total = hack + weakenHack + grow + weakenGrow

    return { hack, weakenHack, grow, weakenGrow, total }
}

export function calcThreads(ns: NS, target: string, hackPercent: number): Threads {
    const maxMoney = ns.getServerMaxMoney(target)
    const hackAmount = maxMoney * hackPercent

    const weakenPower = ns.weakenAnalyze(1)

    if (hackAmount < 0) {
        ns.print(wrapper('hack amount < 0', WrapperType.WARN))
    }

    if (hackAmount > ns.getServerMoneyAvailable(target)) {
        ns.print(wrapper('hack amount > money available', WrapperType.WARN))
    }

    if (ns.getServerMoneyAvailable(target) == 0) {
        ns.print(wrapper('money available == 0', WrapperType.WARN))
    }

    if (ns.getHackingLevel() < ns.getServerRequiredHackingLevel(target)) {
        ns.print(wrapper('hacking level < required level', WrapperType.WARN))
    }

    if (ns.getServerSecurityLevel(target) >= 100) {
        ns.print(wrapper('security level >= 100', WrapperType.WARN))
    }

    let hack = Math.floor(ns.hackAnalyzeThreads(target, hackAmount))
    const hackSec = ns.hackAnalyzeSecurity(hack, target)

    let weakenHack = Math.ceil(hackSec / weakenPower)

    const stolenAmount = Math.ceil(maxMoney * (ns.hackAnalyze(target) * hack))
    const multiplier = Math.max(maxMoney / (maxMoney - stolenAmount), 1)
    let grow = Math.max(Math.ceil(ns.growthAnalyze(target, multiplier) + 1), 1)
    const growSec = ns.growthAnalyzeSecurity(grow)

    let weakenGrow = Math.ceil(growSec / weakenPower)

    // this is only used on the very start
    if (hackSec + growSec <= weakenPower) {
        weakenHack = 0
        weakenGrow = 1
    }

    return { hack, weakenHack, grow, weakenGrow }
}

export function calcDelay(ns: NS, target: string): Delay {
    const hackTime = ns.getHackTime(target)
    const growTime = ns.getGrowTime(target)
    const weakenTime = ns.getWeakenTime(target)

    const hack = weakenTime - hackTime - TIME_WINDOW
    const weakenHack = 0
    const grow = weakenTime - growTime + TIME_WINDOW
    const weakenGrow = TIME_WINDOW * 2

    return { hack, weakenHack, grow, weakenGrow }
}
