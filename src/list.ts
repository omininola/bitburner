import { NS } from '@ns'

export async function main(ns: NS) {
    if (!ns.fileExists('AutoLink.exe', 'home')) {
        ns.tprint(`AutoLink.exe is required to run ${ns.getScriptName()}`)
        ns.exit()
    }

    const flags = ns.flags([['h', false]])
    const hackServers = ['CSEC', 'avmnite-02h', 'I.I.I.I', 'run4theh111z', 'The-Cave']

    const seen = new Set<string>()
    const servers = dfs(ns, 'home', new Map(), seen, [])

    const sorted = new Map([...servers.entries()].sort())

    for (const [server, path] of sorted) {
        if (flags['h'] && !hackServers.includes(server)) continue
        ns.tprintRaw(ns.ui.createConnectLink(['home', ...path], server))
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
