/** Content Engine schema versioning */

export const CURRENT_VERSION = 1;

type UpgradeFn = (doc: unknown) => unknown;

/**
 * Registry ของ upgrade ต่อ version (v -> v+1)
 * v0 = placeholder baseline (identity) สำหรับทดสอบ chain
 */
const upgrades: Record<number, UpgradeFn> = {
  0: (doc) => doc,
};

export type UpgradeResult = { doc: unknown; version: number };

export function upgradeToCurrent(doc: unknown, fromVersion: number): UpgradeResult {
  let current = doc;
  let version = fromVersion;

  while (version < CURRENT_VERSION) {
    const upgrade = upgrades[version];
    if (!upgrade) break;
    current = upgrade(current);
    version += 1;
  }

  return { doc: current, version };
}
