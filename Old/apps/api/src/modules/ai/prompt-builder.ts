import type { AIReviewRequest, ProjectProfile } from "@infra/domain";

function formatProjectProfile(projectProfile: ProjectProfile): string {
  return [
    `environmentType: ${projectProfile.environmentType}`,
    `availability: ${projectProfile.availability}`,
    `drRequirement: ${projectProfile.drRequirement}`,
    `backupExpectation: ${projectProfile.backupExpectation}`,
    `costSensitivity: ${projectProfile.costSensitivity}`
  ].join("\n");
}

function buildPromptHeader(title: string): string {
  return [
    `You are reviewing an infrastructure digital twin design.`,
    `Focus on ${title}.`,
    `Return structured JSON only.`
  ].join(" ");
}

export function buildRiskReviewPrompt(request: AIReviewRequest): string {
  return [
    buildPromptHeader("design risks and missing topology"),
    "",
    "Project profile:",
    formatProjectProfile(request.projectProfile),
    "",
    "Topology summary:",
    request.topologySummary,
    "",
    "Respond with summary, suggestions, and risks."
  ].join("\n");
}

export function buildCopilotPrompt(request: AIReviewRequest): string {
  return [
    buildPromptHeader("next design steps"),
    "",
    "Project profile:",
    formatProjectProfile(request.projectProfile),
    "",
    "Topology summary:",
    request.topologySummary,
    "",
    "Respond with summary and suggestions."
  ].join("\n");
}
