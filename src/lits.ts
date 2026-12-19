import { NS } from '@ns'
import { getServers } from '/lib/init'
import { Lit } from '/react/lit'

export async function main(ns: NS) {
    const servers = getServers()

    for (const s of servers) {
        const ls = ns.ls(s, '.lit')
        if (ls.length == 0) continue

        for (const file of ls) {
            ns.tprintRaw(React.createElement(Lit, { file, content: ns.read(file) }))
        }
    }
}
