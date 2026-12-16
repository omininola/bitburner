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

export function exec(ns: NS, target: string, server: string, method: Method, threads: number, delay: number) {
    return ns.exec(SCRIPTS[method], server, { threads: threads }, target, delay)
}

export function isTargetReady(ns: NS, target: string) {
    const maxMoney = ns.getServerMaxMoney(target)
    const curMoney = ns.getServerMoneyAvailable(target)

    const minSec = ns.getServerMinSecurityLevel(target)
    const curSec = ns.getServerSecurityLevel(target)

    return maxMoney == curMoney && minSec == curSec
}
