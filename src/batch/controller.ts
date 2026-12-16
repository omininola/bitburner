import { NS } from '@ns'
import { exec, TIME_WINDOW } from 'lib/main'
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from '../lib/calc'
import { COLORS } from '../lib/colors'
import { checkTarget } from '../lib/setup'
import { wrapper, WrapperType } from '../lib/wrapper'
import { getRooted } from '../starter'
import { Delay, Threads } from '../types/types'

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
    let hackPercent = calcHackPercent(ns, target)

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
            const freeRam = calcFreeRam(ns, server)

            if (freeRam < ramUsage.total) {
                rootedTried++
                if (rootedTried >= rooted.size) {
                    await ns.sleep(ns.getWeakenTime(target) - batchesSent * TIME_WINDOW * 4)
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
        ns.tprint(`${COLORS.yellow}[WARN] unable to send batch (${target})${COLORS.reset}`)
}

export function getTarget(ns: NS) {
    const target = ns.args[0] ? ns.args[0].toString() : 'n00dles'
    return target
}

export function calcHackPercent(ns: NS, target: string) {
    const percent = ns.args[1] ? Number(ns.args[1]) : 20
    return percent / 100
}
