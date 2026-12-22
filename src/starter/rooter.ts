import { NS } from '@ns'
import { addRooted, getRooted, getServers, getUnrooted } from '/lib/init'
import { wrapper, WrapperType } from '/lib/wrapper'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    if (!ns.fileExists('NUKE.exe')) {
        ns.tprint(wrapper(`NUKE.exe does not exist`, WrapperType.INFO))
        return
    }

    let unrooted = getUnrooted()
    while (unrooted.size > 0) {
        for (const s of unrooted) {
            const isRootable = checkRootable(ns, s)
            if (isRootable) {
                const nuke = ns.nuke(s)
                if (!nuke) continue
                ns.print(wrapper(`${s} got rooted`, WrapperType.INFO))
                addRooted(s)
                unrooted.delete(s)
            }
        }

        ns.ui.setTailTitle(`[ROOTER] ${getRooted().size}/${getServers().size}`)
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
