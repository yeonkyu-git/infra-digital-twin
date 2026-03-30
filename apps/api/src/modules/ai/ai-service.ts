import type { AIReviewRequest } from "@infra/domain";
import { buildCopilotPrompt, buildRiskReviewPrompt } from "./prompt-builder.ts";

export type AiSuggestion = {
  title: string;
  rationale: string;
  entityIds: string[];
};

export type AiRisk = {
  title: string;
  severity: "warning" | "critical";
  rationale: string;
  entityIds: string[];
};

export type AiReviewResponse = {
  summary: string;
  suggestions: AiSuggestion[];
  risks: AiRisk[];
};

export type AiCopilotResponse = {
  summary: string;
  suggestions: AiSuggestion[];
};

export interface AiProvider {
  review(request: AIReviewRequest): Promise<AiReviewResponse>;
  copilot(request: AIReviewRequest): Promise<AiCopilotResponse>;
}

export interface AiServiceOptions {
  provider?: AiProvider;
  apiKey?: string;
  fetchImpl?: typeof fetch;
  model?: string;
}

class MockAiProvider implements AiProvider {
  async review(request: AIReviewRequest): Promise<AiReviewResponse> {
    const prompt = buildRiskReviewPrompt(request);
    return {
      summary: "Mock design review for the current topology.",
      suggestions: [
        {
          title: "Add redundancy to the uplink path",
          rationale: "A single uplink is risky for a production environment with high availability goals.",
          entityIds: []
        }
      ],
      risks: [
        {
          title: "Single uplink path",
          severity: "critical",
          rationale: prompt.includes("one uplink")
            ? "The topology summary indicates only one uplink for the cluster."
            : "The topology summary suggests an uplink redundancy gap.",
          entityIds: []
        }
      ]
    };
  }

  async copilot(request: AIReviewRequest): Promise<AiCopilotResponse> {
    buildCopilotPrompt(request);
    return {
      summary: "Mock copilot guidance for the current topology.",
      suggestions: [
        {
          title: "Add the missing cluster relationship",
          rationale: "The topology summary suggests the cluster still needs supporting design detail.",
          entityIds: []
        }
      ]
    };
  }
}

class OpenAiProvider implements AiProvider {
  private readonly apiKey: string;
  private readonly fetchImpl: typeof fetch;
  private readonly model: string;

  constructor(options: Required<Pick<AiServiceOptions, "apiKey" | "fetchImpl" | "model">>) {
    this.apiKey = options.apiKey;
    this.fetchImpl = options.fetchImpl;
    this.model = options.model;
  }

  async review(request: AIReviewRequest): Promise<AiReviewResponse> {
    return this.callOpenAi(buildRiskReviewPrompt(request), "review");
  }

  async copilot(request: AIReviewRequest): Promise<AiCopilotResponse> {
    const response = await this.callOpenAi(buildCopilotPrompt(request), "copilot");
    return {
      summary: response.summary,
      suggestions: response.suggestions
    };
  }

  private async callOpenAi(prompt: string, mode: "review"): Promise<AiReviewResponse>;
  private async callOpenAi(prompt: string, mode: "copilot"): Promise<AiCopilotResponse>;
  private async callOpenAi(prompt: string, mode: "review" | "copilot") {
    const response = await this.fetchImpl("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              mode === "review"
                ? "Return JSON with summary, suggestions, and risks."
                : "Return JSON with summary and suggestions."
          },
          { role: "user", content: prompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with status ${response.status}`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string | null;
        };
      }>;
    };

    const content = payload.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("OpenAI response did not include JSON content");
    }

    return JSON.parse(content) as AiReviewResponse | AiCopilotResponse;
  }
}

export class AiService implements AiProvider {
  private readonly provider: AiProvider;

  constructor(options: AiServiceOptions = {}) {
    if (options.provider) {
      this.provider = options.provider;
      return;
    }

    const apiKey = options.apiKey ?? process.env.OPENAI_API_KEY;
    if (!apiKey) {
      this.provider = new MockAiProvider();
      return;
    }

    this.provider = new OpenAiProvider({
      apiKey,
      fetchImpl: options.fetchImpl ?? fetch,
      model: options.model ?? process.env.OPENAI_MODEL ?? "gpt-4.1-mini"
    });
  }

  review(request: AIReviewRequest): Promise<AiReviewResponse> {
    return this.provider.review(request);
  }

  copilot(request: AIReviewRequest): Promise<AiCopilotResponse> {
    return this.provider.copilot(request);
  }
}
