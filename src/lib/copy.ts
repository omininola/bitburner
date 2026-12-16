import { NS } from '@ns'
import { getServers } from './main'

export async function copy(ns: NS, file: string) {
    const servers = getServers(ns)

    for (const server of servers) {
        ns.scp(file, server, 'home')
    }
}
