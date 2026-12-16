import { CodingContractName, NS } from '@ns'
import { dfs } from './lib/algorithm'
import { COLORS } from './lib/colors'
import { getServers } from './lib/main'
import { factorial, isPrime } from './lib/math'

export const TYPE_MAP = new Map<CodingContractName, Function | undefined>([
    ['Find Largest Prime Factor', (data: any) => findLargestPrimeFactor(data)],
    ['Subarray with Maximum Sum', (data: any) => subarrayWithMaximumSum(data)],
    ['Total Ways to Sum', undefined],
    ['Total Ways to Sum II', undefined],
    ['Spiralize Matrix', undefined],
    ['Array Jumping Game', (data: any) => arrayJumpingGameI(data)],
    ['Array Jumping Game II', (data: any) => arrayJumpingGameII(data)],
    ['Merge Overlapping Intervals', (data: any) => mergeOverlappingIntervals(data)],
    ['Generate IP Addresses', undefined],
    ['Algorithmic Stock Trader I', (data: any) => algorithmicStockTraderI(data)],
    ['Algorithmic Stock Trader II', undefined],
    ['Algorithmic Stock Trader III', undefined],
    ['Algorithmic Stock Trader IV', undefined],
    ['Minimum Path Sum in a Triangle', undefined],
    ['Unique Paths in a Grid I', (data: any) => uniquePathsInAGridI(data)],
    ['Unique Paths in a Grid II', undefined],
    ['Shortest Path in a Grid', undefined],
    ['Sanitize Parentheses in Expression', undefined],
    ['Find All Valid Math Expressions', undefined],
    ['HammingCodes: Integer to Encoded Binary', undefined],
    ['HammingCodes: Encoded Binary to Integer', undefined],
    ['Proper 2-Coloring of a Graph', undefined],
    ['Compression I: RLE Compression', (data: any) => compressionI(data)],
    ['Compression II: LZ Decompression', undefined],
    ['Compression III: LZ Compression', undefined],
    ['Encryption I: Caesar Cipher', (data: any) => encriptionI(data)],
    ['Encryption II: Vigenère Cipher', (data: any) => encriptionII(data)],
    ['Square Root', undefined],
    ['Total Number of Primes', (data: any) => totalNumberOfPrimes(data)],
    ['Largest Rectangle in a Matrix', undefined],
])

export async function main(ns: NS) {
    ns.disableLog('ALL')
    ns.ui.openTail()

    const windowSize = ns.ui.windowSize()

    const margin = 10
    const width = 1000
    const height = 500
    ns.ui.resizeTail(width, height)
    ns.ui.moveTail(windowSize[0] - width - margin, windowSize[1] - height - margin)

    while (true) {
        const contracts = getContracts(ns)
        const failed = new Set<string>()

        for (let [server, list] of contracts) {
            for (const contract of list) {
                if (failed.has(contract)) continue
                const type = ns.codingcontract.getContractType(contract, server)
                const data = ns.codingcontract.getData(contract, server)

                const func = TYPE_MAP.get(type)
                if (!func) {
                    ns.print(
                        `${COLORS.yellow}[WARN] function for '${type}' not implemented yet${COLORS.reset}\n${ns.codingcontract.getDescription(contract, server)}\n\n`
                    )
                    failed.add(contract)
                    continue
                }

                const answer = func(data)

                let success
                success = ns.codingcontract.attempt(answer, contract, server)

                if (success == '') {
                    ns.print(`${COLORS.red}[ERROR] ${contract} at ${server} failed (${answer})${COLORS.reset}`)
                    ns.toast(`${contract} at ${server} failed (${answer})`, 'error')

                    failed.add(contract)
                    continue
                }

                ns.print(`[SUCCESS] ${contract} at ${server} succeed (${answer}): ${success}`)
                ns.toast(`${contract} at ${server} succeed (${answer}): ${success}`, 'success')
            }
        }

        await ns.sleep(1000 * 60) // 1 minute
    }
}

export function getContracts(ns: NS) {
    const servers = getServers(ns)
    const contracts = new Map<string, string[]>()
    for (const s of servers) {
        const ls = ns.ls(s, '.cct')
        if (ls.length == 0) continue

        contracts.set(s, ls)
    }

    return contracts
}

function encriptionI(data: any) {
    const input = data[0] as string
    const shift = data[1] as number

    const alphabetSize = 26
    const limit = 65

    function shiftChar(char: string, shift: number) {
        if (char == ' ') return ' '
        const charCode = char.charCodeAt(0)
        if (charCode - shift < limit) return String.fromCharCode(charCode + alphabetSize - shift)
        return String.fromCharCode(charCode - shift)
    }

    let output = ''
    for (const char of input) {
        output += shiftChar(char, shift)
    }

    return output
}

function compressionI(data: any) {
    const input = data as string

    let lastChar = input[0]
    let count = 0

    let breakpoint = 10

    let output = ''

    for (const char of input) {
        if (char != lastChar) {
            output += `${count}${lastChar}`
            lastChar = char
            count = 0
        }

        count++
        if (count == breakpoint) {
            output += `${count - 1}${char}`
            count = 1
        }
    }

    output += `${count}${lastChar}`
    return output
}

function algorithmicStockTraderI(data: any) {
    const input = data as number[]

    let maxWindow = 0
    for (let i = 0; i < input.length; i++) {
        for (let j = i + 1; j < input.length; j++) {
            const curWindow = input[j] - input[i]
            if (curWindow > maxWindow) maxWindow = curWindow
        }
    }

    return maxWindow
}

function findLargestPrimeFactor(data: any) {
    const input = data as number

    let target = input
    let factors = []

    let start = 2
    while (target > 1) {
        if (target % start == 0) {
            target /= start
            factors.push(start)
        } else start++
    }

    return factors[factors.length - 1]
}

function subarrayWithMaximumSum(data: any) {
    const input = data as number[]
    const inputSize = input.length

    let maxScore
    for (let size = 1; size <= inputSize; size++) {
        for (let pointer = 0; pointer <= inputSize - size; pointer++) {
            const score = input.slice(pointer, pointer + size).reduce((acc, cur) => acc + cur, 0)

            if (!maxScore) maxScore = score
            if (score > maxScore) maxScore = score
        }
    }

    return maxScore
}

function totalNumberOfPrimes(data: any) {
    const left = data[0] as number
    const right = data[1] as number

    // primes up to square root of 6M
    const primes = [
        2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131,
        137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271,
        277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433,
        439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601,
        607, 613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769,
        773, 787, 797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941, 947, 953,
        967, 971, 977, 983, 991, 997, 1009, 1013, 1019, 1021, 1031, 1033, 1039, 1049, 1051, 1061, 1063, 1069, 1087, 1091, 1093, 1097, 1103,
        1109, 1117, 1123, 1129, 1151, 1153, 1163, 1171, 1181, 1187, 1193, 1201, 1213, 1217, 1223, 1229, 1231, 1237, 1249, 1259, 1277, 1279,
        1283, 1289, 1291, 1297, 1301, 1303, 1307, 1319, 1321, 1327, 1361, 1367, 1373, 1381, 1399, 1409, 1423, 1427, 1429, 1433, 1439, 1447,
        1451, 1453, 1459, 1471, 1481, 1483, 1487, 1489, 1493, 1499, 1511, 1523, 1531, 1543, 1549, 1553, 1559, 1567, 1571, 1579, 1583, 1597,
        1601, 1607, 1609, 1613, 1619, 1621, 1627, 1637, 1657, 1663, 1667, 1669, 1693, 1697, 1699, 1709, 1721, 1723, 1733, 1741, 1747, 1753,
        1759, 1777, 1783, 1787, 1789, 1801, 1811, 1823, 1831, 1847, 1861, 1867, 1871, 1873, 1877, 1879, 1889, 1901, 1907, 1913, 1931, 1933,
        1949, 1951, 1973, 1979, 1987, 1993, 1997, 1999, 2003, 2011, 2017, 2027, 2029, 2039, 2053, 2063, 2069, 2081, 2083, 2087, 2089, 2099,
        2111, 2113, 2129, 2131, 2137, 2141, 2143, 2153, 2161, 2179, 2203, 2207, 2213, 2221, 2237, 2239, 2243, 2251, 2267, 2269, 2273, 2281,
        2287, 2293, 2297, 2309, 2311, 2333, 2339, 2341, 2347, 2351, 2357, 2371, 2377, 2381, 2383, 2389, 2393, 2399, 2411, 2417, 2423, 2437,
        2441, 2447,
    ]

    let count = 0
    for (let i = left; i <= right; i++) {
        if (isPrime(i, primes)) count++
    }

    return count
}

function uniquePathsInAGridI(data: any) {
    let rows = data[0] as number
    let columns = data[1] as number
    let total = rows - 1 + columns - 1

    return factorial(total) / (factorial(rows - 1) * factorial(columns - 1))
}

function arrayJumpingGameI(data: any) {
    let input = data as number[]

    let pointer = 0
    return dfs(pointer, input)
}

function arrayJumpingGameII(data: any) {
    let input = data as number[]

    let pointer = 0
    if (input[pointer] == 0) return 0

    let counter = 0
    while (pointer < input.length - 1) {
        let jumpable = input[pointer]
        if (pointer + jumpable >= input.length - 1) return counter + 1

        let farthest = 0
        let jump = 0
        for (let i = jumpable; i > 0; i--) {
            let index = pointer + i
            let value = input[index]
            if (value == 0) continue

            let distance = value + index

            if (distance > farthest) {
                farthest = distance
                jump = index
            }
        }

        if (jump == 0) return 0

        counter++
        pointer = jump
    }

    return counter
}

function encriptionII(data: any) {
    const input = data[0] as string
    const key = data[1] as string

    function viegenere(row: string, col: string) {
        const min = 65
        const max = 90

        const start = row.charCodeAt(0)
        const shift = col.charCodeAt(0) % min

        let charInt = start + shift
        if (charInt > max) charInt = charInt - max + min - 1

        return String.fromCharCode(charInt)
    }

    let output = ''
    for (let i = 0; i < input.length; i++) {
        const keyChar = key[i % key.length]
        const inputChar = input[i]

        output += viegenere(keyChar, inputChar)
    }

    return output
}

// [08:17:11] [WARN] function for 'Total Ways to Sum' not implemented yet
// It is possible to write four as a sum in exactly four different ways:
//
//      3 + 1
//      2 + 2
//      2 + 1 + 1
//      1 + 1 + 1 + 1
//
//  How many different distinct ways can the number 18 be written as a sum of at least two positive integers?
function totalWaysToSumI(data: any) {
    const input = data as number

    let control = 1

    let pointerA = 1
    let pointerB = 1
}

// [07:18:29] [WARN] function for 'Total Ways to Sum II' not implemented yet
// How many different distinct ways can the number 157 be written as a sum of integers contained in the set:
//
//  [1,2,3,7,8,9,10,12]?
//
//  You may use each integer in the set zero or more times.
function totalWaysToSumII(data: any) {
    const input = data as number[]
}

// [12:41:24] [WARN] function for 'Merge Overlapping Intervals' not implemented yet
// Given the following array of arrays of numbers representing a list of intervals, merge all overlapping intervals.
//
//  [[20,23],[7,16],[19,24],[9,17],[15,24],[5,15],[18,28],[9,14],[13,14],[13,23]]
//
//  Example:
//
//  [[1, 3], [8, 10], [2, 6], [10, 16]]
//
//  would merge into [[1, 6], [8, 16]].
//
//  The intervals must be returned in ASCENDING order. You can assume that in an interval, the first number will always be smaller than the second.
function mergeOverlappingIntervals(data: any) {
    // find overlapping arrays

    // merge them

    return undefined
}
