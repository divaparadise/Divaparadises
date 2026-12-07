export const emptyDoc: unknown = { type: "doc", content: [] };

function paragraphNode(text: string): unknown {
  return { type: "paragraph", content: [{ type: "text", text }] };
}

function leafListItem(text: string): unknown {
  return { type: "listItem", content: [paragraphNode(text)] };
}

/**
 * nested bulletList ลึก `depth` ชั้น (โครงถูกต้อง: bulletList > listItem > paragraph + bulletList ...)
 * LIMITS.maxListDepth = 3 → depth >= 4 จะเกิน limit
 */
function nestedList(depth: number): unknown {
  let item: unknown = leafListItem("leaf");
  for (let level = depth - 1; level >= 1; level -= 1) {
    item = {
      type: "listItem",
      content: [paragraphNode(`level ${level}`), { type: "bulletList", content: [item] }],
    };
  }
  return { type: "bulletList", content: [item] };
}

/** nested bulletList ลึกเกิน limit */
export const deepListDoc: unknown = {
  type: "doc",
  content: [nestedList(4)],
};

/** เอกสารใหญ่สำหรับ performance/limit test */
export function makeLargeDoc(paragraphCount: number): unknown {
  return {
    type: "doc",
    content: Array.from({ length: paragraphCount }, (_, index) => paragraphNode(`paragraph ${index}`)),
  };
}

