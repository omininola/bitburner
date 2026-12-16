export function dfs(pointer: number, list: number[]): number {
    let reaches = list[pointer]
    if (reaches + pointer >= list.length - 1) return 1

    for (let i = reaches; i > 0; i--) {
        // found a dead end, continue loop
        const returned = dfs(pointer + i, list)
        if (returned == 0) continue
        else return returned
    }

    // dead end
    return 0
}

export function viegenere(row: string, col: string) {
    const min = 65
    const max = 90

    const start = row.charCodeAt(0)
    const shift = col.charCodeAt(0) % min

    let charInt = start + shift
    if (charInt > max) charInt = charInt - max + min - 1

    return String.fromCharCode(charInt)
}
