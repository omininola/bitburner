import { NS } from '@ns'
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

export function exec(ns: NS, target: string, server: string, method: Method, threads: number, delay: number) {
    return ns.exec(SCRIPTS[method], server, { threads: threads }, target, delay)
}

export function isTargetReady(ns: NS, targetName: string) {
    const target = ns.getServer(targetName)
    return target.moneyMax! == target.moneyAvailable! && target.hackDifficulty == target.minDifficulty
}
