import { NS } from '@ns'
import { calcFreeRam } from './calc'
import { exec, isTargetReady, SCRIPTS } from './main'
import { getRooted } from '/lib/init'
import { wrapper, WrapperType } from '/lib/wrapper'
import { SetupMethod, SetupThreads } from '/types/types'

export async function setupTarget(ns: NS, target: string) {
    if (isTargetReady(ns, target)) return
    const threads = calcThreadsForSetup(ns, target)

    const growRam = ns.getScriptRam(SCRIPTS.grow)
    const weakenRam = ns.getScriptRam(SCRIPTS.weaken)

    const growTime = ns.getGrowTime(target)
    const weakenTime = ns.getWeakenTime(target)

    ns.print(wrapper(`setting up target (${target})`, WrapperType.INFO))
    ns.print(wrapper(`[+] ${ns.format.time(weakenTime)}`, WrapperType.INFO))

    await execThreads(ns, target, threads.grow, growRam, 'grow', growTime)
    await execThreads(ns, target, threads.weaken, weakenRam, 'weaken', weakenTime)
    await ns.sleep(weakenTime)

    ns.print(wrapper(`done setting up target (${target})`, WrapperType.INFO))
}

async function execThreads(ns: NS, target: string, threads: number, scriptRam: number, method: SetupMethod, sleepTime: number) {
    const rooted = getRooted()
    let tries = 0
    let threadsLeft = threads

    while (threadsLeft > 0) {
        for (const server of rooted) {
            if (tries == rooted.size) {
                ns.print(wrapper(`[+] ${ns.format.time(sleepTime)}`, WrapperType.INFO))
                await ns.sleep(sleepTime)
                tries = 0
            }

            const freeRam = calcFreeRam(ns, server)
            const threadsFit = Math.min(Math.floor(freeRam / scriptRam), threadsLeft)

            if (threadsFit == 0) {
                tries++
                continue
            }

            const pid = exec(ns, target, server, method, threadsFit, 0)
            if (pid == 0) continue

            threadsLeft -= threadsFit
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
