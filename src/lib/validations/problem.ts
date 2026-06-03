import { z } from "zod";
import { Platform, Difficulty } from "@prisma/client";

export const problemSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  url: z.string().url("Must be a valid URL."),
  platform: z.nativeEnum(Platform, {
    message: "Please select a platform.",
  }),
  difficulty: z.nativeEnum(Difficulty, {
    message: "Please select a difficulty.",
  }),
  topics: z
    .string()
    .optional()
    .transform((val) => {
      if (!val) return [];
      return val
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
    }),
  notes: z.string().optional().default(""),
  keyObservation: z.string().optional().default(""),
  pattern: z.string().optional().default(""),
});

export type ProblemFormValues = z.infer<typeof problemSchema>;

export type ActionState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};
