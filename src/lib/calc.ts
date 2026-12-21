import { NS, Player, Server } from '@ns'
import { SCRIPTS, SECURITY, TIME_WINDOW } from './main'
import { Delay, RamUsage, SetupThreads, Threads } from '/types/types'

// better for scripts that already use getServer() and getPlayer()
export function calcFreeRam(server: Server) {
    return server.maxRam - server.ramUsed
}

// better for single scripts that do not use getServer() and getPlayer()
export function calcFreeRamWithoutServer(ns: NS, server: string) {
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

export function calcThreadsForSetup(ns: NS, target: Server, player: Player): SetupThreads {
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

export function calcThreads(ns: NS, server: Server, player: Player, hackPercent: number): Threads {
    const hackOneThread = ns.formulas.hacking.hackPercent(server, player)
    const hack = Math.ceil(hackPercent / hackOneThread)
    const hackSec = hack * SECURITY['hack']
    const stolen = server.moneyMax! * (hack * hackOneThread)
    const weakenPower = SECURITY['weaken']
    const weakenHack = Math.ceil(hackSec / weakenPower)
    const grow = Math.ceil(
        ns.formulas.hacking.growThreads({ ...server, moneyAvailable: server['moneyMax']! - stolen }, player, server.moneyMax!)
    )
    const growSec = grow * SECURITY['grow']
    const weakenGrow = Math.ceil(growSec / weakenPower)

    return { hack, weakenHack, grow, weakenGrow }
}

export function calcDelay(ns: NS, server: Server, player: Player): Delay {
    const hackTime = ns.formulas.hacking.hackTime(server, player)
    const growTime = ns.formulas.hacking.growTime(server, player)
    const weakenTime = ns.formulas.hacking.weakenTime(server, player)

    const hack = weakenTime - hackTime - TIME_WINDOW
    const weakenHack = 0
    const grow = weakenTime - growTime + TIME_WINDOW
    const weakenGrow = TIME_WINDOW * 2

    return { hack, weakenHack, grow, weakenGrow }
}
