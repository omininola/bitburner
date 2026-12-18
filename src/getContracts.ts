import { NS } from '@ns'
import { wrapper, WrapperType } from '/lib/wrapper'
import { ContractList } from '/react/contracts'
import React from '/react/react'
import { getContracts } from '/starter/solver'
import { Contract } from '/types/types'

export async function main(ns: NS) {
    const contracts = getContracts(ns)

    if (contracts.size == 0) {
        ns.tprint(wrapper('no contracts could be found', WrapperType.INFO))
        return
    }

    const updated: Contract[] = []
    for (const [name, server] of contracts) {
        const description = ns.codingcontract.getDescription(name, server)
        updated.push({ name, description, server })
    }

    ns.tprintRaw(React.createElement(ContractList, { contracts: updated }))
}
