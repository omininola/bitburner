type Props = { file: string; content: string }

// TODO: turn this into a component that renders a list of .lit instead of
// one at a time
export function Lit({ file, content }: Props) {
    return (
        <details>
            <summary>{file}</summary>
            <div dangerouslySetInnerHTML={{ __html: content }}></div>
        </details>
    )
}
