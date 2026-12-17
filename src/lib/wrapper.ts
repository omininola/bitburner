import { COLORS } from '/lib/colors'

export enum WrapperType {
    INFO,
    WARN,
    ERROR,
}

const wrapperTable = new Map<WrapperType, string>([
    [WrapperType.INFO, COLORS.cyan.concat('[INFO] ')],
    [WrapperType.WARN, COLORS.yellow.concat('[WARN] ')],
    [WrapperType.ERROR, COLORS.red.concat('[ERROR] ')],
])

export function wrapper(text: string, type: WrapperType) {
    return wrapperTable.get(type)!.concat(text, COLORS.reset)
}
