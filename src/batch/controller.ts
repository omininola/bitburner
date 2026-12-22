import { NS } from '@ns'
import { calcDelay, calcFreeRam, calcRamUsage, calcThreads } from '/lib/calc'
import { getRooted } from '/lib/init'
import { exec, TIME_WINDOW } from '/lib/main'
import { setupTarget } from '/lib/setup'
import { wrapper, WrapperType } from '/lib/wrapper'
import { Delay, Threads } from '/types/types'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    const target = ns.args[0] ? ns.args[0].toString() : 'n00dles'
    await setupTarget(ns, target)

    ns.atExit(() => {
        ns.tprint(wrapper(`finished hacking ${target}`, WrapperType.WARN))
    })

    let hackPercent = (ns.args[1] ? Number(ns.args[1]) : 20) / 100
    let tries = 0
    let batches = 0
    ns.print(
        wrapper(
            `starting batches [${ns.format.time(ns.formulas.hacking.weakenTime(ns.getServer(target), ns.getPlayer()) + TIME_WINDOW * 2)}]`,
            WrapperType.INFO
        )
    )
    while (true) {
        let threads = calcThreads(ns, target, hackPercent)
        while (threads.hack == -1) {
            await setupTarget(ns, target)
            threads = calcThreads(ns, target, hackPercent)
        }

        const ramUsage = calcRamUsage(ns, threads)
        const rooted = getRooted()
        for (const server of rooted) {
            const freeRam = calcFreeRam(ns, server)

            if (ramUsage.total > freeRam) {
                tries++
                continue
            }

            if (tries >= rooted.size) {
                const waitTime =
                    ns.formulas.hacking.weakenTime(ns.getServer(target), ns.getPlayer()) - batches * (TIME_WINDOW * 5) + TIME_WINDOW
                await ns.sleep(waitTime)
                tries = 0
                break
            }

            const delay = calcDelay(ns, target)
            execBatch(ns, target, server, threads, delay)

            batches++
            await ns.sleep(TIME_WINDOW * 4)
        }

        tries = 0
        batches = 0
        await ns.sleep(TIME_WINDOW)
    }
}

function execBatch(ns: NS, target: string, server: string, threads: Threads, delay: Delay) {
    const hackPid = exec(ns, target, server, 'hack', threads['hack'], delay['hack'])
    const weakenHackPid = exec(ns, target, server, 'weaken', threads['weakenHack'], delay['weakenHack'])
    const growPid = exec(ns, target, server, 'grow', threads['grow'], delay['grow'])
    const weakenGrowPid = exec(ns, target, server, 'weaken', threads['weakenGrow'], delay['weakenGrow'])

    if (hackPid == 0 || weakenHackPid == 0 || growPid == 0 || weakenGrowPid == 0) {
        ns.tprint(wrapper(`unable to run batch (${target}) on ${server}`, WrapperType.WARN))
        ns.tprint(wrapper(`hack threads ${threads.hack} pid ${hackPid}`, WrapperType.WARN))
        ns.tprint(wrapper(`weaken hack threads ${threads.weakenHack} pid ${weakenHackPid}`, WrapperType.WARN))
        ns.tprint(wrapper(`grow threads ${threads.grow} pid ${growPid}`, WrapperType.WARN))
        ns.tprint(wrapper(`weaken grow threads ${threads.weakenGrow} pid ${weakenGrowPid}`, WrapperType.WARN))
    }
}

// given the total cycles a server can handle
// and the cycle time of the current target
// calc a percentage that extracts most of the target using every cycle
//
// but the thing is, the cycle is calculated via this hackPercent...
// maybe we should calc the cycle within this function
export function calcHackPercent(ns: NS) {
    const percent = ns.args[1] ? Number(ns.args[1]) : 20
    return percent / 100
}
