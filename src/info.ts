import { NS } from '@ns'
import { calcRamUsage, calcSetupRam, calcThreads, calcThreadsForSetup } from '/lib/calc'
import { getRooted } from '/lib/init'
import { isTargetReady } from '/lib/main'

export async function main(ns: NS) {
    const targetName = (ns.args[0] as string) || 'n00dles'
    const target = ns.getServer(targetName)
    const player = ns.getPlayer()

    const hackPercent = ns.args[1] ? Number(ns.args[1]) : 20

    const playerRam = Array.from(getRooted()).reduce((acc, cur) => (acc += ns.getServerMaxRam(cur)), 0)

    const setupThreads = calcThreadsForSetup(ns, targetName)
    const setupRam = calcSetupRam(ns, { grow: setupThreads.grow, weaken: setupThreads.weaken }).total

    const cycleThreads = calcThreads(ns, targetName, hackPercent / 100)
    const cycleRam = calcRamUsage(ns, cycleThreads).total

    const hackOneThread = ns.formulas.hacking.hackPercent(target, player)
    const stolen = target.moneyMax! * (cycleThreads.hack * hackOneThread)

    // TODO: turn this into a react node
    ns.tprint(`
==== SERVER ====
SERVER: ${target.hostname}
MAX MONEY: ${ns.format.money(target.moneyMax!)}
AVAILABLE MONEY: ${ns.format.money(target.moneyAvailable!)}
IS READY: ${isTargetReady(ns, target.hostname).toString().toUpperCase()}


==== PLAYER ====
PLAYER TOTAL RAM: ${ns.format.ram(playerRam)}


==== SETUP ====
SETUP GROW THREADS: ${setupThreads.grow}
SETUP WEAKEN THREADS: ${setupThreads.weaken}
SETUP TOTAL RAM: ${ns.format.ram(setupRam)}


==== CYCLE ====
HACK PERCENT: ${hackPercent}%
STOLEN FROM (${ns.format.money(target.moneyMax!)}): ${ns.format.money(stolen)}

HACK THREADS: ${cycleThreads.hack}
WEAKEN HACK THREADS: ${cycleThreads.weakenHack}

GROW THREADS: ${cycleThreads.grow}
WEAKEN GROW: ${cycleThreads.weakenGrow}

CYCLE TOTAL RAM: ${ns.format.ram(cycleRam)}


`)
}
