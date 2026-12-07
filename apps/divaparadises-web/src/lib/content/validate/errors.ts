export type ErrorCode =
  | "INVALID_DOC"
  | "INVALID_NODE"
  | "INVALID_MARK"
  | "INVALID_ATTR"
  | "INVALID_LINK"
  | "INVALID_IMAGE"
  | "INVALID_VERSION"
  | "LIMIT_EXCEEDED";

export type ValidationError = {
  path: string;
  code: ErrorCode;
  message: string;
};

export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: ValidationError[] };
