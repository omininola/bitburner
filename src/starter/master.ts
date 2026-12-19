import { NS } from '@ns'
import { getRooted, getServers } from '/lib/init'
import { SCRIPTS } from '/lib/main'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    ns.atExit(() => {
        ns.ui.setTailTitle(`[MASTER] ${attacked.size}/${targets.size}`)
    })

    const targets = getTargets(ns)
    let attacked = new Set<string>()
    const timeLimit = 1000 * 60 * 20 // 20 minutes
    while (targets.size > attacked.size) {
        for (const target of targets) {
            if (attacked.has(target) || !getRooted().has(target)) continue
            if (ns.getWeakenTime(target) > timeLimit) continue

            const requiredLevel = ns.getServerRequiredHackingLevel(target)
            const level = ns.getHackingLevel()

            if (level < requiredLevel) continue

            // TODO: deploy in other servers instead of home
            // check if you have cloud servers, if so,
            // check their RAM, if a RAM of a single one is greater than or equal too
            // the home computer, simply run controllers there, now you have free RAM
            // to run whatever you want on home, this is a mid game issue
            const pid = ns.exec(SCRIPTS.controller, 'home', undefined, target, 20)
            if (pid) {
                ns.print(`[${target}] deployed [${ns.format.time(ns.getWeakenTime(target) * 2)}]`)
                attacked.add(target)
            }
        }

        ns.ui.setTailTitle(`[MASTER] ${attacked.size}/${targets.size}`)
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
