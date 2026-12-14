import { NS } from "@ns";
import { getContracts } from "./solver";

export async function main(ns: NS) {
  const contracts = getContracts(ns);

  for (const [server, list] of contracts) {
    for (const c of list) {
      ns.tprint(
        `${server} ==> ${c} [${ns.codingcontract.getContractType(c, server)}]`,
      );
    }
  }
}
