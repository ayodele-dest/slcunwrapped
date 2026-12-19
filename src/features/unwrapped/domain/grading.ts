import type { Answer, Grade, Question } from "./types";

export function normalizeText(value: string): string {
  return value.normalize("NFKD").toLocaleLowerCase("en-GB").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
export function gradeItem(question: Question, answer: Answer | undefined): Grade {
  if (!answer || answer.state === "unanswered") return { rawEarned: 0, rawPossible: question.maxScore, answered: false };
  if (answer.state === "skipped") return { rawEarned: 0, rawPossible: question.maxScore, answered: true };
  if (question.format === "fill_in") {
    const first = answer.firstAttemptText ?? answer.text ?? "";
    const accepted = (question.acceptedAnswers ?? []).map(normalizeText);
    return { rawEarned: accepted.includes(normalizeText(first)) ? question.maxScore : 0, rawPossible: question.maxScore, answered: true };
  }
  const selected = answer.firstAttemptOptionId ?? answer.selectedOptionId;
  if (question.correctOptionId) return { rawEarned: selected === question.correctOptionId ? question.maxScore : 0, rawPossible: question.maxScore, answered: true };
  const raw = question.options.find((option) => option.id === selected)?.rawScore ?? 0;
  return { rawEarned: Math.min(question.maxScore, Math.max(0, raw)), rawPossible: question.maxScore, answered: true };
}
