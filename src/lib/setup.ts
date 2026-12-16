import { NS } from '@ns'
import { exec, isTargetReady } from './main'
import { SCRIPTS } from './const'
import { SetupMethod, SetupThreads } from '/types/types'
import { calcFreeRam } from './calc'

export async function checkTarget(ns: NS, target: string, rooted: Set<string>) {
    if (!isTargetReady(ns, target)) return await setupTarget(ns, target, rooted)
    return 0
}

async function setupTarget(ns: NS, target: string, rooted: Set<string>) {
    const threads = calcThreadsForSetup(ns, target)

    const growRam = ns.getScriptRam(SCRIPTS.grow)
    const weakenRam = ns.getScriptRam(SCRIPTS.weaken)

    const growTime = ns.getGrowTime(target)
    const weakenTime = ns.getWeakenTime(target)

    ns.print(`[INFO] setting up target (${target}) [${ns.format.time(weakenTime)}]`)

    await execThreads(ns, target, threads.grow, growRam, 'grow', growTime, rooted)
    await execThreads(ns, target, threads.weaken, weakenRam, 'weaken', weakenTime, rooted)

    return ns.getWeakenTime(target)
}

async function execThreads(
    ns: NS,
    target: string,
    threads: number,
    scriptRam: number,
    method: SetupMethod,
    sleepTime: number,
    rooted: Set<string>
) {
    let rootedTried = 0
    let currThreads = threads
    while (currThreads > 0) {
        for (const server of rooted) {
            rootedTried++
            if (rootedTried == rooted.size) {
                await ns.sleep(sleepTime)
                rootedTried = 0
                continue
            }

            const freeRam = calcFreeRam(ns, server)
            const threadsFit = Math.min(Math.floor(freeRam / scriptRam), currThreads)
            if (threadsFit <= 0) continue

            const pid = exec(ns, target, server, method, threadsFit, 0)
            if (pid == 0) continue

            currThreads -= threadsFit
            if (currThreads <= 0) break
        }
    }
}

export function calcThreadsForSetup(ns: NS, target: string): SetupThreads {
    const maxMoney = ns.getServerMaxMoney(target)
    const curMoney = ns.getServerMoneyAvailable(target)

    const minSec = ns.getServerMinSecurityLevel(target)
    const curSec = ns.getServerSecurityLevel(target)

    const weakenPower = ns.weakenAnalyze(1)

    const multiplier = maxMoney / curMoney
    let grow = Math.ceil(ns.growthAnalyze(target, multiplier))
    const growSec = ns.growthAnalyzeSecurity(grow)

    const weakenGrow = Math.ceil(growSec / weakenPower)
    const weakenOverflow = Math.ceil((curSec - minSec) / weakenPower)

    let weaken = weakenGrow + weakenOverflow

    return { grow, weaken }
}
