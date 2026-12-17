import { NS } from '@ns'
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from '../lib/calc'
import { checkTarget } from '../lib/setup'
import { wrapper, WrapperType } from '../lib/wrapper'
import { getRooted } from '../starter'
import { Delay, Threads } from '../types/types'
import { exec, TIME_WINDOW } from '/lib/main'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    // find a target
    const target = getTarget(ns)
    await ns.sleep(await checkTarget(ns, target))
    ns.print(wrapper(`done setting up target (${target})`, WrapperType.INFO))

    ns.atExit(() => {
        ns.tprint(wrapper(`finished hacking ${target}`, WrapperType.WARN))
    })

    // find the best percentage to steal from target
    let hackPercent = calcHackPercent(ns)

    ns.print(wrapper(`starting batches [${ns.format.time(ns.getWeakenTime(target) + TIME_WINDOW * 2)}]`, WrapperType.INFO))
    while (true) {
        const threads = calcThreads(ns, target, hackPercent)
        if (threads.hack == -1) {
            await ns.sleep(await checkTarget(ns, target))
            continue
        }

        const ramUsage = calcRamUsage(ns, threads)

        const rooted = getRooted()

        let rootedTried = 0
        let batchesSent = 0
        for (const server of rooted) {
            if (server == 'home') continue
            const freeRam = calcFreeRam(ns, server)

            if (freeRam < ramUsage.total) {
                rootedTried++
                if (rootedTried >= rooted.size) {
                    const waitTime = ns.getWeakenTime(target) - batchesSent * (TIME_WINDOW * 5) + TIME_WINDOW
                    await ns.sleep(waitTime)
                    rootedTried = 0
                }
                continue
            }

            const delay = calcDelay(ns, target)
            execBatch(ns, target, server, threads, delay)

            batchesSent++
            await ns.sleep(TIME_WINDOW * 4)
        }

        await ns.sleep(TIME_WINDOW)
    }
}

function execBatch(ns: NS, target: string, server: string, threads: Threads, delay: Delay) {
    const hackPid = exec(ns, target, server, 'hack', threads['hack'], delay['hack'])
    const weakenHackPid = exec(ns, target, server, 'weaken', threads['weakenHack'], delay['weakenHack'])
    const growPid = exec(ns, target, server, 'grow', threads['grow'], delay['grow'])
    const weakenGrowPid = exec(ns, target, server, 'weaken', threads['weakenGrow'], delay['weakenGrow'])

    if (hackPid == 0 || weakenHackPid == 0 || growPid == 0 || weakenGrowPid == 0)
        ns.tprint(wrapper(`unable to run batch (${target}) on ${server}`, WrapperType.WARN))
}

export function getTarget(ns: NS) {
    const target = ns.args[0] ? ns.args[0].toString() : 'n00dles'
    return target
}

export function calcHackPercent(ns: NS) {
    const percent = ns.args[1] ? Number(ns.args[1]) : 20
    return percent / 100
}
