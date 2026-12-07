import { z } from "zod";

import { LIMITS } from "../limits";
import { isAllowedHref, isAllowedImageSrc } from "../url";

/** Inline: text / hardBreak */
const textNodeSchema = z
  .object({
    type: z.literal("text"),
    text: z.string().min(1).max(LIMITS.maxTextLength),
    marks: z
      .array(
        z.discriminatedUnion("type", [
          z.object({ type: z.literal("bold") }).strict(),
          z.object({ type: z.literal("italic") }).strict(),
          z.object({ type: z.literal("strike") }).strict(),
          z.object({ type: z.literal("code") }).strict(),
          z
            .object({
              type: z.literal("link"),
              attrs: z
                .object({
                  href: z
                    .string()
                    .max(2048)
                    .refine((value) => isAllowedHref(value), { message: "INVALID_LINK" }),
                  target: z.enum(["_self", "_blank"]).optional(),
                })
                .strict(),
            })
            .strict(),
        ]),
      )
      .max(5)
      .optional(),
  })
  .strict();

const hardBreakSchema = z.object({ type: z.literal("hardBreak") }).strict();

const inlineNodeSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([textNodeSchema, hardBreakSchema]),
);

/** Block nodes */
const paragraphSchema = z
  .object({
    type: z.literal("paragraph"),
    content: z.array(inlineNodeSchema).optional(),
  })
  .strict();

const headingSchema = z
  .object({
    type: z.literal("heading"),
    attrs: z
      .object({ level: z.union([z.literal(1), z.literal(2), z.literal(3)]) })
      .strict(),
    content: z.array(inlineNodeSchema).optional(),
  })
  .strict();

const codeBlockSchema = z
  .object({
    type: z.literal("codeBlock"),
    attrs: z.object({ language: z.literal("txt").optional() }).strict().optional(),
    content: z.array(textNodeSchema).optional(),
  })
  .strict();

const horizontalRuleSchema = z.object({ type: z.literal("horizontalRule") }).strict();

const imageSchema = z
  .object({
    type: z.literal("image"),
    attrs: z
      .object({
        src: z
          .string()
          .max(2048)
          .refine((value) => isAllowedImageSrc(value), { message: "INVALID_IMAGE" }),
        alt: z.string().max(300).optional(),
        title: z.string().max(300).nullable().optional(),
      })
      .strict(),
  })
  .strict();

const blockquoteSchema = z
  .object({
    type: z.literal("blockquote"),
    content: z.array(z.lazy(() => blockNodeSchema)),
  })
  .strict();

const listItemSchema = z
  .object({
    type: z.literal("listItem"),
    content: z.array(z.lazy(() => blockNodeSchema)),
  })
  .strict();

const bulletListSchema = z
  .object({
    type: z.literal("bulletList"),
    content: z.array(listItemSchema),
  })
  .strict();

const orderedListSchema = z
  .object({
    type: z.literal("orderedList"),
    attrs: z.object({ start: z.number().int().min(1).optional() }).strict().optional(),
    content: z.array(listItemSchema),
  })
  .strict();

const blockNodeSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    paragraphSchema,
    headingSchema,
    blockquoteSchema,
    bulletListSchema,
    orderedListSchema,
    codeBlockSchema,
    horizontalRuleSchema,
    imageSchema,
  ]),
);

export const docSchema = z
  .object({
    type: z.literal("doc"),
    content: z.array(blockNodeSchema),
  })
  .strict();
