type Props = { file: string; content: string }

export function Lit({ file, content }: Props) {
    return (
        <details>
            <summary>{file}</summary>
            <p>{content}</p>
        </details>
    )
}
