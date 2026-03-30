import { entityTypes } from "./entities.ts";
import { relationshipTypes } from "./relationships.ts";

type ParseSuccess<T> = {
  success: true;
  data: T;
};

type ParseFailure = {
  success: false;
  error: Error;
};

type ParseResult<T> = ParseSuccess<T> | ParseFailure;

type SafeParseSchema<T> = {
  safeParse(value: unknown): ParseResult<T>;
};

type EntityAttributes = Record<string, unknown>;

type EntityInput = {
  id: string;
  type: (typeof entityTypes)[number];
  name: string;
  attributes: EntityAttributes;
};

type RelationshipInput = {
  from: string;
  to: string;
  type: (typeof relationshipTypes)[number];
};

type ProjectProfileInput = {
  environmentType: string;
  availability: string;
  drRequirement: string;
  backupExpectation: string;
  costSensitivity: string;
};

type AiReviewRequestInput = {
  projectProfile: ProjectProfileInput;
  topologySummary: string;
};

function fail(message: string): ParseFailure {
  return {
    success: false,
    error: new Error(message)
  };
}

function succeed<T>(data: T): ParseSuccess<T> {
  return {
    success: true,
    data
  };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createSchema<T>(parser: (value: unknown) => ParseResult<T>): SafeParseSchema<T> {
  return {
    safeParse(value: unknown) {
      return parser(value);
    }
  };
}

export const entityTypeSchema = createSchema<(typeof entityTypes)[number]>((value) => {
  if (typeof value !== "string" || !entityTypes.includes(value as (typeof entityTypes)[number])) {
    return fail("Invalid entity type");
  }

  return succeed(value as (typeof entityTypes)[number]);
});

export const entitySchema = createSchema<EntityInput>((value) => {
  if (!isRecord(value)) {
    return fail("Entity must be an object");
  }

  if (!isNonEmptyString(value.id)) {
    return fail("Entity id must be a non-empty string");
  }

  const typeResult = entityTypeSchema.safeParse(value.type);
  if (!typeResult.success) {
    return typeResult;
  }

  if (!isNonEmptyString(value.name)) {
    return fail("Entity name must be a non-empty string");
  }

  if (!isRecord(value.attributes)) {
    return fail("Entity attributes must be an object");
  }

  return succeed({
    id: value.id,
    type: typeResult.data,
    name: value.name,
    attributes: value.attributes
  });
});

export const relationshipTypeSchema = createSchema<(typeof relationshipTypes)[number]>((value) => {
  if (
    typeof value !== "string" ||
    !relationshipTypes.includes(value as (typeof relationshipTypes)[number])
  ) {
    return fail("Invalid relationship type");
  }

  return succeed(value as (typeof relationshipTypes)[number]);
});

export const relationshipSchema = createSchema<RelationshipInput>((value) => {
  if (!isRecord(value)) {
    return fail("Relationship must be an object");
  }

  if (!isNonEmptyString(value.from) || !isNonEmptyString(value.to)) {
    return fail("Relationship endpoints must be non-empty strings");
  }

  const typeResult = relationshipTypeSchema.safeParse(value.type);
  if (!typeResult.success) {
    return typeResult;
  }

  return succeed({
    from: value.from,
    to: value.to,
    type: typeResult.data
  });
});

export const projectProfileSchema = createSchema<ProjectProfileInput>((value) => {
  if (!isRecord(value)) {
    return fail("Project profile must be an object");
  }

  const fields = [
    "environmentType",
    "availability",
    "drRequirement",
    "backupExpectation",
    "costSensitivity"
  ] as const;

  for (const field of fields) {
    if (!isNonEmptyString(value[field])) {
      return fail(`Project profile field ${field} must be a non-empty string`);
    }
  }

  return succeed({
    environmentType: value.environmentType,
    availability: value.availability,
    drRequirement: value.drRequirement,
    backupExpectation: value.backupExpectation,
    costSensitivity: value.costSensitivity
  });
});

export const aiReviewRequestSchema = createSchema<AiReviewRequestInput>((value) => {
  if (!isRecord(value)) {
    return fail("AI review request must be an object");
  }

  const projectProfileResult = projectProfileSchema.safeParse(value.projectProfile);
  if (!projectProfileResult.success) {
    return projectProfileResult;
  }

  if (!isNonEmptyString(value.topologySummary)) {
    return fail("Topology summary must be a non-empty string");
  }

  return succeed({
    projectProfile: projectProfileResult.data,
    topologySummary: value.topologySummary
  });
});
