import { LIMITS } from "../limits";
import type { DocNode } from "../types";
import { CURRENT_VERSION, upgradeToCurrent } from "../version";
import type { ErrorCode, ValidationError, ValidationResult } from "./errors";
import { normalizeContent } from "./normalize";
import { docSchema } from "./schema";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function byteLength(value: unknown): number {
  try {
    return new TextEncoder().encode(JSON.stringify(value) ?? "").length;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

const KNOWN_CODES = [
  "INVALID_DOC",
  "INVALID_NODE",
  "INVALID_MARK",
  "INVALID_ATTR",
  "INVALID_LINK",
  "INVALID_IMAGE",
  "INVALID_VERSION",
  "LIMIT_EXCEEDED",
] as const;

function mapIssues(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): ValidationError[] {
  return issues.map((issue) => {
    const message = issue.message;
    const code: ErrorCode = (KNOWN_CODES as readonly string[]).includes(message)
      ? (message as ErrorCode)
      : "INVALID_ATTR";
    const path = issue.path.map((segment) => String(segment)).join(".");
    return { path: path.length ? path : "(root)", code, message };
  });
}

function enforceLimits(doc: DocNode): ValidationError[] {
  const errors: ValidationError[] = [];
  const state = { nodes: 0, text: 0, images: 0, maxDepth: 0 };

  const walk = (node: unknown, depth: number, listDepth: number, path: string): void => {
    if (!isRecord(node)) return;
    state.nodes += 1;
    state.maxDepth = Math.max(state.maxDepth, depth);

    if (node.type === "text" && typeof node.text === "string") state.text += node.text.length;
    if (node.type === "image") state.images += 1;

    const content = Array.isArray(node.content) ? node.content : undefined;
    if (!content) return;

    if (node.type === "bulletList" || node.type === "orderedList") {
      if (listDepth + 1 > LIMITS.maxListDepth) {
        errors.push({ path, code: "LIMIT_EXCEEDED", message: `List nesting exceeds ${LIMITS.maxListDepth}` });
      }
      content.forEach((child, index) => walk(child, depth + 1, listDepth + 1, `${path}.${index}`));
      return;
    }

    content.forEach((child, index) => walk(child, depth + 1, listDepth, `${path}.${index}`));
  };

  walk(doc, 0, 0, "doc");

  if (state.nodes > LIMITS.maxNodes) {
    errors.push({ path: "doc", code: "LIMIT_EXCEEDED", message: `Node count exceeds ${LIMITS.maxNodes}` });
  }
  if (state.maxDepth > LIMITS.maxDepth) {
    errors.push({ path: "doc", code: "LIMIT_EXCEEDED", message: `Depth exceeds ${LIMITS.maxDepth}` });
  }
  if (state.text > LIMITS.maxTextLength) {
    errors.push({ path: "doc", code: "LIMIT_EXCEEDED", message: `Text length exceeds ${LIMITS.maxTextLength}` });
  }
  if (state.images > LIMITS.maxImages) {
    errors.push({ path: "doc", code: "LIMIT_EXCEEDED", message: `Image count exceeds ${LIMITS.maxImages}` });
  }

  return errors;
}

export function validateContent(
  input: unknown,
  version: number = CURRENT_VERSION,
): ValidationResult {
  if (!Number.isInteger(version) || version < 0 || version > CURRENT_VERSION) {
    return {
      ok: false,
      errors: [
        { path: "version", code: "INVALID_VERSION", message: `Unsupported content version: ${version}` },
      ],
    };
  }

  const candidate = version < CURRENT_VERSION ? upgradeToCurrent(input, version).doc : input;
  const normalized = normalizeContent(candidate);

  const parsed = docSchema.safeParse(normalized);
  if (!parsed.success) {
    return { ok: false, errors: mapIssues(parsed.error.issues) };
  }

  if (byteLength(normalized) > LIMITS.maxDocBytes) {
    return {
      ok: false,
      errors: [
        { path: "doc", code: "LIMIT_EXCEEDED", message: `Document exceeds ${LIMITS.maxDocBytes} bytes` },
      ],
    };
  }

  const doc = parsed.data as unknown as DocNode;
  const limitErrors = enforceLimits(doc);
  if (limitErrors.length > 0) {
    return { ok: false, errors: limitErrors };
  }

  return { ok: true };
}
