import { CodingContractObject } from '@ns'
import React from 'react/react'

export type ContractType = { name: string; server: string } & CodingContractObject

export enum ContractAction {
    SUCCEED,
    FAILED,
    NOT_IMPLEMENTED,
}

type Props = { contract: ContractType; answer?: any; success?: string; action: ContractAction }

export function Contract({ contract, answer, success, action }: Props) {
    const statements = new Map<ContractAction, string>([
        [ContractAction.SUCCEED, `[INFO] ${contract.name} at ${contract.server} succeed (${answer})`],
        [ContractAction.FAILED, `[ERROR] ${contract.name} at ${contract.server} failed (${answer})`],
        [ContractAction.NOT_IMPLEMENTED, `[WARN] ${contract.name} at ${contract.server} [${contract.type}] not implemented yet`],
    ])

    const generalStyle: React.CSSProperties = { cursor: 'pointer' }

    const styles = new Map<ContractAction, React.CSSProperties>([
        [ContractAction.SUCCEED, { ...generalStyle, color: 'cyan' }],
        [ContractAction.FAILED, { ...generalStyle, color: 'red' }],
        [ContractAction.NOT_IMPLEMENTED, { ...generalStyle, color: 'yellow' }],
    ])

    return (
        <details>
            <summary style={styles.get(action)}>{statements.get(action)}</summary>
            <p>{success ? success : contract.description}</p>
        </details>
    )
}
