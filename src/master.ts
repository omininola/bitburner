import { NS } from '@ns'
import { getServers } from './lib/main'
import { root } from './lib/root'

// TODO: rewrite this function
export async function main(ns: NS) {
    ns.disableLog('ALL')

    let availableTargets = new Set<string>()
    let rooted = new Set<string>()
    let attackedTargets = new Set<string>()

    ns.atExit(() => {
        for (const s of getServers(ns)) {
            if (ns.isRunning('controller.js', 'home', s, 20)) {
                const pid = ns.getRunningScript('controller.js', 'home', s, 20)?.pid
                if (pid) ns.kill(pid)
            }
        }
    })

    while (true) {
        const targets = getServers(ns)
        const hackLevel = ns.getHackingLevel()
        const cloudServers = ns.cloud.getServerNames()

        for (const target of targets) {
            if (target == 'home') continue
            if (cloudServers.includes(target)) continue

            const maxMoney = ns.getServerMaxMoney(target)
            if (maxMoney == 0) continue

            if (availableTargets.has(target)) continue

            const requiredLevel = ns.getServerRequiredHackingLevel(target)
            if (hackLevel >= requiredLevel) availableTargets.add(target)
        }

        root(ns, availableTargets, rooted)

        for (const target of rooted) {
            if (attackedTargets.has(target)) continue
            ns.print(`[${target}] deployed [${ns.format.time(ns.getWeakenTime(target) * 2)}]`)

            // TODO: dynamic server here
            ns.exec('controller.js', 'home', undefined, target, 20)
            attackedTargets.add(target)
        }

        await ns.sleep(1000)
    }
}
