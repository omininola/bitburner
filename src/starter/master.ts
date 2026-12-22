import { NS } from '@ns'
import { getRooted, getTargets } from '/lib/init'
import { SCRIPTS } from '/lib/main'

// NOTE: run this if your home server is less than 32GiB
// run starter/rooter.js; run starter/cloud.js; run batch/controller.js n00dles 0.5; run starter/windler.js

export async function main(ns: NS) {
    ns.disableLog('ALL')

    const targets = getTargets()
    let attacked = new Set<string>()
    const timeLimit = 1000 * 60 * 3 // 3 minutes
    while (targets.size > attacked.size) {
        for (const targetName of targets) {
            if (attacked.has(targetName) || !getRooted().has(targetName)) continue

            const target = ns.getServer(targetName)
            const player = ns.getPlayer()

            if (ns.formulas.hacking.weakenTime(target, player) > timeLimit) continue
            if (ns.formulas.hacking.hackPercent(target, player) == 0) continue

            if (player.skills.hacking < target.requiredHackingSkill!) continue

            // TODO: deploy in other servers instead of home
            // check if you have cloud servers, if so,
            // check their RAM, if a RAM of a single one is greater than or equal too
            // the home computer, simply run controllers there, now you have free RAM
            // to run whatever you want on home, this is a mid game issue
            const pid = ns.exec(SCRIPTS.controller, 'home', undefined, target.hostname, 20)
            if (pid) {
                ns.print(`[${target.hostname}] deployed [${ns.format.time(ns.formulas.hacking.weakenTime(target, player) * 2)}]`)
                attacked.add(target.hostname)
            }
        }

        ns.ui.setTailTitle(`[MASTER] ${attacked.size}/${targets.size}`)
        await ns.sleep(100)
    }
}
