export function installThrowingStorage(): () => void {
  const backing = new Map<string, string>();
  const throwingStorage = {
    get length() {
      return backing.size;
    },
    clear(): void {
      backing.clear();
    },
    getItem(key: string): string | null {
      return backing.has(key) ? backing.get(key)! : null;
    },
    key(index: number): string | null {
      return [...backing.keys()][index] ?? null;
    },
    removeItem(): void {
      throw new Error("simulated storage removal failure");
    },
    setItem(): void {
      throw new Error("simulated storage quota failure");
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: throwingStorage,
    configurable: true,
    writable: true,
  });
  return () => {
    delete (globalThis as { localStorage?: Storage }).localStorage;
  };
}
