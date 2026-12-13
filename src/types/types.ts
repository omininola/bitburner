export type Method = "hack" | "grow" | "weaken";
export type SetupMethod = "grow" | "weaken";

export type Threads = {
  hack: number;
  weakenHack: number;
  grow: number;
  weakenGrow: number;
};

export type SetupThreads = {
  grow: number;
  weaken: number;
};

export type RamUsage = {
  hack: number;
  weakenHack: number;
  grow: number;
  weakenGrow: number;
  total: number;
};

export type Delay = {
  hack: number;
  weakenHack: number;
  grow: number;
  weakenGrow: number;
};
