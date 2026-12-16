import { NS } from '@ns'
import { SCRIPTS } from './const'

export function root(ns: NS, servers: Set<string>, rooted: Set<string>) {
    for (const server of servers) {
        if (server == 'home') {
            if (ns.getServerMaxRam('home') > 2 ** 10) rooted.add('home')
            continue
        }

        if (ns.hasRootAccess(server)) {
            ns.scp(Object.values(SCRIPTS), server, 'home')
            rooted.add(server)
            continue
        }

        let ports = 0
        if (ns.fileExists('BruteSSH.exe', 'home')) {
            ns.brutessh(server)
            ports++
        }
        if (ns.fileExists('FTPCrack.exe', 'home')) {
            ns.ftpcrack(server)
            ports++
        }
        if (ns.fileExists('relaySMTP.exe', 'home')) {
            ns.relaysmtp(server)
            ports++
        }
        if (ns.fileExists('HTTPWorm.exe', 'home')) {
            ns.httpworm(server)
            ports++
        }
        if (ns.fileExists('SQLInject.exe', 'home')) {
            ns.sqlinject(server)
            ports++
        }

        if (ports >= ns.getServerNumPortsRequired(server)) {
            ns.nuke(server)
            ns.scp(Object.values(SCRIPTS), server, 'home')
            rooted.add(server)
        }
    }
}
