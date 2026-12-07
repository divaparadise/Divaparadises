/** Limits สำหรับ Content Engine (MVP) */
export const LIMITS = {
  maxDocBytes: 200 * 1024,
  maxNodes: 5000,
  maxDepth: 20,
  maxTextLength: 100_000,
  maxImages: 50,
  maxListDepth: 3,
} as const;
