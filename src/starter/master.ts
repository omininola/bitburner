import { NS } from '@ns'
import { SCRIPTS } from '/lib/main'
import { getRooted, getServers } from '/starter'

export async function main(ns: NS) {
    ns.disableLog('ALL')
    ns.ui.openTail()

    const targets = getTargets(ns)
    let attacked = new Set<string>()
    while (targets.size > attacked.size) {
        ns.ui.setTailTitle(`[MASTER] ${attacked.size}/${targets.size}`)
        for (const target of targets) {
            if (attacked.has(target) || !getRooted().has(target)) continue

            const requiredLevel = ns.getServerRequiredHackingLevel(target)
            const level = ns.getHackingLevel()

            if (level < requiredLevel) continue

            const pid = ns.exec(SCRIPTS.controller, 'home', undefined, target, 20)
            if (pid) {
                ns.print(`[${target}] deployed [${ns.format.time(ns.getWeakenTime(target) * 2)}]`)
                attacked.add(target)
            }
        }

        await ns.sleep(100)
    }
}

function getTargets(ns: NS) {
    const targets = new Set<string>()
    for (const s of getServers()) {
        if (s == 'home' || ns.cloud.getServerNames().includes(s) || ns.getServerMaxMoney(s) == 0) continue
        targets.add(s)
    }
    return targets
}
