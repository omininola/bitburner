import { NS } from '@ns'
import { SCRIPTS, SECURITY, TIME_WINDOW } from './main'
import { Delay, RamUsage, SetupThreads, Threads } from '/types/types'

// better for scripts that already use getServer() and getPlayer()
export function calcFreeRam(ns: NS, serverName: string) {
    const server = ns.getServer(serverName)

    if (server.hostname == 'home') return server.maxRam - server.ramUsed - 8
    return server.maxRam - server.ramUsed
}

// better for single scripts that do not use getServer() and getPlayer()
export function calcFreeRamWithoutServer(ns: NS, server: string) {
    if (server == 'home') return ns.getServerMaxRam(server) - ns.getServerUsedRam(server) - 8
    return ns.getServerMaxRam(server) - ns.getServerUsedRam(server)
}

export function calcRamUsage(ns: NS, threads: Threads): RamUsage {
    const hack = ns.getScriptRam(SCRIPTS.hack) * threads.hack
    const weakenHack = ns.getScriptRam(SCRIPTS.weaken) * threads.weakenHack
    const grow = ns.getScriptRam(SCRIPTS.grow) * threads.grow
    const weakenGrow = ns.getScriptRam(SCRIPTS.weaken) * threads.weakenGrow
    const total = hack + weakenHack + grow + weakenGrow

    return { hack, weakenHack, grow, weakenGrow, total }
}

export function calcThreadsForSetup(ns: NS, targetName: string): SetupThreads {
    const target = ns.getServer(targetName)
    const player = ns.getPlayer()

    const weakenPower = SECURITY['weaken']
    const grow = Math.ceil(ns.formulas.hacking.growThreads(target, player, target.moneyMax!))
    const growSec = grow * SECURITY['grow']
    const weakenGrow = Math.ceil(growSec / weakenPower)
    const weakenOverflow = Math.ceil((target.hackDifficulty! - target.minDifficulty!) / weakenPower)
    const weaken = weakenGrow + weakenOverflow

    return { grow, weaken }
}

export function calcSetupRam(ns: NS, threads: SetupThreads) {
    const grow = ns.getScriptRam(SCRIPTS.grow) * threads.grow
    const weaken = ns.getScriptRam(SCRIPTS.weaken) * threads.weaken
    const total = grow + weaken

    return { grow, weaken, total }
}

// FIX: hackOneThread could return zero
export function calcThreads(ns: NS, targetName: string, hackPercent: number): Threads {
    const target = ns.getServer(targetName)
    const player = ns.getPlayer()

    const hackOneThread = ns.formulas.hacking.hackPercent(target, player)
    const hack = Math.ceil(hackPercent / hackOneThread)
    const hackSec = hack * SECURITY['hack']
    const stolen = target['moneyMax']! * (hack * hackOneThread)
    const weakenPower = SECURITY['weaken']
    const weakenHack = Math.ceil(hackSec / weakenPower)
    const grow = Math.ceil(
        ns.formulas.hacking.growThreads({ ...target, moneyAvailable: target['moneyMax']! - stolen }, player, target.moneyMax!)
    )
    const growSec = grow * SECURITY['grow']
    const weakenGrow = Math.ceil(growSec / weakenPower)

    return { hack, weakenHack, grow, weakenGrow }
}

export function calcDelay(ns: NS, targetName: string): Delay {
    const target = ns.getServer(targetName)
    const player = ns.getPlayer()

    const hackTime = ns.formulas.hacking.hackTime(target, player)
    const growTime = ns.formulas.hacking.growTime(target, player)
    const weakenTime = ns.formulas.hacking.weakenTime(target, player)

    const hack = weakenTime - hackTime - TIME_WINDOW
    const weakenHack = 0
    const grow = weakenTime - growTime + TIME_WINDOW
    const weakenGrow = TIME_WINDOW * 2

    return { hack, weakenHack, grow, weakenGrow }
}
