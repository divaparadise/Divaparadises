/**
 * Normalize content ก่อน validate:
 * - trim text, drop empty text nodes
 * - image alt default เป็น ""
 * - ไม่ลบ/ไม่แก้ node แปลก (ให้ validator เป็นผู้ reject)
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEmptyTextNode(node: unknown): boolean {
  return (
    isRecord(node) &&
    node.type === "text" &&
    typeof node.text === "string" &&
    node.text.trim().length === 0
  );
}

function normalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(normalizeValue).filter((item) => !isEmptyTextNode(item));
  }

  if (isRecord(value)) {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      out[key] = normalizeValue(child);
    }

    if (out.type === "text" && typeof out.text === "string") {
      out.text = out.text.trim();
    }

    if (out.type === "image" && isRecord(out.attrs)) {
      const attrs = out.attrs;
      if (typeof attrs.alt !== "string") {
        attrs.alt = attrs.alt == null ? "" : String(attrs.alt);
      }
    }

    return out;
  }

  return value;
}

export function normalizeContent(input: unknown): unknown {
  return normalizeValue(input);
}
