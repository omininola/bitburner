type Props = { link: any; ports: number; level: number }

export function Link({ link, ports, level }: Props) {
    return (
        <span>
            {link} | ports {ports} | level {level}
        </span>
    )
}
