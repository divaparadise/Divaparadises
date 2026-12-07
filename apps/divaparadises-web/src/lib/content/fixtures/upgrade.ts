export const versionTooNew = 999;

/** doc สมมติที่บันทึกด้วย version 0 (ก่อน CURRENT) */
export const legacyDocV0: unknown = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "legacy" }] }],
};
