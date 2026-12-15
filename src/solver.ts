import { NS } from "@ns";
import { COLORS } from "./lib/colors";
import { getServers } from "./lib/main";

const TYPE_MAP = new Map<string, Function>([
  ["Find Largest Prime Factor", (data: any) => findLargestPrimeFactor(data)],
  ["Subarray with Maximum Sum", (data: any) => subarrayWithMaximumSum(data)],
  ["Total Ways to Sum", (data: any) => undefined],
  ["Total Ways to Sum II", (data: any) => undefined],
  ["Spiralize Matrix", (data: any) => undefined],
  ["Array Jumping Game", (data: any) => undefined],
  ["Array Jumping Game II", (data: any) => undefined],
  ["Merge Overlapping Intervals", (data: any) => undefined],
  ["Generate IP Addresses", (data: any) => undefined],
  ["Algorithmic Stock Trader I", (data: any) => algorithmicStockTraderI(data)],
  ["Algorithmic Stock Trader II", (data: any) => undefined],
  ["Algorithmic Stock Trader III", (data: any) => undefined],
  ["Algorithmic Stock Trader IV", (data: any) => undefined],
  ["Minimum Path Sum in a Triangle", (data: any) => undefined],
  ["Unique Paths in a Grid I", (data: any) => uniquePathsInAGridI(data)],
  ["Unique Paths in a Grid II", (data: any) => undefined],
  ["Shortest Path in a Grid", (data: any) => undefined],
  ["Sanitize Parentheses in Expression", (data: any) => undefined],
  ["Find All Valid Math Expressions", (data: any) => undefined],
  ["HammingCodes: Integer to Encoded Binary", (data: any) => undefined],
  ["HammingCodes: Encoded Binary to Integer", (data: any) => undefined],
  ["Proper 2-Coloring of a Graph", (data: any) => undefined],
  ["Compression I: RLE Compression", (data: any) => compressionI(data)],
  ["Compression II: LZ Decompression", (data: any) => undefined],
  ["Compression III: LZ Compression", (data: any) => undefined],
  ["Encryption I: Caesar Cipher", (data: any) => encriptionI(data)],
  ["Encryption II: Vigenère Cipher", (data: any) => undefined],
  ["Square Root", (data: any) => undefined],
  ["Total Number of Primes", (data: any) => totalNumberOfPrimes(data)],
  ["Largest Rectangle in a Matrix", (data: any) => undefined],
]);

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  const windowSize = ns.ui.windowSize();

  const margin = 10;
  const width = 600;
  const height = 200;
  ns.ui.resizeTail(width, height);
  ns.ui.moveTail(
    windowSize[0] - width - margin,
    windowSize[1] - height - margin,
  );

  while (true) {
    const contracts = getContracts(ns);
    const failed = new Set<string>();

    for (let [server, list] of contracts) {
      for (const contract of list) {
        const type = ns.codingcontract.getContractType(contract, server);
        const data = ns.codingcontract.getData(contract, server);

        const func = TYPE_MAP.get(type);
        if (!func) {
          ns.print(
            `${COLORS.yellow}[WARN] function for '${type}' not implemented yet${COLORS.reset}`,
          );
          continue;
        }

        const answer = func(data);
        if (!answer) {
          ns.print(
            `${COLORS.yellow}[WARN] ${server} ==> ${contract} [${ns.codingcontract.getContractType(contract, server)}] is undefined${COLORS.reset}`,
          );
          continue;
        }

        let success;
        if (failed.has(contract)) continue;
        success = ns.codingcontract.attempt(answer, contract, server);

        if (success == "") {
          ns.print(
            `${COLORS.red}[ERROR] ${contract} at ${server} failed (${answer})${COLORS.reset}`,
          );
          ns.toast(`${contract} at ${server} failed (${answer})`, "error");

          failed.add(contract);
          continue;
        }

        ns.print(
          `[SUCCESS] ${contract} at ${server} succeed (${answer}): ${success}`,
        );
        ns.toast(
          `${contract} at ${server} succeed (${answer}): ${success}`,
          "success",
        );
      }
    }

    await ns.sleep(1000 * 60); // 1 minute
  }
}

export function getContracts(ns: NS) {
  const servers = getServers(ns);
  const contracts = new Map<string, string[]>();
  for (const s of servers) {
    const ls = ns.ls(s, ".cct");
    if (ls.length == 0) continue;

    contracts.set(s, ls);
  }

  return contracts;
}

function encriptionI(data: any) {
  const input = data[0] as string;
  const shift = data[1] as number;

  const alphabetSize = 26;
  const limit = 65;

  function shiftChar(char: string, shift: number) {
    if (char == " ") return " ";
    const charCode = char.charCodeAt(0);
    if (charCode - shift < limit)
      return String.fromCharCode(charCode + alphabetSize - shift);
    return String.fromCharCode(charCode - shift);
  }

  let output = "";
  for (const char of input) {
    output += shiftChar(char, shift);
  }

  return output;
}

function compressionI(data: any) {
  const input = data as string;

  let lastChar = input[0];
  let count = 0;

  let breakpoint = 10;

  let output = "";

  for (const char of input) {
    if (char != lastChar) {
      output += `${count}${lastChar}`;
      lastChar = char;
      count = 0;
    }

    count++;
    if (count == breakpoint) {
      output += `${count - 1}${char}`;
      count = 1;
    }
  }

  output += `${count}${lastChar}`;
  return output;
}

function algorithmicStockTraderI(data: any) {
  const input = data as number[];

  let maxWindow = 0;
  for (let i = 0; i < input.length; i++) {
    for (let j = i + 1; j < input.length; j++) {
      const curWindow = input[j] - input[i];
      if (curWindow > maxWindow) maxWindow = curWindow;
    }
  }

  return maxWindow;
}

function findLargestPrimeFactor(data: any) {
  const input = data as number;

  let target = input;
  let factors = [];

  let start = 2;
  while (target > 1) {
    if (target % start == 0) {
      target /= start;
      factors.push(start);
    } else start++;
  }

  return factors[factors.length - 1];
}

function subarrayWithMaximumSum(data: any) {
  const input = data as number[];
  const inputSize = input.length;

  let maxScore;
  for (let size = 1; size < inputSize; size++) {
    for (let pointer = 0; pointer <= inputSize - size; pointer++) {
      const score = input
        .slice(pointer, pointer + size)
        .reduce((acc, cur) => acc + cur, 0);

      if (!maxScore) maxScore = score;
      if (score > maxScore) maxScore = score;
    }
  }

  return maxScore;
}

function totalNumberOfPrimes(data: any) {
  const left = data[0] as number;
  const right = data[1] as number;

  // no, i am not proud of that :D
  const primesUpTo2237 = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
    73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151,
    157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233,
    239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317,
    331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419,
    421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503,
    509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607,
    613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701,
    709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811,
    821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911,
    919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997, 1009, 1013,
    1019, 1021, 1031, 1033, 1039, 1049, 1051, 1061, 1063, 1069, 1087, 1091,
    1093, 1097, 1103, 1109, 1117, 1123, 1129, 1151, 1153, 1163, 1171, 1181,
    1187, 1193, 1201, 1213, 1217, 1223, 1229, 1231, 1237, 1249, 1259, 1277,
    1279, 1283, 1289, 1291, 1297, 1301, 1303, 1307, 1319, 1321, 1327, 1361,
    1367, 1373, 1381, 1399, 1409, 1423, 1427, 1429, 1433, 1439, 1447, 1451,
    1453, 1459, 1471, 1481, 1483, 1487, 1489, 1493, 1499, 1511, 1523, 1531,
    1543, 1549, 1553, 1559, 1567, 1571, 1579, 1583, 1597, 1601, 1607, 1609,
    1613, 1619, 1621, 1627, 1637, 1657, 1663, 1667, 1669, 1693, 1697, 1699,
    1709, 1721, 1723, 1733, 1741, 1747, 1753, 1759, 1777, 1783, 1787, 1789,
    1801, 1811, 1823, 1831, 1847, 1861, 1867, 1871, 1873, 1877, 1879, 1889,
    1901, 1907, 1913, 1931, 1933, 1949, 1951, 1973, 1979, 1987, 1993, 1997,
    1999, 2003, 2011, 2017, 2027, 2029, 2039, 2053, 2063, 2069, 2081, 2083,
    2087, 2089, 2099, 2111, 2113, 2129, 2131, 2137, 2141, 2143, 2153, 2161,
    2179, 2203, 2207, 2213, 2221, 2237,
  ];

  function isPrime(n: number) {
    let isPrime = true;
    for (const p of primesUpTo2237) {
      if (n % p == 0) isPrime = false;
    }

    return isPrime;
  }

  let count = 0;
  for (let i = left; i < right; i++) {
    if (isPrime(i)) count++;
  }

  return count;
}

function uniquePathsInAGridI(data: any) {
  let rows = data[0] as number;
  let columns = data[1] as number;
  let total = rows - 1 + columns - 1;

  function factorial(n: number): number {
    if (n == 1) return 1;
    return n * factorial(n - 1);
  }

  return factorial(total) / (factorial(rows - 1) * factorial(columns - 1));
}
