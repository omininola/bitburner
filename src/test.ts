import { NS } from '@ns'
import { getServers } from './lib/main'

export async function main(ns: NS) {
    for (const s of getServers(ns)) {
        if (ns.isRunning('controller.js', 'home', s, 20)) {
            const pid = ns.getRunningScript('controller.js', 'home', s, 20)?.pid
            if (pid) ns.kill(pid)
        }
    }
}
