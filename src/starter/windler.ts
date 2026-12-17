import { NS } from '@ns'

type Tail = { width: number; height: number; x: number; y: number }

export async function main(ns: NS) {
    const winSize = ns.ui.windowSize()

    const table = new Map<string, Tail>([
        ['starter/solver.js', { width: 900, height: 400, x: winSize[0] - 900, y: winSize[1] - 400 }],
        ['starter/master.js', { width: 900, height: 360, x: winSize[0] - 900, y: winSize[1] - 360 }],
        ['starter/rooter.js', { width: 900, height: 320, x: winSize[0] - 900, y: winSize[1] - 320 }],
        ['starter/cloud.js', { width: 900, height: 280, x: winSize[0] - 900, y: winSize[1] - 280 }],
    ])

    let last = 0
    for (let [script, tail] of table) {
        const pid = ns.getRunningScript(script, 'home')?.pid
        if (!pid) continue
        ns.ui.openTail(pid, 'home')
        ns.ui.setTailMinimized(true, pid)
        ns.ui.resizeTail(tail.width, tail.height, pid)
        ns.ui.moveTail(tail.x, tail.y, pid)
        last = pid
    }

    ns.ui.setTailMinimized(false, last)
}
