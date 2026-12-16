import { CodingContractName, NS } from '@ns'
import { COLORS } from './lib/colors'
import { clamp } from './lib/math'
import { wrapper, WrapperType } from './lib/wrapper'
import { TYPE_MAP } from './starter/solver'

export async function main(ns: NS) {
    ns.disableLog('ALL')

    const flags = ns.flags([
        ['h', false],
        ['d', 10],
    ])

    if (flags['h']) {
        ns.tprint(wrapper(`${ns.getScriptName()} creates dummy contracts and test solver algorithm against them`, WrapperType.INFO))
        ns.tprint(wrapper(`[-h] show this message`, WrapperType.INFO))
        ns.tprint(wrapper(`[-d] change number of dummies (default is 10)`, WrapperType.INFO))
        return
    }

    ns.ui.openTail()

    const min = 1
    const max = 100
    const dummies = clamp(flags['r'], min, max)

    ns.tprint(`${COLORS.cyan}[INFO] testing every implemented solver with ${dummies} dummies${COLORS.reset}`)
    for (const [type, func] of TYPE_MAP) {
        if (!func) {
            ns.print(`${COLORS.yellow}[WARN] [${type}] not implemented yet`)
            continue
        }

        let succeed = 0

        for (let i = 0; i < dummies; i++) {
            const c = ns.codingcontract.createDummyContract(type as CodingContractName, 'home')
            if (!c) {
                ns.print(`${COLORS.yellow}[WARN] could not create contract for [${type}]`)

                continue
            }

            const data = ns.codingcontract.getData(c, 'home')
            const answer = func(data)
            const success = ns.codingcontract.attempt(answer, c)

            if (success == '') {
                ns.print(
                    `${COLORS.red}[ERROR] [${type}] ${c} failed: ${COLORS.yellow}ANSW: (${answer})${COLORS.red} | ${COLORS.cyan}DATA: ${data}${COLORS.reset}`
                )
                ns.rm(c, 'home')
            } else {
                succeed++
            }
        }

        if (succeed == dummies) {
            ns.print(`${COLORS.cyan}[INFO] [${type}] has passed all ${dummies} dummies`)
        }
    }
}
