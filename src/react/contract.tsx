import React from 'react/react'
import { wrapper, WrapperType } from '/lib/wrapper'
import { Contract } from '/types/types'

enum Action {
    SUCCEED,
    FAILED,
    NOT_IMPLEMENTED,
}

type Props = { contract: Contract; answer: any; success?: string; action: Action }

export function Contract({ contract, answer, success, action }: Props) {
    const statements = new Map<Action, string>([
        [Action.SUCCEED, wrapper(`${contract.name} at ${contract.server} succeed (${answer})`, WrapperType.WARN)],
        [Action.FAILED, wrapper(`${contract} at ${contract.server} failed (${answer})`, WrapperType.ERROR)],
        [Action.NOT_IMPLEMENTED, `${contract} at ${contract.server} [${contract.type}] not implemented yet`],
    ])

    return (
        <details>
            <summary>{statements.get(action)}</summary>
            <p>{success ? success : contract.description}</p>
        </details>
    )
}
