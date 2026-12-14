import { NS } from "@ns";

const files: string[] = [
  "controller.js",
  "servers.js",
  "solver.js",
  "shareController.js",
];

export async function main(ns: NS) {
  ns.tprint("initializing protocol");

  for (const file of files) {
    const pid = ns.exec(file, "home");
    if (pid == 0) throw new Error(`could not initiate ${file}`);
  }

  ns.tprint("protocol initialized");
}
