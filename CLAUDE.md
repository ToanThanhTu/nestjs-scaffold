# nestjs-scaffold

Bare NestJS 11 backend scaffold. No DB, no auth, no TypeORM by default — add them via skills.

## Stack

- **Runtime**: Node.js 22+ (24 LTS recommended)
- **Language**: TypeScript 5.7+
- **Framework**: NestJS 11
- **Env validation**: Zod 4 (not Joi — deliberate, Zod is used everywhere else in the stack)
- **API docs**: @nestjs/swagger (`/api/docs`)
- **Rate limit**: @nestjs/throttler (100 req/min default, health skips)
- **Tests**: Jest + Supertest

## Conventions (global rules apply)

- [typescript.md](~/.claude/rules/typescript.md) — strict typing, no `any`, error handling
- [nestjs.md](~/.claude/rules/nestjs.md) — module structure, DTOs, guards, entity conventions
- [api-design.md](~/.claude/rules/api-design.md) — REST conventions, errors, pagination
- [security.md](~/.claude/rules/security.md) — injection prevention, secrets, auth, CORS
- [testing.md](~/.claude/rules/testing.md) — AAA, mock I/O only, test naming

## Module structure

Feature-based modules under `src/modules/<feature>/`:

```
src/modules/<feature>/
├── <feature>.module.ts
├── <feature>.controller.ts
├── <feature>.service.ts
├── <feature>.service.spec.ts
├── dto/
│   ├── create-<feature>.dto.ts
│   ├── update-<feature>.dto.ts
│   └── query-<feature>.dto.ts
└── entities/
    └── <feature>.entity.ts
```

Cross-cutting code lives in `src/common/` (filters, interceptors, guards, decorators).

## Response envelope

Every successful response is wrapped by `ApiTransformInterceptor`:

```json
{ "statusCode": 200, "data": { }, "message": "success" }
```

Use `@Keep()` to opt a specific endpoint out of the wrapper (raw responses, streams, health checks).

## Exception handling

- Throw `NotFoundException`, `BadRequestException`, `ForbiddenException`, `UnauthorizedException`, `ConflictException` from services.
- Global `AllExceptionsFilter` formats all errors into `{ statusCode, message, timestamp, path }`.
- Never format error responses in controllers.

## Validation

- Every controller input is a DTO with `class-validator` + `class-transformer` decorators.
- Global `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`.
- `@Type(() => Number)` on numeric query params.

## Env config

- Zod-validated in `src/config/configuration.ts`. Fails fast with `process.exit(1)`.
- Never access `process.env` directly outside `src/config/`.
- `AppConfig` type is derived via `z.infer<typeof configSchema>`.

## Useful skills for this project

- `/scaffold-nestjs-module <name>` — scaffold a feature module with CRUD
- `/add-jwt-auth nestjs` — add JWT authentication
- `/generate-migration <name>` — after adding TypeORM, create migrations
- `/scaffold-dockerfile` — regenerate Dockerfile (current one is hand-written)
- `/scaffold-ci-cd` — regenerate GitHub Actions workflow
- `/update-docs` — refresh JSDoc, README, CLAUDE.md after changes
- `/commit-message` — generate a Conventional Commits message for staged changes

## What not to do

- Don't access `process.env` outside `src/config/configuration.ts`.
- Don't format error responses inside controllers — throw typed exceptions.
- Don't put business logic in controllers — controllers validate input, call the service, return the result.
- Don't return `{ data, message }` manually from services — let the interceptor do it.
- Don't wrap every service method in `try/catch` — throw typed exceptions and let the filter handle them.
