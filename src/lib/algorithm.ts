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
