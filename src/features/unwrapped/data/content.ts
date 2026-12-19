import { readFile } from "node:fs/promises";
import path from "node:path";
import { assertContentIntegrity, campaignSchema, questionsSchema } from "./schema";
import type { ContentMode, Question } from "../domain/types";

export async function loadContent(root = process.cwd()) {
  const [campaignRaw, questionsRaw] = await Promise.all([
    readFile(path.join(root, "content", "2026.json"), "utf8"),
    readFile(path.join(root, "content", "questions.json"), "utf8"),
  ]);
  const campaign = campaignSchema.parse(JSON.parse(campaignRaw));
  const bank = questionsSchema.parse(JSON.parse(questionsRaw));
  assertContentIntegrity(campaign, bank);
  return { campaign, bank };
}

export function isPublishable(item: { status: string; approved: boolean }): boolean {
  return item.status === "confirmed" && item.approved;
}

export function filterQuestions(
  questions: readonly Question[], sourceById: ReadonlyMap<string, { status: string; approved: boolean }>, mode: ContentMode,
): Question[] {
  return questions.filter((question) => {
    if (mode === "preview") return !["cancelled", "likely_cancelled", "upcoming", "pending"].includes(question.status);
    return isPublishable(question) && question.eligibility.sourceIds.every((id) => {
      const source = sourceById.get(id);
      return Boolean(source && isPublishable(source));
    });
  });
}
