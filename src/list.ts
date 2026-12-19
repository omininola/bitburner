import { NS } from '@ns'
import { wrapper, WrapperType } from '/lib/wrapper'
import { Link } from '/react/link'

export async function main(ns: NS) {
    if (!ns.fileExists('AutoLink.exe', 'home')) {
        ns.tprint(`AutoLink.exe is required to run ${ns.getScriptName()}`)
        ns.exit()
    }

    const flags = ns.flags([
        ['h', false],
        ['a', false],
    ])

    if (flags['h']) {
        ns.tprint(wrapper(`${ns.getScriptName()} print servers link`, WrapperType.INFO))
        ns.tprint(wrapper(`by default it only shows faction servers`, WrapperType.INFO))
        ns.tprint(wrapper(`[-h] show this message`, WrapperType.INFO))
        ns.tprint(wrapper(`[-a] lists all servers`, WrapperType.INFO))
        return
    }

    const hackServers = ['CSEC', 'avmnite-02h', 'I.I.I.I', 'run4theh111z', 'The-Cave']

    const seen = new Set<string>()
    const servers = dfs(ns, 'home', new Map(), seen, [])

    const sorted = new Map([...servers.entries()].sort())

    for (const [server, path] of sorted) {
        if (!flags['a'] && !hackServers.includes(server)) continue
        const link = ns.ui.createConnectLink(['home', ...path], server)
        const ports = ns.getServerNumPortsRequired(server)
        const level = ns.getServerRequiredHackingLevel(server)
        ns.tprintRaw(React.createElement(Link, { link, ports, level }))
    }
}

function dfs(ns: NS, server: string, map: Map<string, string[]>, seen: Set<string>, previous: string[]) {
    if (ns.cloud.getServerNames().includes(server)) return map

    seen.add(server)
    let scanned = ns.scan(server)
    let filtered = scanned.filter((s) => !seen.has(s))
    if (filtered.length == 0) map.set(server, previous)

    for (const s of filtered) {
        const updatedPrevious = [...previous, s]
        dfs(ns, s, map, seen, updatedPrevious)
    }

    map.set(server, previous)
    return map
}
