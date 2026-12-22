import { NS } from '@ns'
import { getServers } from '/lib/init'
import { Lit } from '/react/lit'

// TODO: instead of copying files to read them, connect to the server and read
// them there, unfortunately this is only possible via ns.singularity
export async function main(ns: NS) {
    const servers = getServers()

    for (const s of servers) {
        const ls = ns.ls(s, '.lit')
        if (ls.length == 0) continue

        for (const file of ls) {
            ns.scp(file, 'home', s)
            const content = ns.read(file)
            ns.tprintRaw(React.createElement(Lit, { file, content }))
        }
    }
}
