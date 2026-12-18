import React from 'react/react'
import { ContractType } from '/types/types'

type ContractListProps = { contracts: ContractType[] }

export function ContractList({ contracts }: ContractListProps) {
    return (
        <div>
            {contracts.map(({ name, description, server }) => (
                <details>
                    <summary style={{ cursor: 'pointer' }}>
                        <span style={{ fontWeight: 'bold', color: 'cyan' }}>{name}</span> <span style={{ color: 'yellow' }}>{server}</span>
                    </summary>
                    <p>{description}</p>
                </details>
            ))}
        </div>
    )
}
