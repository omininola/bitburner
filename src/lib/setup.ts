import { NS } from '@ns'
import { calcFreeRam, calcThreadsForSetup } from './calc'
import { exec, isTargetReady, SCRIPTS } from './main'
import { getRooted } from '/lib/init'
import { wrapper, WrapperType } from '/lib/wrapper'
import { SetupMethod } from '/types/types'

// FIX: when full, this waits for the weaken time twice
export async function setupTarget(ns: NS, targetName: string) {
    if (isTargetReady(ns, targetName)) return
    const target = ns.getServer(targetName)
    const player = ns.getPlayer()

    const threads = calcThreadsForSetup(ns, targetName)

    const growRam = ns.getScriptRam(SCRIPTS.grow)
    const weakenRam = ns.getScriptRam(SCRIPTS.weaken)

    const growTime = ns.formulas.hacking.growTime(target, player)
    const weakenTime = ns.formulas.hacking.weakenTime(target, player)

    ns.print(wrapper(`setting up target (${target.hostname})`, WrapperType.INFO))

    await execThreads(ns, targetName, threads.grow, growRam, 'grow', growTime)
    await execThreads(ns, targetName, threads.weaken, weakenRam, 'weaken', weakenTime)

    ns.print(wrapper(`[+] ${ns.format.time(weakenTime)}`, WrapperType.INFO))
    await ns.sleep(weakenTime)

    ns.print(wrapper(`done setting up target (${target.hostname})`, WrapperType.INFO))
}

async function execThreads(ns: NS, targetName: string, threads: number, scriptRam: number, method: SetupMethod, sleepTime: number) {
    const rooted = getRooted()
    let tries = 0
    let threadsLeft = threads

    while (threadsLeft > 0) {
        for (const server of rooted) {
            if (tries == rooted.size) {
                ns.print(wrapper(`[+] (${method}) ${ns.format.time(sleepTime)}`, WrapperType.INFO))
                await ns.sleep(sleepTime)
                tries = 0
            }

            const freeRam = calcFreeRam(ns, server)
            const threadsFit = Math.min(Math.floor(freeRam / scriptRam), threadsLeft)

            if (threadsFit == 0) {
                tries++
                continue
            }

            const pid = exec(ns, targetName, server, method, threadsFit, 0)
            if (pid == 0) {
                tries++
                continue
            }

            threadsLeft -= threadsFit
        }
    }
}
