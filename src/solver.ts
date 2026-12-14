import { NS } from "@ns";
import { getServers } from "./lib/main";

// ALL TYPES
// [12:47:41] TYPE: Find Largest Prime Factor
// [12:47:41] TYPE: Subarray with Maximum Sum
// [12:47:41] TYPE: Total Ways to Sum
// [12:47:41] TYPE: Total Ways to Sum II
// [12:47:41] TYPE: Spiralize Matrix
// [12:47:41] TYPE: Array Jumping Game
// [12:47:41] TYPE: Array Jumping Game II
// [12:47:41] TYPE: Merge Overlapping Intervals
// [12:47:41] TYPE: Generate IP Addresses
// [12:47:41] TYPE: Algorithmic Stock Trader I
// [12:47:41] TYPE: Algorithmic Stock Trader II
// [12:47:41] TYPE: Algorithmic Stock Trader III
// [12:47:41] TYPE: Algorithmic Stock Trader IV
// [12:47:41] TYPE: Minimum Path Sum in a Triangle
// [12:47:41] TYPE: Unique Paths in a Grid I
// [12:47:41] TYPE: Unique Paths in a Grid II
// [12:47:41] TYPE: Shortest Path in a Grid
// [12:47:41] TYPE: Sanitize Parentheses in Expression
// [12:47:41] TYPE: Find All Valid Math Expressions
// [12:47:41] TYPE: HammingCodes: Integer to Encoded Binary
// [12:47:41] TYPE: HammingCodes: Encoded Binary to Integer
// [12:47:41] TYPE: Proper 2-Coloring of a Graph
// [12:47:41] TYPE: Compression I: RLE Compression
// [12:47:41] TYPE: Compression II: LZ Decompression
// [12:47:41] TYPE: Compression III: LZ Compression
// [12:47:41] TYPE: Encryption I: Caesar Cipher
// [12:47:41] TYPE: Encryption II: Vigenère Cipher
// [12:47:41] TYPE: Square Root
// [12:47:41] TYPE: Total Number of Primes
// [12:47:41] TYPE: Largest Rectangle in a Matrix

const TYPE_MAP = new Map<string, Function>([
  ["Encryption I: Caesar Cipher", (data: any) => encriptionI(data)],
  ["Compression I: RLE Compression", (data: any) => compressionI(data)],
  ["Algorithmic Stock Trader I", (data: any) => algorithmicStockTraderI(data)],
  ["Find Largest Prime Factor", (data: any) => findLargestPrimeFactor(data)],
  ["Subarray with Maximum Sum", (data: any) => subarrayWithMaximumSum(data)],
]);

export async function main(ns: NS) {
  ns.disableLog("ALL");
  ns.ui.openTail();

  while (true) {
    const contracts = getContracts(ns);
    const failed = new Set<string>();

    for (let [server, list] of contracts) {
      for (const contract of list) {
        const type = ns.codingcontract.getContractType(contract, server);
        const data = ns.codingcontract.getData(contract, server);

        const func = TYPE_MAP.get(type);
        if (!func) {
          ns.print(`[WARN] function for '${type}' not implemented yet`);
          continue;
        }

        const answer = func(data);
        if (!answer) {
          ns.print(
            `[WARN] ${server} ==> ${contract} [${ns.codingcontract.getContractType(contract, server)}] is undefined`,
          );
          continue;
        }

        let success;
        if (failed.has(contract)) continue;
        success = ns.codingcontract.attempt(answer, contract, server);

        if (success == "") {
          ns.toast(
            `${contract} at ${server} failed with answer (${answer})`,
            "error",
          );

          ns.print(
            `ERROR: ${contract} at ${server} failed with answer (${answer})`,
          );

          failed.add(contract);
          continue;
        }

        ns.toast(`${contract} at ${server} succeed`, "success");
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

// TODO: implement findLargestPrimeFactor
function findLargestPrimeFactor(data: any) {
  // A prime factor is a factor that is a prime number. What is the largest prime factor of 681902621?
  // 681902621
  // const input = data as number;

  // const primes = new Set<number>([2, 3, 5, 7]);
  // let largest = 1;

  // return largest;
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
