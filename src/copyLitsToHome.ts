import { NS } from '@ns'
import { getServers } from './lib/main'

export async function main(ns: NS) {
    const servers = getServers(ns)

    for (const s of servers) {
        const ls = ns.ls(s, '.lit')
        if (ls.length == 0) continue

        ns.scp(ls, 'home', s)
    }
}
