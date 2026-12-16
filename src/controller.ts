import { NS } from '@ns'
import { getServers, exec } from 'lib/main'
import { calcFreeRam, calcDelay, calcRamUsage, calcThreads } from './lib/calc'
import { COLORS } from './lib/colors'
import { TIME_WINDOW } from './lib/const'
import { root } from './lib/root'
import { checkTarget } from './lib/setup'
import { wrapper, WrapperType } from './lib/wrapper'
import { Delay, Threads } from './types/types'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    const rooted = new Set<string>()
    const servers = getServers(ns)

    // root every server
    root(ns, servers, rooted)
    ns.print(wrapper(`rooting initial servers (${servers.size})`, WrapperType.INFO))

    // find a target
    const target = getTarget(ns)
    await ns.sleep(await checkTarget(ns, target, rooted))
    ns.print(wrapper(`done setting up target (${target})`, WrapperType.INFO))

    ns.atExit(() => {
        ns.tprint(wrapper(`finished hacking ${target}`, WrapperType.WARN))
    })

    // find the best percentage to steal from target
    let hackPercent = calcHackPercent(ns, target)

    ns.print(wrapper(`starting batches [${ns.format.time(ns.getWeakenTime(target) + TIME_WINDOW * 2)}]`, WrapperType.INFO))
    while (true) {
        const servers = getServers(ns)
        let unrooted = new Set<string>()
        for (const server of servers.values()) {
            if (!rooted.has(server)) unrooted.add(server)
        }

        if (unrooted.size > 0) root(ns, unrooted, rooted)
        if (rooted.size == 0) {
            ns.print(wrapper(`no servers available`, WrapperType.WARN))
            break
        }

        const threads = calcThreads(ns, target, hackPercent)
        if (threads.hack == -1) {
            await ns.sleep(await checkTarget(ns, target, rooted))
            continue
        }

        const ramUsage = calcRamUsage(ns, threads)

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
