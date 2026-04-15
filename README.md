# nestjs-scaffold

Bare NestJS 11 scaffold — no database, no auth, no TypeORM. Framework wired up correctly with global exception filter, response envelope interceptor, Swagger, Throttler, and a health module. Add DB/auth/features via skills (`/scaffold-nestjs-module`, `/add-jwt-auth`, `/generate-migration`).

## Stack

| Layer       | Choice                                |
| ----------- | ------------------------------------- |
| Runtime     | Node.js 22+ (24 LTS recommended)      |
| Language    | TypeScript 5.7+                       |
| Framework   | NestJS 11                             |
| Env validation | Zod 4 (not Joi — stack consistency)|
| API docs    | @nestjs/swagger                       |
| Rate limit  | @nestjs/throttler                     |
| Tests       | Jest + Supertest                      |
| Lint        | ESLint 10 flat config                 |

## Layout

```
src/
├── main.ts                       # bootstrap, helmet, ValidationPipe, global filter/interceptor, Swagger
├── app.module.ts                 # ConfigModule, ThrottlerModule, HealthModule
├── config/
│   ├── config.schema.ts          # Zod schema
│   └── configuration.ts          # validates env, exports typed config, fail-fast
├── common/
│   ├── filters/all-exceptions.filter.ts
│   ├── interceptors/api-transform.interceptor.ts   # wraps { statusCode, data, message }
│   └── decorators/keep.decorator.ts                # opts out of the wrapper
└── modules/
    └── health/
        ├── health.module.ts
        ├── health.controller.ts                     # @Keep(), @SkipThrottle()
        └── health.controller.spec.ts
```

## Quick start

```bash
nvm use
pnpm install
cp .env.example .env
pnpm dev
```

The server starts on `http://localhost:3000`.

- `GET /api/health` — health check (opts out of the response wrapper, skips throttle)
- Swagger UI: `http://localhost:3000/api/docs`

## Scripts

| Script             | What it does                          |
| ------------------ | ------------------------------------- |
| `pnpm dev`         | `nest start --watch`                  |
| `pnpm build`       | `nest build` → `dist/`                |
| `pnpm start`       | `node dist/main`                      |
| `pnpm typecheck`   | `tsc --noEmit`                        |
| `pnpm lint`        | ESLint 10 flat config                 |
| `pnpm test`        | Jest, single run                      |
| `pnpm test:watch`  | Jest watch                            |

## Response envelope

Every successful response goes through `ApiTransformInterceptor` which wraps it in:

```json
{ "statusCode": 200, "data": { }, "message": "success" }
```

Use `@Keep()` on an endpoint to opt out (streams, redirects, file downloads, health checks).

## Exception handling

Throw typed exceptions from services:

```ts
throw new NotFoundException(`Product #${id} not found`)
throw new ConflictException('Email already registered')
throw new ForbiddenException('Admin access required')
```

The global `AllExceptionsFilter` formats all error responses. Never format error responses inside a controller.

## Environment variables

| Var              | Required | Default                  |
| ---------------- | -------- | ------------------------ |
| `NODE_ENV`       | No       | `development`            |
| `PORT`           | No       | `3000`                   |
| `ALLOWED_ORIGIN` | No       | `http://localhost:5173`  |
| `LOG_LEVEL`      | No       | `log`                    |

Validated by Zod at startup. Server fails fast if anything is missing or invalid.

## Adding a module

Use `/scaffold-nestjs-module <name>` from a Claude Code session, or:

1. Create `src/modules/<name>/<name>.module.ts` with `@Module({...})`
2. Create `<name>.controller.ts`, `<name>.service.ts`, `dto/`, `entities/`
3. Register in `AppModule` imports
4. Add `@ApiTags('<name>')` for Swagger

See `~/.claude/rules/nestjs.md` for conventions.

## Docker

```bash
docker build -t nestjs-scaffold .
docker run --rm -p 3000:3000 --env-file .env nestjs-scaffold
```

Multi-stage build with `pnpm prune --prod` for a lean runner.

## Conventions

See [`CLAUDE.md`](CLAUDE.md) and `~/.claude/rules/nestjs.md`.
