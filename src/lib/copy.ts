import { NS } from '@ns'
import { getServers } from '/starter'

export async function copy(ns: NS, file: string) {
    const servers = getServers()

    for (const server of servers) {
        ns.scp(file, server, 'home')
    }
}
