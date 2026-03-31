# Infra Digital Twin

Canvas-based infrastructure digital twin MVP for SimpliVity and VMware platform design, with topology modeling, deterministic validation, and AI-assisted design review.

## Workspace

- `apps/api`: Fastify API for canvas persistence, validation, and AI endpoints
- `apps/web`: React dashboard for topology design, project profiling, and review UX
- `packages/domain`: shared entity, relationship, and project-profile model

## Local Setup

```bash
corepack pnpm install
corepack pnpm --filter @infra/api dev
corepack pnpm --filter @infra/web dev
```

## Verification

```bash
corepack pnpm test
corepack pnpm --filter @infra/api test
corepack pnpm --filter @infra/web test
```

## Environment

- `OPENAI_API_KEY`: optional. If omitted, the API stays in mock AI mode.
- `OPENAI_MODEL`: optional override for the OpenAI model. Default is `gpt-4.1-mini`.

## Notes

- Canvas JSON documents are stored under [apps/api/src/data/canvases](/D:/개인%20폴더/DigitalTwinArchitcture/.worktrees/codex-mvp/apps/api/src/data/canvases).
- Mock AI mode returns deterministic suggestion/review payloads so the web flow is usable without external credentials.
- Current web production builds can fail in this Windows environment with exit code `3221226505` during `vite build`. Tests and the development flow still run normally.
