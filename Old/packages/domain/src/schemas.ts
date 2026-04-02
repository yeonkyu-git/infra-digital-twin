import { z } from "zod";
import { entityTypes } from "./entities.ts";
import { relationshipTypes } from "./relationships.ts";

export const entityTypeSchema = z.enum(entityTypes);

export const entitySchema = z.object({
  id: z.string().min(1),
  type: entityTypeSchema,
  name: z.string().min(1),
  attributes: z.record(z.string(), z.unknown())
});

export const relationshipTypeSchema = z.enum(relationshipTypes);

export const relationshipSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  type: relationshipTypeSchema
});

export const projectProfileSchema = z.object({
  environmentType: z.string().min(1),
  availability: z.string().min(1),
  drRequirement: z.string().min(1),
  backupExpectation: z.string().min(1),
  costSensitivity: z.string().min(1)
});

export const aiReviewRequestSchema = z.object({
  projectProfile: projectProfileSchema,
  topologySummary: z.string().min(1)
});
