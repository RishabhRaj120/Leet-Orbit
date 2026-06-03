"use server";

import { prisma } from "@/lib/prisma";
import { problemSchema, ActionState } from "@/lib/validations/problem";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";

export async function createProblem(
  prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const rawData = {
    name: formData.get("name"),
    url: formData.get("url"),
    platform: formData.get("platform"),
    difficulty: formData.get("difficulty"),
    topics: formData.get("topics"),
    notes: formData.get("notes"),
    keyObservation: formData.get("keyObservation"),
    pattern: formData.get("pattern"),
  };

  const validatedFields = problemSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Missing or invalid fields. Please check the form.",
    };
  }

  const { data } = validatedFields;
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + 1);

  try {
    await prisma.problem.create({
      data: {
        name: data.name,
        url: data.url,
        platform: data.platform,
        difficulty: data.difficulty,
        topics: data.topics,
        notes: data.notes,
        keyObservation: data.keyObservation,
        pattern: data.pattern,
        currentStage: 0,
        reviewCount: 0,
        status: "ACTIVE",
        nextReviewDate,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return {
          success: false,
          message: "A problem with this name and platform already exists.",
        };
      }
    }
    return {
      success: false,
      message: "An unexpected error occurred while saving the problem.",
    };
  }

  revalidatePath("/problems");
  revalidatePath("/dashboard");
  redirect("/problems");
}
