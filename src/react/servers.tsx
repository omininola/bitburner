import React from 'react/react'
import { getServers } from '/starter'

export function ServerList() {
    const servers = [...getServers()]

    return (
        <div>
            {servers.map((s) => (
                <span>{s}</span>
            ))}
        </div>
    )
}
