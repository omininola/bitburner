import { NS, Player, Server } from '@ns'
import { calcFreeRam, calcThreadsForSetup } from './calc'
import { exec, isTargetReady, SCRIPTS } from './main'
import { getRooted } from '/lib/init'
import { wrapper, WrapperType } from '/lib/wrapper'
import { SetupMethod } from '/types/types'

export async function setupTarget(ns: NS, target: Server, player: Player) {
    if (isTargetReady(ns, target)) return
    const threads = calcThreadsForSetup(ns, target, player)

    const growRam = ns.getScriptRam(SCRIPTS.grow)
    const weakenRam = ns.getScriptRam(SCRIPTS.weaken)

    const growTime = ns.formulas.hacking.growTime(target, player)
    const weakenTime = ns.formulas.hacking.weakenTime(target, player)

    ns.print(wrapper(`setting up target (${target.hostname})`, WrapperType.INFO))

    await execThreads(ns, target, threads.grow, growRam, 'grow', growTime)
    await execThreads(ns, target, threads.weaken, weakenRam, 'weaken', weakenTime)

    ns.print(wrapper(`[+] ${ns.format.time(weakenTime)}`, WrapperType.INFO))
    await ns.sleep(weakenTime)

    ns.print(wrapper(`done setting up target (${target.hostname})`, WrapperType.INFO))
}

async function execThreads(ns: NS, target: Server, threads: number, scriptRam: number, method: SetupMethod, sleepTime: number) {
    const rooted = getRooted()
    let tries = 0
    let threadsLeft = threads

    while (threadsLeft > 0) {
        for (const s of rooted) {
            const server = ns.getServer(s)
            if (tries == rooted.size) {
                ns.print(wrapper(`[+] (${method}) ${ns.format.time(sleepTime)}`, WrapperType.INFO))
                await ns.sleep(sleepTime)
                tries = 0
            }

            const freeRam = calcFreeRam(server)
            const threadsFit = Math.min(Math.floor(freeRam / scriptRam), threadsLeft)

            if (threadsFit == 0) {
                tries++
                continue
            }

            const pid = exec(ns, target, server, method, threadsFit, 0)
            if (pid == 0) {
                tries++
                continue
            }

            threadsLeft -= threadsFit
        }
    }
}
