import { NS } from '@ns'
import { getServers } from './starter'

export async function main(ns: NS) {
    const servers = getServers()

    for (const s of servers) {
        const ls = ns.ls(s, '.lit')
        if (ls.length == 0) continue

        ns.scp(ls, 'home', s)
    }
}
