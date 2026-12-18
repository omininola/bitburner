import React from 'react/react'

type ContractProps = { name: string; description: string; server: string }

export function Contract({ name, description, server }: ContractProps) {
    const styles = { cursor: 'pointer' }

    return (
        <details>
            <summary style={styles}>
                {name} at {server}
            </summary>
            <span>{description}</span>
        </details>
    )
}
