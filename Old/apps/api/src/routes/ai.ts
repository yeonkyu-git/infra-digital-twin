import type { FastifyPluginAsync } from "fastify";
import type { AiService } from "../modules/ai/ai-service.ts";

export interface AiRoutesOptions {
  service: AiService;
}

function readString(value: unknown, path: string) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return {
      ok: false as const,
      issue: {
        path,
        message: "Expected a non-empty string"
      }
    };
  }

  return {
    ok: true as const,
    value
  };
}

function parseBody(body: unknown) {
  if (typeof body !== "object" || body === null) {
    return {
      ok: false as const,
      issues: [
        {
          path: "",
          message: "Expected an object body"
        }
      ]
    };
  }

  const candidate = body as Record<string, unknown>;
  const projectProfile = candidate.projectProfile;
  if (typeof projectProfile !== "object" || projectProfile === null) {
    return {
      ok: false as const,
      issues: [
        {
          path: "projectProfile",
          message: "Expected a projectProfile object"
        }
      ]
    };
  }

  const profile = projectProfile as Record<string, unknown>;
  const fields = [
    readString(profile.environmentType, "projectProfile.environmentType"),
    readString(profile.availability, "projectProfile.availability"),
    readString(profile.drRequirement, "projectProfile.drRequirement"),
    readString(profile.backupExpectation, "projectProfile.backupExpectation"),
    readString(profile.costSensitivity, "projectProfile.costSensitivity"),
    readString(candidate.topologySummary, "topologySummary")
  ];
  const issues = fields.filter((field) => !field.ok).map((field) => field.issue);

  if (issues.length > 0) {
    return {
      ok: false as const,
      issues
    };
  }

  return {
    ok: true as const,
    data: {
      projectProfile: {
        environmentType: fields[0].value,
        availability: fields[1].value,
        drRequirement: fields[2].value,
        backupExpectation: fields[3].value,
        costSensitivity: fields[4].value
      },
      topologySummary: fields[5].value
    }
  };
}

export const aiRoutes: FastifyPluginAsync<AiRoutesOptions> = async (app, options) => {
  const { service } = options;

  app.post("/api/ai/copilot", async (request, reply) => {
    const parsed = parseBody(request.body);
    if (!parsed.ok) {
      return reply.code(400).send({
        error: "Invalid AI request",
        issues: parsed.issues
      });
    }

    return service.copilot(parsed.data);
  });

  app.post("/api/ai/review", async (request, reply) => {
    const parsed = parseBody(request.body);
    if (!parsed.ok) {
      return reply.code(400).send({
        error: "Invalid AI request",
        issues: parsed.issues
      });
    }

    return service.review(parsed.data);
  });
};
