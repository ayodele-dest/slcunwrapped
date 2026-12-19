import { z } from "zod";
import { categoryIds } from "../domain/types";

const status = z.enum(["confirmed", "provisional", "likely_cancelled", "cancelled", "upcoming", "pending"]);
const base = z.object({ status, approved: z.boolean() });
const source = base.extend({ label: z.string().optional(), text: z.string().nullable().optional() }).passthrough();
const record = base.extend({ id: z.string().min(1) }).passthrough();
const option = z.object({ id: z.string().min(1), label: z.string().min(1), description:z.string().optional(), rawScore: z.number().min(0).optional() });
const question = base.extend({
  id: z.string().min(1), category: z.enum(categoryIds), format: z.enum(["single_choice", "fill_in"]),
  prompt: z.string().nullable(), helper:z.string().optional(), options: z.array(option), correctOptionId: z.string().nullable().optional(),
  acceptedAnswers: z.array(z.string()).optional(), maxScore: z.number().positive(),
  eligibility: z.object({ sourceIds: z.array(z.string()), month: z.number().int().min(1).max(12).nullable() }),
}).passthrough();

export const campaignSchema = z.object({
  schemaVersion: z.literal(1), contentVersion: z.string().min(1), year: z.number().int(), workingTitle: z.string().min(1),
  draftCutoffDate: z.iso.date(), editorialStatus: z.string(), annualTheme: source, tagline: source,
  mission: source, vision: source, expressions: z.array(record), themes: z.array(record),
  events: z.array(record), otherMilestones: z.array(record), identityFacts: z.array(record).default([]),
  scoring: z.object({ weights: z.record(z.enum(categoryIds), z.number().positive()) }).passthrough(),
}).passthrough();
export const questionsSchema = z.object({ schemaVersion: z.literal(1), contentVersion: z.string(), questions: z.array(question) }).passthrough();
export const anniversarySchema = z.object({
  schemaVersion: z.literal(1),
  eventCandidate: record.passthrough(),
  bonus: z.object({
    id: z.string(), title: z.string(), timeframe: z.literal("ever-since-joining"), optional: z.literal(true), countsTowardMainScore: z.literal(false),
    status, approved: z.boolean(),
    items: z.array(z.object({ id:z.string(), order:z.number().int(), sourceText:z.string(), label:z.string(), group:z.enum(["services","community","fun","growth","history"]), sensitive:z.boolean(), optional:z.boolean() })),
    ratings: z.array(z.object({ min:z.number().int(), max:z.number().int(), label:z.string(), source:z.string() })),
  }),
  questions: z.array(z.object({ id:z.string(), status, approved:z.boolean() }).passthrough()),
}).passthrough().superRefine((value,ctx)=>{const ids=value.bonus.items.map((item)=>item.id);if(ids.length!==28||new Set(ids).size!==28)ctx.addIssue({code:"custom",message:"SLCian Challenge must contain exactly 28 unique items"});});
export type Campaign = z.infer<typeof campaignSchema>;
export type QuestionBank = z.infer<typeof questionsSchema>;
export type AnniversaryContent = z.infer<typeof anniversarySchema>;

export function assertContentIntegrity(campaign: Campaign, bank: QuestionBank): void {
  if (campaign.contentVersion !== bank.contentVersion) throw new Error("Content version mismatch");
  if (Object.values(campaign.scoring.weights).reduce((a, b) => a + b, 0) !== 100) throw new Error("Scoring weights must total 100");
  const ids = new Set<string>();
  for (const item of [...campaign.expressions, ...campaign.themes, ...campaign.events, ...campaign.otherMilestones, ...campaign.identityFacts, ...bank.questions]) {
    if (ids.has(item.id)) throw new Error(`Duplicate stable ID: ${item.id}`);
    ids.add(item.id);
    if (item.approved && item.status !== "confirmed") throw new Error(`Approved item is not confirmed: ${item.id}`);
  }
  if (campaign.themes.find((item) => item.month === 12)?.scoreEligible) throw new Error("December theme must not be scored");
}
