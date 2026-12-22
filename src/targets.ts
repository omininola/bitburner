import { NS } from '@ns'
import { COLORS } from '/lib/colors'
import { getServers } from '/lib/init'
import { isTargetReady } from '/lib/main'

// TODO: turn this into a nice react table :D
export async function main(ns: NS) {
    const servers = getServers()
    const cloudServer = ns.cloud.getServerNames()

    for (const s of Array.from(servers).sort((a: string, b: string) => ns.getServer(a).moneyMax! - ns.getServer(b).moneyMax!)) {
        if (s == 'home' || cloudServer.includes(s)) continue

        const server = ns.getServer(s)
        const player = ns.getPlayer()

        const serverName = s.padEnd(18)
        const isHackable = player.skills.hacking >= server.requiredHackingSkill!
        const isReady = isTargetReady(ns, server.hostname)

        const hackableStr = isHackable.toString().padEnd(5)
        const readyStr = isReady.toString().padEnd(5)

        const timeToWeaken = ns.format.time(ns.formulas.hacking.weakenTime(server, player)).padEnd(30)
        const money = ns.format.money(server.moneyMax!)
        const curMoney = ns.format.money(server.moneyAvailable!)

        ns.tprint(
            `[TARGET] ${serverName} | ${isHackable ? COLORS.cyan : COLORS.yellow}hacking level: ${hackableStr}${COLORS.reset} | ${isReady ? COLORS.cyan : COLORS.yellow}target ready: ${readyStr}${COLORS.reset} | ${timeToWeaken} | ${curMoney} / ${money}`
        )
    }
}
