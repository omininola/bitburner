import { ReactElement, UserInterfaceTheme } from '@ns'

export type ServerLink = { link: ReactElement; ports: number; level: number }

type Props = { servers: ServerLink[]; theme: UserInterfaceTheme; sortByLevel: boolean }

export function Link({ servers, theme, sortByLevel }: Props) {
    const tableStyle: React.CSSProperties = { borderCollapse: 'collapse' }
    const theadStyle: React.CSSProperties = { position: 'sticky', top: 0, background: theme.backgroundsecondary }

    const thStyle: React.CSSProperties = {
        padding: '1rem 0.2rem',
        borderBottom: `2px solid ${theme.primary}`,
        textAlign: 'start',
        fontWeight: 600,
    }

    const trStyle: React.CSSProperties = { borderBottom: `2px solid ${theme.primary}` }
    const tdStyle: React.CSSProperties = { minWidth: '5rem', padding: '0.5rem 0.2rem', overflow: 'hidden', textOverflow: 'ellipsis' }

    return (
        <table style={tableStyle}>
            <thead style={theadStyle}>
                <tr style={trStyle}>
                    <th style={thStyle}>Server</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Ports</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>Level</th>
                </tr>
            </thead>
            <tbody>
                {servers
                    .sort((a, b) => {
                        if (sortByLevel) return a.level - b.level

                        const textA: string = a.link.props.text.toUpperCase()
                        const textB: string = b.link.props.text.toUpperCase()

                        if (textA < textB) return -1
                        else return 1
                    })
                    .map(({ link, ports, level }) => {
                        return (
                            <tr style={trStyle}>
                                <td style={{ ...tdStyle, cursor: 'pointer' }}>{link as React.ReactElement}</td>
                                <td style={{ ...tdStyle, textAlign: 'center' }}>{ports}</td>
                                <td style={{ ...tdStyle, textAlign: 'center' }}>{level}</td>
                            </tr>
                        )
                    })}
            </tbody>
        </table>
    )
}
