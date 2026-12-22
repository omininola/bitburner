import { CodingContractName, NS } from '@ns'
import { COLORS } from '/lib/colors'
import { clamp } from '/lib/math'
import { wrapper, WrapperType } from '/lib/wrapper'
import { FUNCTION_TABLE } from '/starter/solver'

// TODO: turn this into a react component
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
    const dummies = clamp(flags['d'], min, max)

    ns.tprint(wrapper(`testing every implemented solver with ${dummies} dummies`, WrapperType.INFO))
    for (const [type, func] of FUNCTION_TABLE) {
        if (!func) {
            ns.print(wrapper(`[${type}] not implemented yet`, WrapperType.WARN))
            continue
        }

        let succeed = 0

        for (let i = 0; i < dummies; i++) {
            const c = ns.codingcontract.createDummyContract(type as CodingContractName, 'home')
            if (!c) {
                ns.print(wrapper(`could not create contract for [${type}]`, WrapperType.WARN))
                continue
            }

            const data = ns.codingcontract.getData(c, 'home')
            const answer = func(data)
            const success = ns.codingcontract.attempt(answer, c)

            if (success == '') {
                ns.print(
                    wrapper(
                        `[${type}] ${c} failed: ${COLORS.yellow}ANSW: (${answer})${COLORS.red} | ${COLORS.cyan}DATA: ${data}${COLORS.reset}`,
                        WrapperType.ERROR
                    )
                )
                ns.rm(c, 'home')
            } else {
                succeed++
            }
        }

        if (succeed == dummies) {
            ns.print(wrapper(`[${type}] has passed all ${dummies} dummies`, WrapperType.INFO))
        }
    }
}
