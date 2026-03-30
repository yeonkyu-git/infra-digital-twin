import type { TopologyIssue } from "../validation/topology-validator.ts";
import { validateTopology } from "../validation/topology-validator.ts";
import type { CanvasDocument, CanvasInput, CanvasRepository } from "./canvas-repository.ts";

export interface CanvasValidationResult {
  valid: boolean;
  issues: TopologyIssue[];
}

export class CanvasService {
  private readonly repository: CanvasRepository;
  private readonly validator: typeof validateTopology;

  constructor(repository: CanvasRepository, validator: typeof validateTopology = validateTopology) {
    this.repository = repository;
    this.validator = validator;
  }

  async getCanvas(id: string): Promise<CanvasDocument | null> {
    return this.repository.load(id);
  }

  async saveCanvas(id: string, input: CanvasInput): Promise<CanvasDocument> {
    return this.repository.save({
      id,
      entities: input.entities,
      relationships: input.relationships
    });
  }

  async validateCanvas(id: string): Promise<CanvasValidationResult | null> {
    const canvas = await this.repository.load(id);

    if (!canvas) {
      return null;
    }

    const issues = this.validator(canvas);
    return {
      valid: issues.length === 0,
      issues
    };
  }
}
