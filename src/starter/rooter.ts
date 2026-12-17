import { NS } from '@ns'
import { addRooted, getUnrooted } from '../starter'
import { SCRIPTS } from '/lib/main'
import { wrapper, WrapperType } from '/lib/wrapper'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    let unrooted = getUnrooted()
    while (unrooted.size > 0) {
        for (const s of unrooted) {
            const isRootable = checkRootable(ns, s)
            if (isRootable) {
                ns.nuke(s)
                ns.scp(Object.values(SCRIPTS), s, 'home')
                addRooted(s)
                ns.print(wrapper(`${s} got rooted`, WrapperType.INFO))
                unrooted.delete(s)
            }
        }

        await ns.sleep(100)
    }
}

function checkRootable(ns: NS, server: string) {
    const portsRequired = ns.getServerNumPortsRequired(server)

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

    return ports >= portsRequired
}
