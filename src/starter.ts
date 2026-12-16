import { NS } from '@ns'
import { SCRIPTS } from './lib/main'

const SERVERS = new Set<string>()
const ROOTED = new Set<string>()
const UNROOTED = new Set<string>()

export async function main(ns: NS) {
    // clearing sets
    SERVERS.clear()
    ROOTED.clear()
    UNROOTED.clear()

    // initializing sets
    initServers(ns, SERVERS)
    initRooted(ns, ROOTED)
    initUnrooted(UNROOTED)

    // setting up server
    for (const s of SERVERS) {
        ns.scp(Object.values(SCRIPTS), s, 'home')
    }

    const files = ns.ls('home', 'starter/')
    for (const file of files) {
        const pid = ns.exec(file, 'home')
        if (pid == 0) throw new Error(`could not initiate ${file}`)
    }
}

function initServers(ns: NS, set: Set<string>) {
    const seen = set
    const queue = ['home']
    while (queue.length) {
        const host = queue.shift()
        for (const n of ns.scan(host)) {
            if (!seen.has(n)) {
                seen.add(n)
                queue.push(n)
            }
        }
    }
}

function initRooted(ns: NS, set: Set<string>) {
    const rooted = set
    for (const s of SERVERS) {
        if (ns.hasRootAccess(s)) rooted.add(s)
    }
}

function initUnrooted(set: Set<string>) {
    const unrooted = set
    for (const s of SERVERS) {
        if (!ROOTED.has(s)) unrooted.add(s)
    }
}

export function getServers() {
    return new Set(SERVERS)
}

export function getRooted() {
    return new Set(ROOTED)
}

export function getUnrooted() {
    return new Set(UNROOTED)
}

export function addServer(server: string) {
    SERVERS.add(server)
}

export function addRooted(server: string) {
    ROOTED.add(server)
    UNROOTED.delete(server)
}
