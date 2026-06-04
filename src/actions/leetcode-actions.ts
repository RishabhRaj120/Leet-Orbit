"use server";

import { Difficulty, Platform } from "@prisma/client";

export type LeetCodeMetadata = {
  name: string;
  difficulty: Difficulty;
  topics: string;
  platform: Platform;
};

export async function fetchLeetCodeMetadata(slug: string): Promise<
  | { success: true; data: LeetCodeMetadata }
  | { success: false; message: string }
> {
  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `
          query getQuestionDetail($titleSlug: String!) { 
            question(titleSlug: $titleSlug) { 
              title 
              difficulty 
              topicTags { 
                name 
              } 
            } 
          }
        `,
        variables: { titleSlug: slug },
      }),
    });

    if (!response.ok) {
      return { success: false, message: "Failed to fetch from LeetCode API." };
    }

    const { data } = await response.json();

    if (!data || !data.question) {
      return { success: false, message: "Problem not found." };
    }

    const { title, difficulty, topicTags } = data.question;

    let mappedDifficulty: Difficulty = "MEDIUM";
    if (difficulty === "Easy") mappedDifficulty = "EASY";
    if (difficulty === "Hard") mappedDifficulty = "HARD";

    const topics = topicTags
      ? topicTags.map((t: { name: string }) => t.name).join(", ")
      : "";

    return {
      success: true,
      data: {
        name: title,
        difficulty: mappedDifficulty,
        topics,
        platform: "LEETCODE",
      },
    };
  } catch (error) {
    console.error("LeetCode fetch error:", error);
    return { success: false, message: "An unexpected error occurred while fetching metadata." };
  }
}
