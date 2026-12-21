import { NS, Server } from '@ns'
import { Method } from '/types/types'

export const TIME_WINDOW = 50 // time in ms
export const SCRIPTS = {
    hack: 'batch/hack.js',
    grow: 'batch/grow.js',
    weaken: 'batch/weaken.js',
    share: 'batch/share.js',
    controller: 'batch/controller.js',
}

export const SECURITY = { hack: 0.002, grow: 0.004, weaken: 0.05 }

export function exec(ns: NS, target: Server, server: Server, method: Method, threads: number, delay: number) {
    return ns.exec(SCRIPTS[method], server.hostname, { threads: threads }, target.hostname, delay)
}

export function isTargetReady(ns: NS, target: Server) {
    return target.moneyMax! == target.moneyAvailable! && target.hackDifficulty == target.minDifficulty
}
